import "./load-env.js";
import { prisma } from "@medilab/db";
import { buildActorContext } from "./services/security.js";
import {
  getIntegrationWorkerConfig,
  hasIntegrationDispatchTargets,
  runIntegrationDispatchCycle,
} from "./services/sync.js";
import {
  createScheduledBackupIfDue,
  isRemoteBackupConfigured,
} from "./services/backup.js";
import { escalatePendingCriticalAlerts } from "./services/critical-alerts.js";

const workerConfig = getIntegrationWorkerConfig();
const intervalMs = workerConfig.intervalMs;
const batchSize = workerConfig.batchSize;

const actor = buildActorContext({
  id: "integration-worker",
  facilityId: process.env.MEDILAB_FACILITY_ID ?? "system",
  username: "integration.worker",
  displayName: "Integration Worker",
  role: "ADMIN",
});

let stopping = false;
let cycleRunning = false;
let lastBackupCheckAt = 0;
let lastCriticalAlertCheckAt = 0;
let backupConfigurationWarningLogged = false;
let integrationConfigurationWarningLogged = false;

async function runScheduledBackupCheck() {
  if (Date.now() - lastBackupCheckAt < 60 * 60_000) {
    return;
  }
  lastBackupCheckAt = Date.now();

  if (!isRemoteBackupConfigured()) {
    if (!backupConfigurationWarningLogged) {
      console.warn(
        "[medilab-worker] Scheduled backups require configured S3-compatible remote storage.",
      );
      backupConfigurationWarningLogged = true;
    }
    return;
  }

  const backup = await createScheduledBackupIfDue(prisma, actor);
  if (backup) {
    console.log(`[medilab-worker] encrypted remote backup created=${backup.label}`);
  }
}

async function runCycleOnce() {
  if (stopping || cycleRunning) {
    return;
  }

  if (!workerConfig.enabled) {
    return;
  }

  cycleRunning = true;
  try {
    try {
      await runScheduledBackupCheck();
    } catch (error) {
      console.error("[medilab-worker] Scheduled backup check failed", error);
    }
    if (Date.now() - lastCriticalAlertCheckAt >= 60_000) {
      lastCriticalAlertCheckAt = Date.now();
      try {
        await escalatePendingCriticalAlerts(prisma);
      } catch (error) {
        console.error("[medilab-worker] Critical alert escalation failed", error);
      }
    }

    if (!hasIntegrationDispatchTargets()) {
      if (!integrationConfigurationWarningLogged) {
        console.log(
          "[medilab-worker] No integration targets configured; outbound dispatch is idle.",
        );
        integrationConfigurationWarningLogged = true;
      }
      return;
    }

    const result = await runIntegrationDispatchCycle(prisma, actor, batchSize);
    if (result.processedEvents > 0 || result.sentNotifications > 0) {
      console.log(
        `[medilab-worker] processed=${result.processedEvents} synced=${result.syncedEvents} failed=${result.failedEvents} notifications=${result.sentNotifications}`,
      );
    }
  } catch (error) {
    console.error("[medilab-worker] Dispatch cycle failed", error);
  } finally {
    cycleRunning = false;
  }
}

async function shutdown(signal: string) {
  if (stopping) {
    return;
  }
  stopping = true;
  console.log(`[medilab-worker] Received ${signal}, shutting down.`);
  clearInterval(timer);
  try {
    await prisma.$disconnect();
  } finally {
    process.exit(0);
  }
}

console.log(
  `[medilab-worker] Starting integration worker enabled=${workerConfig.enabled} interval=${intervalMs}ms batchSize=${batchSize}`,
);

void runCycleOnce();
const timer = setInterval(() => {
  void runCycleOnce();
}, intervalMs);

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});
