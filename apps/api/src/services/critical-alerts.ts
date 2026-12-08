import type { PrismaClient } from "@medilab/db";

type CriticalAlertInput = {
  eventKey: string;
  title: string;
  patientId: string;
  traceCode: string;
  facilityId: string;
  createdBy: string;
  createdByUsername: string;
};

const criticalRecipientRoles = [
  "DOCTOR",
  "SONOGRAPHER",
  "RADIOLOGIST",
  "LAB_TECH",
  "MANAGER",
  "ADMIN",
] as const;
const escalationRecipientRoles = ["MANAGER", "ADMIN"] as const;

export async function queueCriticalResultAlerts(
  prisma: PrismaClient,
  input: CriticalAlertInput,
) {
  const users = await prisma.appUser.findMany({
    where: {
      facilityId: input.facilityId,
      isActive: true,
      role: { in: [...criticalRecipientRoles] },
    },
    select: { username: true },
  });
  if (users.length === 0) {
    const reportAuthor = await prisma.appUser.findFirst({
      where: {
        facilityId: input.facilityId,
        username: input.createdByUsername,
        isActive: true,
      },
      select: { username: true },
    });
    if (!reportAuthor) {
      console.error(
        `[medilab-critical-alerts] No active recipients for ${input.eventKey}`,
      );
      return 0;
    }
    users.push(reportAuthor);
  }

  const message = `[CRITICAL RESULT ${input.eventKey}] ${input.title} for patient ${input.traceCode}. Review and acknowledge this result.`;
  const recipients = users.map((user) => `internal:${user.username}`);
  const existing = await prisma.notificationQueue.findMany({
    where: { message, recipient: { in: recipients } },
    select: { recipient: true },
  });
  const existingRecipients = new Set(existing.map((alert) => alert.recipient));
  const missingRecipients = recipients.filter(
    (recipient) => !existingRecipients.has(recipient),
  );
  if (missingRecipients.length === 0) {
    return 0;
  }

  await prisma.notificationQueue.createMany({
    data: missingRecipients.map((recipient) => ({
      patientId: input.patientId,
      traceCode: input.traceCode,
      recipient,
      channel: "SMS",
      message,
      createdBy: input.createdBy,
      status: "QUEUED",
    })),
  });

  return missingRecipients.length;
}

export async function escalatePendingCriticalAlerts(prisma: PrismaClient) {
  const configuredMinutes = Number.parseInt(
    process.env.MEDILAB_CRITICAL_ALERT_ESCALATION_MINUTES ?? "15",
    10,
  );
  const escalationMinutes =
    Number.isInteger(configuredMinutes) && configuredMinutes > 0
      ? configuredMinutes
      : 15;
  const staleBefore = new Date(Date.now() - escalationMinutes * 60_000);
  const openAlerts = await prisma.notificationQueue.findMany({
    where: {
      status: "QUEUED",
      recipient: { startsWith: "internal:" },
      message: { startsWith: "[CRITICAL RESULT " },
      createdAt: { lte: staleBefore },
    },
    orderBy: { createdAt: "asc" },
    take: 100,
  });

  const escalationGroups = new Map<
    string,
    { patientId: string; traceCode: string }
  >();
  for (const alert of openAlerts) {
    const eventKey = /^\[CRITICAL RESULT ([^\]]+)\]/u.exec(alert.message)?.[1];
    if (eventKey && alert.patientId && alert.traceCode) {
      escalationGroups.set(eventKey, {
        patientId: alert.patientId,
        traceCode: alert.traceCode,
      });
    }
  }

  let escalatedCount = 0;
  for (const [eventKey, group] of escalationGroups) {
    const patient = await prisma.patient.findUnique({
      where: { id: group.patientId },
      select: { facilityId: true },
    });
    if (!patient) {
      continue;
    }

    const users = await prisma.appUser.findMany({
      where: {
        facilityId: patient.facilityId,
        isActive: true,
        role: { in: [...escalationRecipientRoles] },
      },
      select: { username: true },
    });
    if (users.length === 0) {
      continue;
    }

    const message = `[CRITICAL ESCALATION ${eventKey}] No acknowledgment was received for the critical result for patient ${group.traceCode}. Please review and follow up.`;
    const recipients = users.map((user) => `internal:${user.username}`);
    const existing = await prisma.notificationQueue.findMany({
      where: { message, recipient: { in: recipients } },
      select: { recipient: true },
    });
    const existingRecipients = new Set(existing.map((alert) => alert.recipient));
    const missingRecipients = recipients.filter(
      (recipient) => !existingRecipients.has(recipient),
    );
    if (missingRecipients.length === 0) {
      continue;
    }

    const created = await prisma.notificationQueue.createMany({
      data: missingRecipients.map((recipient) => ({
        patientId: group.patientId,
        traceCode: group.traceCode,
        recipient,
        channel: "SMS",
        message,
        createdBy: "MediLab Nexus escalation",
        status: "QUEUED",
      })),
    });
    escalatedCount += created.count;
  }

  return escalatedCount;
}
