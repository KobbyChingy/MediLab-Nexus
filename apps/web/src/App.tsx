import {
  type ChangeOwnPinInput,
  type AdminOverviewPayload,
  type AttendanceSettingsInput,
  type AttendanceWorkspacePayload,
  type AdminUserInput,
  type AdminUserSummaryPayload,
  type AuthSessionPayload,
  claimStatuses,
  sampleStatuses,
  type BulkServiceImportMode,
  type BulkServiceInput,
  type BootstrapPayload,
  type Capability,
  type CatalogSeedItem,
  type ExpenseInput,
  type ExpenseWorkspacePayload,
  type FacilityProfile,
  type FacilitySettingsInput,
  type FinanceAnalyticsPayload,
  appointmentStatuses,
  type InternalAlertPayload,
  type ImagingStudyUpdateInput,
  type InitialSetupInput,
  type NotificationInput,
  type OwnProfileInput,
  type OwnProfilePayload,
  type OrderInput,
  type PatientInput,
  type PatientReferralUpdateInput,
  type PaymentInput,
  type PrintableAnalyticsPayload,
  type PrintableInvoicePayload,
  type PrintableReportPayload,
  type PrintableReceiptPayload,
  type QcEventInput,
  type ReferralDoctorInput,
  type ReferralDoctorSummaryPayload,
  type ReportInput,
  type SavedReportPayload,
  type ReportTemplateInput,
  type ReportTemplatePayload,
  type ReportTemplateAssistPayload,
  type ReportStatusUpdateInput,
  type ServiceInput,
  type SetupStatusPayload,
  reportStatuses,
  type SampleUpdateInput,
  type UserDirectoryEntryPayload,
  type IntegrationDispatchRunPayload,
  type IntegrationDispatchStatusPayload,
  type WorkflowPayload,
  notificationChannels,
  paymentMethods,
  paymentResponsibilities,
  payerTypes,
  reportTemplateKinds,
  userRoles,
} from "@medilab/shared";
import { Suspense, lazy, startTransition, useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import logoSrc from "./assets/medilab-nexus-logo.svg";
import { SpecimenBarcodeScanner } from "./components/specimen-barcode-scanner";
import {
  fallbackAdminOverview,
  fallbackBootstrap,
  fallbackFinanceAnalytics,
} from "./data/fallback";
import {
  InternalBellPanel,
  SystemAttendanceSection,
  SystemAlertsSection,
  SystemAuditLogsSection,
  SystemSettingsSection,
  SystemUserManagementSection,
} from "./components/system-sections";
const RichTextEditor = lazy(async () => {
  const module = await import("./components/rich-text-editor");
  return { default: module.RichTextEditor };
});

type CustomDateRange = {
  startDate: string;
  endDate: string;
};

type SelectedDateWorkflowPayload = Pick<
  WorkflowPayload,
  "orders" | "samples" | "imaging" | "reports" | "payments"
>;

type UltrasoundReportAssistState = ReportTemplateAssistPayload;

type EchoWorksheetState = {
  studyDate: string;
  referringPhysician: string;
  indications: string;
  height: string;
  weight: string;
  bodySurfaceArea: string;
  bloodPressureSystolic: string;
  bloodPressureDiastolic: string;
  lvidd: string;
  lvids: string;
  ivsd: string;
  ivss: string;
  lvpwd: string;
  lvpws: string;
  rvd: string;
  aoRoot: string;
  la: string;
  avCusp: string;
  lvot: string;
  ef: string;
  effusion: string;
  thrombus: string;
  wallMotion: string;
  rvsp: string;
  mitralEa: string;
  mvp: string;
  avCuspsTrileaflet: string;
  aorticPpg: string;
  pulmonicPpg: string;
  tricuspidPpg: string;
  mitralPpg: string;
  aorticMpg: string;
  pulmonicMpg: string;
  tricuspidMpg: string;
  mitralMpg: string;
  aorticVelocity: string;
  pulmonicVelocity: string;
  tricuspidVelocity: string;
  mitralVelocity: string;
  aorticValveArea: string;
  pulmonicValveArea: string;
  tricuspidValveArea: string;
  mitralValveArea: string;
  aorticPht: string;
  pulmonicPht: string;
  tricuspidPht: string;
  mitralPht: string;
  aorticRegurge: string;
  pulmonicRegurge: string;
  tricuspidRegurge: string;
  mitralRegurge: string;
  comments: string;
  conclusion: string;
};

const labResultTemplateTypes = [
  "NUMERIC_PANEL",
  "SINGLE_VALUE",
  "QUALITATIVE",
  "BLOOD_GROUP",
  "DESCRIPTIVE",
  "CULTURE_SENSITIVITY",
] as const;

type LabResultTemplateType = (typeof labResultTemplateTypes)[number];

type LabAnalyteDraft = {
  analyte: string;
  result: string;
  unit: string;
  referenceRange: string;
  flag: string;
};

type LabSensitivityDraft = {
  antibiotic: string;
  interpretation: string;
};

type LabReportSectionDraft = {
  testName: string;
  templateType: LabResultTemplateType | "";
  status: "Pending" | "Done";
  values: Record<string, string>;
  analyteRows: LabAnalyteDraft[];
  sensitivityRows: LabSensitivityDraft[];
};

type LabReportDraftContent = {
  sections: LabReportSectionDraft[];
  narrative: string;
};

type NavKey =
  | "dashboard"
  | "patients"
  | "patientRecords"
  | "tracking"
  | "sonography"
  | "labReports"
  | "scanReports"
  | "inventory"
  | "billing"
  | "analytics"
  | "expenses"
  | "services"
  | "attendance"
  | "referrals"
  | "quality"
  | "auditLogs"
  | "userManagement"
  | "alerts"
  | "settings";

type PatientRecord = {
  id: string;
  traceCode: string;
  firstName: string;
  lastName: string;
  middleName: string | null;
  dateOfBirth: string;
  gender: string;
  phone: string;
  location: string;
  nhisId: string | null;
  allergies: string | null;
  medicalHistory: string | null;
  referralDoctorId: string | null;
  referralName: string | null;
  referralDoctorName: string | null;
  referralAmountCents: number | null;
  consentAccepted: boolean;
  photoPath: string | null;
  createdAt: string;
  [key: string]: unknown;
};

type PatientIntakeFormState = {
  firstName: string;
  lastName: string;
  middleName: string;
  traceCode: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  location: string;
  nhisId?: string;
  allergies: string;
  medicalHistory: string;
  referralDoctorId: string;
  referralName: string;
  referralAmountCents?: number;
  consentAccepted: boolean;
  photoPath?: string;
};

type InitialSetupFormState = {
  admin: {
    displayName: string;
    username: string;
    pin: string;
  };
};

type IntakeOrderState = {
  orderedBy: string;
  priority: OrderInput["priority"];
  payerType: OrderInput["payerType"];
  payerName: string;
  payerCoveragePercent: number;
  payerMemberId: string;
  payerAuthorizationCode: string;
  insuranceProvider: string;
  insuranceAuthorized: boolean;
  scheduledFor: string;
};

type IntakePaymentState = {
  amountCents: string;
  method: PaymentInput["method"];
  reference: string;
};

type ServiceFormState = {
  code: string;
  name: string;
  kind: ServiceInput["kind"];
  specimenType: string;
  modality: string;
  priceCents: string;
  tatDays: string;
  tatHours: string;
  tatMinutes: string;
  isActive: boolean;
};

type ReferralDoctorFormState = {
  fullName: string;
  phone: string;
  email: string;
  referralAmount: string;
  isActive: boolean;
};

type ExpenseFormState = {
  category: string;
  description: string;
  amount: string;
  incurredAt: string;
  recordedBy: string;
  notes: string;
};

type ExpenseFiltersState = {
  category: string;
  startDate: string;
  endDate: string;
};

type PatientTimelineEntry = {
  id: string;
  occurredAt: string;
  label: string;
  detail: string;
  meta: string;
  tone: "good" | "warn" | "critical" | "neutral";
};

type ReportHistoryEntry = {
  id: string;
  actorName: string;
  actorRole: string;
  action: string;
  summary: string;
  createdAt: string;
  signedAt: string | null;
};

type SampleRecord = WorkflowPayload["samples"][number];
type ReportRecord = WorkflowPayload["reports"][number];
type InvoiceRecord = WorkflowPayload["invoices"][number];

type BackupRecord = {
  id: string;
  label: string;
  createdAt: string;
  restoredAt?: string | null;
  encrypted: boolean;
};

type PresetAssistFieldConfig = {
  key: keyof UltrasoundReportAssistState;
  label: string;
  placeholder: string;
};

type BulkServiceImportResponse = {
  created: CatalogSeedItem[];
  updated: CatalogSeedItem[];
  skipped: Array<{ code: string; reason: string }>;
  createdCount: number;
  updatedCount: number;
  skippedCount: number;
};

type ParsedBulkServiceRow = {
  lineNumber: number;
  service: ServiceInput;
};

type BulkServicePreviewEntry = ParsedBulkServiceRow & {
  status: "new" | "overwrite" | "skip";
  statusLabel: string;
  statusTone: "tag-good" | "tag-warn" | "tag-critical";
  note: string;
};

type BulkImportHistoryEntry = {
  importedAt: string;
  mode: BulkServiceImportMode;
  sourceLabel: string;
  createdCount: number;
  updatedCount: number;
  skippedCount: number;
};

type UltrasoundTemplateKind = Exclude<
  ReportInput["templateKind"],
  "LAB_STANDARD"
>;

function RichTextEditorFallback(props: { label: string }) {
  return (
    <div className="rich-text-editor-fallback" aria-busy="true">
      Loading {props.label.toLowerCase()} editor...
    </div>
  );
}

type PortalAction = {
  label: string;
  target: NavKey;
  tone: "primary" | "ghost";
};

type PortalProfile = {
  label: string;
  summary: string;
  spotlight: string;
  navKeys: NavKey[];
  highlights: string[];
  steps: string[];
  actions: PortalAction[];
};

type PortalSnapshotCard = {
  label: string;
  value: string | number;
  note: string;
};

type NavSectionDef = {
  key: "main" | "management" | "system";
  label: string;
  items: NavKey[];
};

type PrimaryPortalRole =
  | "ADMIN"
  | "MANAGER"
  | "DOCTOR"
  | "RECEPTION"
  | "SONOGRAPHER";

function buildPatientDraft(
  patient?: PatientRecord | null,
): PatientIntakeFormState {
  return {
    firstName: patient?.firstName ?? "",
    lastName: patient?.lastName ?? "",
    middleName: patient?.middleName ?? "",
    traceCode: patient?.traceCode ?? "",
    dateOfBirth: patient?.dateOfBirth ?? "",
    gender: patient?.gender ?? "",
    phone: patient?.phone ?? "",
    location: patient?.location ?? "",
    nhisId: patient?.nhisId ?? "",
    allergies: patient?.allergies ?? "",
    medicalHistory: patient?.medicalHistory ?? "",
    referralDoctorId: patient?.referralDoctorId ?? "",
    referralName: patient?.referralName ?? "",
    referralAmountCents: patient?.referralAmountCents ?? undefined,
    consentAccepted: patient?.consentAccepted ?? true,
    photoPath: patient?.photoPath ?? "",
  };
}

const defaultUltrasoundReportAssistState: UltrasoundReportAssistState = {
  sonographerName: "",
  technique: "",
  measurementsText: "",
  recommendation: "",
  echoWorksheetJson: "",
  gestationalAge: "",
  fetalHeartRate: "",
  placentaLocation: "",
  amnioticFluid: "",
  liverSpan: "",
  gallbladder: "",
  biliaryTree: "",
  renalSurvey: "",
  uterineSize: "",
  endometriumThickness: "",
  rightAdnexa: "",
  leftAdnexa: "",
  ejectionFraction: "",
  chamberAssessment: "",
  valveAssessment: "",
  pericardium: "",
};

function buildDefaultEchoWorksheetState(): EchoWorksheetState {
  return {
    studyDate: new Date().toISOString().slice(0, 10),
    referringPhysician: "",
    indications: "",
    height: "",
    weight: "",
    bodySurfaceArea: "",
    bloodPressureSystolic: "",
    bloodPressureDiastolic: "",
    lvidd: "",
    lvids: "",
    ivsd: "",
    ivss: "",
    lvpwd: "",
    lvpws: "",
    rvd: "",
    aoRoot: "",
    la: "",
    avCusp: "",
    lvot: "",
    ef: "",
    effusion: "",
    thrombus: "",
    wallMotion: "",
    rvsp: "",
    mitralEa: "",
    mvp: "",
    avCuspsTrileaflet: "",
    aorticPpg: "",
    pulmonicPpg: "",
    tricuspidPpg: "",
    mitralPpg: "",
    aorticMpg: "",
    pulmonicMpg: "",
    tricuspidMpg: "",
    mitralMpg: "",
    aorticVelocity: "",
    pulmonicVelocity: "",
    tricuspidVelocity: "",
    mitralVelocity: "",
    aorticValveArea: "",
    pulmonicValveArea: "",
    tricuspidValveArea: "",
    mitralValveArea: "",
    aorticPht: "",
    pulmonicPht: "",
    tricuspidPht: "",
    mitralPht: "",
    aorticRegurge: "",
    pulmonicRegurge: "",
    tricuspidRegurge: "",
    mitralRegurge: "",
    comments: "",
    conclusion: "",
  };
}

function getCatalogSelectionValue(item: CatalogSeedItem): string {
  return item.code.trim().toUpperCase();
}

function normalizeCatalogSelectionValues(
  values: string[],
  catalog: CatalogSeedItem[],
): string[] {
  const normalized = new Set<string>();

  values.forEach((value) => {
    const match = catalog.find(
      (item) => item.id === value || getCatalogSelectionValue(item) === value,
    );

    if (match) {
      normalized.add(getCatalogSelectionValue(match));
    }
  });

  return [...normalized];
}

function parseEchoWorksheetState(value: string) {
  const defaults = buildDefaultEchoWorksheetState();
  if (!value.trim()) {
    return defaults;
  }

  try {
    const parsed = JSON.parse(value) as Partial<EchoWorksheetState>;
    const nextState = { ...defaults };

    (Object.keys(defaults) as Array<keyof EchoWorksheetState>).forEach((key) => {
      const candidate = parsed[key];
      nextState[key] = typeof candidate === "string" ? candidate : defaults[key];
    });

    return nextState;
  } catch {
    return defaults;
  }
}

const apiBase = import.meta.env.VITE_API_BASE ?? "/api";
const reportWorkspaceRedesignFlag = import.meta.env.VITE_REPORT_WORKSPACE_REDESIGN;
const reportWorkspaceRedesignEnabled =
  import.meta.env.PROD || reportWorkspaceRedesignFlag === "true";

const analyticsRangeLabels: Record<FinanceAnalyticsPayload["range"], string> = {
  TODAY: "Today",
  YESTERDAY: "Yesterday",
  "7D": "7 days",
  "30D": "A month",
  CUSTOM: "Custom",
  ALL: "All time",
};

const reportTemplateLabels: Record<ReportInput["templateKind"], string> = {
  LAB_STANDARD: "Lab standard",
  ULTRASOUND_STANDARD: "Ultrasound general",
  ULTRASOUND_ABDOMINAL: "Ultrasound abdominal",
  ULTRASOUND_PELVIC: "Ultrasound pelvic",
  ULTRASOUND_OBSTETRIC: "Ultrasound obstetric",
  ULTRASOUND_ECHOCARDIOGRAPHY: "Echocardiography",
};

const ultrasoundTemplatePresets: Record<
  UltrasoundTemplateKind,
  {
    summaryLabel: string;
    summaryStarter: string;
    findingsStarter: string;
    impressionStarter: string;
    techniquePlaceholder: string;
    measurementsPlaceholder: string;
    recommendationPlaceholder: string;
  }
> = {
  ULTRASOUND_STANDARD: {
    summaryLabel: "Clinical indication",
    summaryStarter: "Clinical indication:",
    findingsStarter: "FINDINGS:\n",
    impressionStarter: "IMPRESSION:",
    techniquePlaceholder:
      "Transabdominal, transvaginal, focused FAST, Doppler review...",
    measurementsPlaceholder:
      "BPD 38 mm, CRL 62 mm, fetal heart rate 148 bpm...",
    recommendationPlaceholder:
      "Follow-up scan in 2 weeks, correlate clinically, urgent clinician review...",
  },
  ULTRASOUND_ABDOMINAL: {
    summaryLabel: "Clinical indication",
    summaryStarter:
      "Clinical indication: abdominal pain / hepatobiliary review",
    findingsStarter:
      "FINDINGS:\nLiver:\nGallbladder:\nPancreas:\nSpleen:\nKidneys:\nAorta / IVC:\n",
    impressionStarter: "IMPRESSION:\n1. ",
    techniquePlaceholder:
      "Transabdominal sonography with focused hepatobiliary and renal survey.",
    measurementsPlaceholder:
      "Liver span, CBD diameter, spleen length, right kidney length, left kidney length...",
    recommendationPlaceholder:
      "Correlate with LFTs, surgical review if acute, interval follow-up if needed.",
  },
  ULTRASOUND_PELVIC: {
    summaryLabel: "Clinical indication",
    summaryStarter:
      "Clinical indication: pelvic pain / menstrual or adnexal assessment",
    findingsStarter:
      "FINDINGS:\nUterus:\nEndometrium:\nRight adnexa:\nLeft adnexa:\nCul-de-sac:\n",
    impressionStarter: "IMPRESSION:\n1. ",
    techniquePlaceholder:
      "Transabdominal pelvic sonography with transvaginal correlation when indicated.",
    measurementsPlaceholder:
      "Uterine dimensions, endometrial thickness, ovarian volumes, dominant follicles...",
    recommendationPlaceholder:
      "Gynecology review, correlate with beta-hCG or repeat scan as clinically indicated.",
  },
  ULTRASOUND_OBSTETRIC: {
    summaryLabel: "Clinical indication",
    summaryStarter:
      "Clinical indication: routine fetal assessment / obstetric review",
    findingsStarter:
      "FINDINGS:\nFetal lie / presentation:\nPlacenta:\nLiquor volume:\nBiometry:\nFetal heart activity:\nCervix:\n",
    impressionStarter: "IMPRESSION:\n1. ",
    techniquePlaceholder:
      "Transabdominal obstetric sonography with fetal biometry and placental review.",
    measurementsPlaceholder:
      "BPD, HC, AC, FL, estimated fetal weight, AFI, cervical length...",
    recommendationPlaceholder:
      "Routine ANC follow-up, fetal surveillance, or obstetric review based on findings.",
  },
  ULTRASOUND_ECHOCARDIOGRAPHY: {
    summaryLabel: "Clinical indication",
    summaryStarter:
      "Clinical indication: cardiac structure and function assessment",
    findingsStarter:
      "FINDINGS:\nCardiac chambers:\nValves:\nLV systolic function:\nPericardium:\nDoppler:\n",
    impressionStarter: "IMPRESSION:\n1. ",
    techniquePlaceholder:
      "Transthoracic echocardiography with 2D, M-mode, and Doppler assessment.",
    measurementsPlaceholder:
      "EF, chamber sizes, wall motion, valve gradients, TAPSE, pericardial findings...",
    recommendationPlaceholder:
      "Cardiology review, interval echo follow-up, or urgent referral based on severity.",
  },
};

const ultrasoundPresetFieldMap: Partial<
  Record<UltrasoundTemplateKind, PresetAssistFieldConfig[]>
> = {
  ULTRASOUND_ABDOMINAL: [
    {
      key: "liverSpan",
      label: "Liver span",
      placeholder: "15.2 cm, normal echotexture",
    },
    {
      key: "gallbladder",
      label: "Gallbladder",
      placeholder: "Wall 2 mm, no stones, no pericholecystic fluid",
    },
    {
      key: "biliaryTree",
      label: "Biliary tree",
      placeholder: "CBD 4 mm, not dilated",
    },
    {
      key: "renalSurvey",
      label: "Renal survey",
      placeholder: "Kidneys normal in size, no hydronephrosis",
    },
  ],
  ULTRASOUND_PELVIC: [
    {
      key: "uterineSize",
      label: "Uterine size",
      placeholder: "7.8 x 4.2 x 5.1 cm, anteverted",
    },
    {
      key: "endometriumThickness",
      label: "Endometrium",
      placeholder: "8 mm, homogeneous",
    },
    {
      key: "rightAdnexa",
      label: "Right adnexa",
      placeholder: "Right ovary 8.2 mL, no adnexal mass",
    },
    {
      key: "leftAdnexa",
      label: "Left adnexa",
      placeholder: "Left ovary 7.9 mL, simple follicle",
    },
  ],
  ULTRASOUND_OBSTETRIC: [
    {
      key: "gestationalAge",
      label: "Gestational age",
      placeholder: "21 weeks + 4 days by biometry",
    },
    {
      key: "fetalHeartRate",
      label: "Fetal heart rate",
      placeholder: "148 bpm",
    },
    {
      key: "placentaLocation",
      label: "Placenta",
      placeholder: "Anterior high-lying placenta, grade 1",
    },
    {
      key: "amnioticFluid",
      label: "Amniotic fluid",
      placeholder: "AFI 14 cm, adequate",
    },
  ],
  ULTRASOUND_ECHOCARDIOGRAPHY: [
    {
      key: "ejectionFraction",
      label: "Ejection fraction",
      placeholder: "58%",
    },
    {
      key: "chamberAssessment",
      label: "Chambers",
      placeholder: "Mild left atrial enlargement",
    },
    {
      key: "valveAssessment",
      label: "Valves",
      placeholder: "Mild MR, no significant stenosis",
    },
    {
      key: "pericardium",
      label: "Pericardium",
      placeholder: "No effusion",
    },
  ],
};

const navItems: Array<{ key: NavKey; label: string; short: string }> = [
  { key: "dashboard", label: "Dashboard", short: "DB" },
  { key: "patients", label: "Patients", short: "PT" },
  { key: "patientRecords", label: "Patient Records", short: "PR" },
  { key: "sonography", label: "Lab Worklist", short: "LW" },
  { key: "labReports", label: "Lab Reports", short: "LR" },
  { key: "scanReports", label: "Scan Reports", short: "SR" },
  { key: "analytics", label: "Operations Report", short: "RP" },
  { key: "expenses", label: "Expenses", short: "EX" },
  { key: "services", label: "Services", short: "SV" },
  { key: "attendance", label: "Attendance", short: "AT" },
  { key: "auditLogs", label: "Audit Logs", short: "AL" },
  { key: "userManagement", label: "User Management", short: "UM" },
  { key: "alerts", label: "Alerts", short: "AR" },
  { key: "settings", label: "Settings", short: "ST" },
];

const navDescriptions: Record<NavKey, string> = {
  dashboard: "Live operational picture across your current workload.",
  patients: "Registration, lookup, and traceable patient context.",
  patientRecords: "Patient history, payment records, and receipt reprints.",
  tracking: "Specimen movement, collection visibility, and lab flow.",
  sonography: "Scheduled imaging, room status, and scan progression.",
  labReports: "Compose, preview, and finalize typed laboratory reports.",
  scanReports: "Preview finalized scan reports or write new interpretations.",
  inventory: "Supplies, stock movement, and controlled availability.",
  billing: "Invoices, payments, and outstanding balance follow-up.",
  analytics:
    "Combined billing, expenses, inventory activity, and user performance.",
  expenses: "Operating cost capture, categorization, and recent spend review.",
  services: "Service availability, pricing, and turnaround visibility.",
  attendance: "Daily sign-in, closing time, absences, and calendar settings.",
  referrals: "Referral doctor setup and commission visibility.",
  quality: "QC events, release risk, and corrective action tracking.",
  auditLogs: "Track significant system activities and operational changes.",
  userManagement: "Create accounts, rotate PINs, and control user access.",
  alerts: "Send internal bells and review active or queued alerts.",
  settings: "Facility profile, backups, and system setup visibility.",
};

const navSections: NavSectionDef[] = [
  {
    key: "main",
    label: "Main Menu",
    items: [
      "dashboard",
      "patients",
      "patientRecords",
      "sonography",
      "labReports",
      "scanReports",
      "analytics",
      "expenses",
      "services",
    ],
  },
  {
    key: "system",
    label: "System",
    items: ["attendance", "auditLogs", "userManagement", "alerts", "settings"],
  },
];

const echoMeasurementPairs: Array<{
  left: { key: keyof EchoWorksheetState; label: string };
  right: { key: keyof EchoWorksheetState; label: string };
}> = [
  {
    left: { key: "lvidd", label: "LVIDd" },
    right: { key: "rvd", label: "RVd" },
  },
  {
    left: { key: "lvids", label: "LVIDs" },
    right: { key: "aoRoot", label: "AO root" },
  },
  {
    left: { key: "ivsd", label: "IVSd" },
    right: { key: "la", label: "LA" },
  },
  {
    left: { key: "ivss", label: "IVSs" },
    right: { key: "avCusp", label: "AV cusp" },
  },
  {
    left: { key: "lvpwd", label: "LVPWd" },
    right: { key: "lvot", label: "LVOT" },
  },
  {
    left: { key: "lvpws", label: "LVPWs" },
    right: { key: "ef", label: "EF %" },
  },
];

const echoOtherFieldRows: Array<{
  key: keyof EchoWorksheetState;
  label: string;
  suffix?: string;
}> = [
  { key: "effusion", label: "Effusion" },
  { key: "thrombus", label: "Thrombus" },
  { key: "wallMotion", label: "Wall Motion" },
  { key: "rvsp", label: "RVSP", suffix: "mmHg" },
  { key: "mitralEa", label: "Mitral E/A" },
  { key: "mvp", label: "MVP" },
  { key: "avCuspsTrileaflet", label: "AV Cusps Trileaflet" },
];

const echoDopplerRows: Array<{
  label: string;
  unit: string;
  aortic: keyof EchoWorksheetState;
  pulmonic: keyof EchoWorksheetState;
  tricuspid: keyof EchoWorksheetState;
  mitral: keyof EchoWorksheetState;
}> = [
  {
    label: "PPG",
    unit: "mmHg",
    aortic: "aorticPpg",
    pulmonic: "pulmonicPpg",
    tricuspid: "tricuspidPpg",
    mitral: "mitralPpg",
  },
  {
    label: "MPG",
    unit: "mmHg",
    aortic: "aorticMpg",
    pulmonic: "pulmonicMpg",
    tricuspid: "tricuspidMpg",
    mitral: "mitralMpg",
  },
  {
    label: "Velocity",
    unit: "m/s",
    aortic: "aorticVelocity",
    pulmonic: "pulmonicVelocity",
    tricuspid: "tricuspidVelocity",
    mitral: "mitralVelocity",
  },
  {
    label: "Valve Area",
    unit: "cm2",
    aortic: "aorticValveArea",
    pulmonic: "pulmonicValveArea",
    tricuspid: "tricuspidValveArea",
    mitral: "mitralValveArea",
  },
  {
    label: "PHT",
    unit: "ms",
    aortic: "aorticPht",
    pulmonic: "pulmonicPht",
    tricuspid: "tricuspidPht",
    mitral: "mitralPht",
  },
  {
    label: "Regurge",
    unit: "",
    aortic: "aorticRegurge",
    pulmonic: "pulmonicRegurge",
    tricuspid: "tricuspidRegurge",
    mitral: "mitralRegurge",
  },
];

const roleHome: Record<(typeof userRoles)[number], NavKey> = {
  RECEPTION: "dashboard",
  PHLEBOTOMIST: "dashboard",
  SONOGRAPHER: "sonography",
  DOCTOR: "sonography",
  LAB_TECH: "labReports",
  RADIOLOGIST: "sonography",
  MANAGER: "dashboard",
  FINANCE: "dashboard",
  QA: "dashboard",
  ADMIN: "dashboard",
};

const roleCopy: Record<
  (typeof userRoles)[number],
  { title: string; subtitle: string }
> = {
  RECEPTION: {
    title: "Reception command center",
    subtitle: "Register patients, start orders, and keep queue times low.",
  },
  PHLEBOTOMIST: {
    title: "Collection bench",
    subtitle: "Track pending samples and keep specimen handoff visible.",
  },
  SONOGRAPHER: {
    title: "Ultrasound worklist",
    subtitle: "Move scheduled studies through image capture, room turnover, and report handoff.",
  },
  DOCTOR: {
    title: "Doctor reading desk",
    subtitle:
      "Handle sonography intake handoff, interpret findings, and complete scan reports.",
  },
  LAB_TECH: {
    title: "Bench operations",
    subtitle:
      "Watch TAT, run QC, and complete typed lab reports without losing bench visibility.",
  },
  RADIOLOGIST: {
    title: "Scan review desk",
    subtitle: "Interpret sonography studies and finalize scan reports.",
  },
  MANAGER: {
    title: "Operational overview",
    subtitle:
      "Monitor lab flow, imaging throughput, staffing load, and revenue from one calm workspace.",
  },
  FINANCE: {
    title: "Billing desk",
    subtitle:
      "Capture payments and follow outstanding balances without losing traceability.",
  },
  QA: {
    title: "Quality assurance hub",
    subtitle: "Track QC breaches, maintenance due dates, and release risk.",
  },
  ADMIN: {
    title: "System control room",
    subtitle:
      "Oversee lab, imaging, billing, users, and integrations from a single shell.",
  },
};

const userDisplayByRole: Record<(typeof userRoles)[number], string> = {
  RECEPTION: "Front Desk",
  PHLEBOTOMIST: "Sample Collector",
  SONOGRAPHER: "Sonography Tech",
  DOCTOR: "Doctor",
  LAB_TECH: "Lab Technologist",
  RADIOLOGIST: "Reporting Specialist",
  MANAGER: "Operations Manager",
  FINANCE: "Finance Desk",
  QA: "Quality Officer",
  ADMIN: "System Administrator",
};

const defaultPortalActions: PortalAction[] = [
  { label: "Open patients", target: "patients", tone: "primary" },
  { label: "Open sonography", target: "sonography", tone: "ghost" },
];

const navCapabilityRequirements: Partial<Record<NavKey, Capability[]>> = {
  tracking: ["order:write"],
  sonography: ["order:write"],
  labReports: ["report:view"],
  scanReports: ["report:view"],
  inventory: ["inventory:manage"],
  billing: ["finance:manage"],
  analytics: ["finance:manage"],
  expenses: ["finance:manage"],
  services: ["service:view"],
  attendance: ["admin:view"],
  referrals: ["service:manage"],
  quality: ["qc:manage"],
  auditLogs: ["admin:view"],
  userManagement: ["user:manage"],
  alerts: ["admin:view"],
  settings: ["settings:view"],
};

const portalRouteSlugs: Record<PrimaryPortalRole, string> = {
  ADMIN: "admin",
  MANAGER: "manager",
  DOCTOR: "doctor",
  RECEPTION: "receptionist",
  SONOGRAPHER: "sonographer",
};

const portalRoleBySlug = Object.fromEntries(
  Object.entries(portalRouteSlugs).map(([role, slug]) => [slug, role]),
) as Record<string, PrimaryPortalRole>;

function isNavKey(value: string): value is NavKey {
  return navItems.some((item) => item.key === value);
}

function isPrimaryPortalRole(
  role: (typeof userRoles)[number],
): role is PrimaryPortalRole {
  return role in portalRouteSlugs;
}

function parsePortalHash(hash: string) {
  const match = /^#\/portal\/([^/]+)(?:\/([^/?#]+))?$/i.exec(hash.trim());
  if (!match) {
    return null;
  }

  const roleSlug = match[1];
  if (!roleSlug) {
    return null;
  }

  const role = portalRoleBySlug[roleSlug.toLowerCase()];
  const nav = match[2];
  if (!role || !nav || !isNavKey(nav)) {
    return null;
  }

  return { role, nav };
}

function buildPortalHash(role: PrimaryPortalRole, nav: NavKey) {
  return `#/portal/${portalRouteSlugs[role]}/${nav}`;
}

function resolvePortalNavForRole(role: (typeof userRoles)[number]) {
  const route = parsePortalHash(window.location.hash);
  if (route && route.role === role) {
    return route.nav;
  }

  return roleHome[role];
}

function hasNavAccess(key: NavKey, allowedActions: Capability[]) {
  if (key === "sonography" && allowedActions.includes("report:view")) {
    return true;
  }

  const requiredCapabilities = navCapabilityRequirements[key];
  if (!requiredCapabilities || requiredCapabilities.length === 0) {
    return true;
  }

  return requiredCapabilities.every((capability) =>
    allowedActions.includes(capability),
  );
}

const portalProfiles: Partial<
  Record<(typeof userRoles)[number], PortalProfile>
> = {
  ADMIN: {
    label: "Admin portal",
    summary:
      "Own user access, lab and imaging setup, and operational controls from one workspace.",
    spotlight:
      "This portal keeps service setup, lab reporting, imaging workflow, and system controls in view together.",
    navKeys: navItems.map((item) => item.key),
    highlights: [
      "User access",
      "Service catalog",
      "Lab workflow",
      "Imaging flow",
      "Facility controls",
    ],
    steps: [
      "Start from Dashboard for queue pressure, alerts, and cross-department flow.",
      "Use Sonography Worklist to monitor imaging room movement and pending reads.",
      "Use Lab Reports to keep typed bench reports moving toward release.",
      "Keep Services current before operational changes.",
      "Use Settings for users, backups, and facility configuration.",
    ],
    actions: [
      { label: "Open sonography", target: "sonography", tone: "primary" },
      { label: "System settings", target: "settings", tone: "ghost" },
    ],
  },
  MANAGER: {
    label: "Manager portal",
    summary:
      "Run the day-to-day lab and imaging operation with one view of queue pressure, staff activity, and operating results.",
    spotlight:
      "Use this portal to balance patient flow, lab bench pressure, imaging room pressure, report handoff, expenses, and staff performance.",
    navKeys: [
      "dashboard",
      "patients",
      "patientRecords",
      "sonography",
      "labReports",
      "scanReports",
      "analytics",
      "expenses",
      "services",
      "attendance",
      "userManagement",
      "alerts",
      "settings",
    ],
    highlights: [
      "Operations pulse",
      "Staff performance",
      "Lab queue",
      "Imaging queue",
      "Expenses",
      "Critical findings",
    ],
    steps: [
      "Read Dashboard first for queue pressure and critical flags across lab and imaging.",
      "Open Operations Report to compare collections, expenses, and stock activity by user.",
      "Use Sonography Worklist to spot imaging bottlenecks early.",
      "Open Lab Reports and Scan Reports when release or printing is delayed.",
      "Keep Users, Services, and Alerts aligned with active daily operations.",
    ],
    actions: [
      { label: "Open operations report", target: "analytics", tone: "primary" },
      { label: "Open scan reports", target: "scanReports", tone: "ghost" },
    ],
  },
  DOCTOR: {
    label: "Doctor portal",
    summary:
      "Review the scan queue, interpret findings, and complete scan reports with minimal distraction.",
    spotlight:
      "This portal is tuned for interpretation and reporting of sonography-driven studies.",
    navKeys: [
      "dashboard",
      "patients",
      "patientRecords",
      "sonography",
      "scanReports",
    ],
    highlights: [
      "Reading queue",
      "Clinical review",
      "Critical findings",
      "Structured reporting",
    ],
    steps: [
      "Start from Sonography Worklist to see what is ready for interpretation.",
      "Use Sonography Worklist to confirm scan readiness.",
      "Finalize narrative findings in Scan Reports.",
      "Escalate critical impressions without delaying scan handoff.",
    ],
    actions: [
      { label: "Open sonography", target: "sonography", tone: "primary" },
      { label: "Write scan report", target: "scanReports", tone: "ghost" },
    ],
  },
  RECEPTION: {
    label: "Receptionist portal",
    summary:
      "Handle registration, front-desk expenses, service lookup, and signed lab and scan result printing.",
    spotlight:
      "This portal keeps the first touchpoint clean so intake, cash movement, and report pickup stay fast and traceable.",
    navKeys: [
      "dashboard",
      "patients",
      "patientRecords",
      "sonography",
      "labReports",
      "expenses",
      "services",
      "scanReports",
      "settings",
    ],
    highlights: [
      "Patient registration",
      "Front desk spend",
      "Service lookup",
      "Signed result printing",
    ],
    steps: [
      "Register the patient and confirm the Trace Code.",
      "Use Patients to attach the correct scan service and complete intake.",
      "Record front-desk expenses when they happen.",
      "Use Lab Worklist to find results and print signed-off lab reports.",
      "Open Lab Reports to preview or print signed-off lab reports.",
      "Open Scan Reports only after the doctor or sonographer finishes the report, then preview or print it.",
    ],
    actions: [
      { label: "Register patient", target: "patients", tone: "primary" },
      { label: "Open Lab Worklist", target: "sonography", tone: "ghost" },
    ],
  },
  SONOGRAPHER: {
    label: "Sonographer portal",
    summary:
      "Run the imaging worklist, update scan status, and prepare structured handoff for doctor review.",
    spotlight:
      "This portal keeps the scan room focused on timely acquisition, status updates, and draft-ready reporting.",
    navKeys: [
      "dashboard",
      "patients",
      "patientRecords",
      "sonography",
      "scanReports",
    ],
    highlights: [
      "Scheduled scans",
      "Room flow",
      "Status updates",
      "Draft handoff",
    ],
    steps: [
      "Work from Sonography Worklist for scheduled studies.",
      "Update appointment status as patients arrive and scan.",
      "Use Scan Reports to draft structured ultrasound findings.",
      "Hand off completed studies to the doctor reading desk.",
    ],
    actions: [
      { label: "Open worklist", target: "sonography", tone: "primary" },
      { label: "Draft report", target: "scanReports", tone: "ghost" },
    ],
  },
};

const emptyWorkflow: WorkflowPayload = {
  orders: [],
  samples: [],
  imaging: [],
  reports: [],
  invoices: [],
  payments: [],
  maintenance: [],
  notifications: [],
};

const emptySyncStatus: IntegrationDispatchStatusPayload = {
  pending: 0,
  failed: 0,
  conflicts: 0,
  synced: 0,
  queuedNotifications: 0,
  failedNotifications: 0,
  lastAttemptAt: null,
  integrationConfigured: false,
  notificationGatewayConfigured: false,
  backupStorageConfigured: false,
  backupIntervalHours: 24,
  mode: "standalone",
  worker: {
    enabled: true,
    intervalMs: 30000,
    batchSize: 25,
    targetsConfigured: false,
  },
  lastRun: null,
};

function buildEmptyExpenseWorkspace(
  range: FinanceAnalyticsPayload["range"],
): ExpenseWorkspacePayload {
  return {
    generatedAt: new Date().toISOString(),
    range,
    availableCategories: [],
    summary: {
      totalCents: 0,
      entryCount: 0,
    },
    categories: [],
    expenses: [],
  };
}

function buildCurrentDateInputValue() {
  const current = new Date();
  const localDate = new Date(
    current.getTime() - current.getTimezoneOffset() * 60 * 1000,
  );
  return localDate.toISOString().slice(0, 10);
}
function formatCalendarDate(value: string) {
  if (!value) return "Select date";
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function CalendarRangePicker({
  value,
  onChange,
  defaultMode = "range",
  label = "Date filter",
}: {
  value: CustomDateRange;
  onChange: (value: CustomDateRange) => void;
  defaultMode?: "single" | "range";
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"single" | "range">(defaultMode);
  const [rangeStartPending, setRangeStartPending] = useState(false);
  const activeDate = value.startDate || buildCurrentDateInputValue();
  const activeDateParts = activeDate.split("-");
  const year = Number(activeDateParts[0] ?? 0);
  const month = Number(activeDateParts[1] ?? 1);
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(year, month - 1, 1),
  );
  const monthStart = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
  const monthLength = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0,
  ).getDate();
  const leadingDays = monthStart.getDay();
  const calendarCells = Array.from(
    { length: Math.ceil((leadingDays + monthLength) / 7) * 7 },
    (_, index) => {
      const date = index - leadingDays + 1;
      return date > 0 && date <= monthLength ? date : null;
    },
  );
  const rangeLabel = value.startDate
    ? value.endDate && value.endDate !== value.startDate
      ? `${formatCalendarDate(value.startDate)} - ${formatCalendarDate(value.endDate)}`
      : formatCalendarDate(value.startDate)
    : "Select date";

  function selectDate(date: number) {
    const nextDate = `${visibleMonth.getFullYear()}-${String(
      visibleMonth.getMonth() + 1,
    ).padStart(2, "0")}-${String(date).padStart(2, "0")}`;
    if (mode === "single") {
      onChange({ startDate: nextDate, endDate: nextDate });
      setOpen(false);
      return;
    }
    if (!rangeStartPending) {
      onChange({ startDate: nextDate, endDate: "" });
      setRangeStartPending(true);
      return;
    }
    onChange({
      startDate: nextDate < value.startDate ? nextDate : value.startDate,
      endDate: nextDate < value.startDate ? value.startDate : nextDate,
    });
    setRangeStartPending(false);
    setOpen(false);
  }

  return (
    <div className="calendar-filter">
      <span className="calendar-filter-label">{label}</span>
      <button
        type="button"
        className="calendar-filter-trigger"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span aria-hidden="true">▦</span>
        {rangeLabel}
        <span className="calendar-trigger-caret" aria-hidden="true">⌄</span>
      </button>
      {open ? (
        <div className="calendar-popover" role="dialog" aria-label={label}>
          <div className="calendar-mode-switch" role="group" aria-label="Selection mode">
            <button
              type="button"
              className={mode === "single" ? "selected" : ""}
              onClick={() => {
                setMode("single");
                setRangeStartPending(false);
                if (value.startDate) onChange({ startDate: value.startDate, endDate: value.startDate });
              }}
            >Single date</button>
            <button
              type="button"
              className={mode === "range" ? "selected" : ""}
              onClick={() => {
                setMode("range");
                setRangeStartPending(false);
              }}
            >Date range</button>
          </div>
          <div className="calendar-month-header">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1))}
            >‹</button>
            <strong>{visibleMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</strong>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1))}
            >›</button>
          </div>
          <div className="calendar-grid calendar-weekdays" aria-hidden="true">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((weekday) => <span key={weekday}>{weekday}</span>)}
          </div>
          <div className="calendar-grid">
            {calendarCells.map((date, index) => {
              if (!date) return <span key={`empty-${index}`} />;
              const dateValue = `${visibleMonth.getFullYear()}-${String(visibleMonth.getMonth() + 1).padStart(2, "0")}-${String(date).padStart(2, "0")}`;
              const isSelected = dateValue === value.startDate || dateValue === value.endDate;
              const isInRange = Boolean(value.startDate && value.endDate && dateValue > value.startDate && dateValue < value.endDate);
              return (
                <button
                  key={dateValue}
                  type="button"
                  className={`${isSelected ? "selected" : ""} ${isInRange ? "in-range" : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => selectDate(date)}
                >{date}</button>
              );
            })}
          </div>
          <button
            type="button"
            className="calendar-today-button"
            onClick={() => {
              const today = buildCurrentDateInputValue();
              onChange({ startDate: today, endDate: today });
              setMode("single");
              setRangeStartPending(false);
              setVisibleMonth(new Date());
              setOpen(false);
            }}
          >Today</button>
        </div>
      ) : null}
    </div>
  );
}

function buildEmptyAttendanceWorkspace(
  date: string,
): AttendanceWorkspacePayload {
  return {
    date,
    generatedAt: new Date().toISOString(),
    settings: {
      offDays: [],
      holidays: [],
    },
    summary: {
      presentCount: 0,
      closedCount: 0,
      absentCount: 0,
      offDayCount: 0,
      holidayCount: 0,
    },
    entries: [],
  };
}

function formatMoney(cents: number) {
  return `GHc ${(cents / 100).toFixed(2)}`;
}

function formatMoneyInput(cents: number | null | undefined) {
  if (cents == null) {
    return "";
  }

  return (cents / 100).toFixed(2);
}

function parseMoneyInputToCents(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }

  const amount = Number(trimmed);
  if (!Number.isFinite(amount) || amount < 0) {
    return Number.NaN;
  }

  return Math.round(amount * 100);
}

function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

function buildAnalyticsQueryString(
  range: FinanceAnalyticsPayload["range"],
  customDateRange: { startDate: string; endDate: string },
) {
  const params = new URLSearchParams({ range });
  if (range === "CUSTOM") {
    if (customDateRange.startDate) {
      params.set("startDate", customDateRange.startDate);
    }
    if (customDateRange.endDate) {
      params.set("endDate", customDateRange.endDate);
    }
  }
  return params.toString();
}

function isWithinAnalyticsDateRange(
  value: string,
  range: FinanceAnalyticsPayload["range"],
  customStartDate: string | null,
  customEndDate: string | null,
) {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) {
    return false;
  }
  if (range === "ALL") {
    return true;
  }

  let start: Date | null = null;
  let end: Date | null = null;
  if (range === "CUSTOM") {
    start = customStartDate ? new Date(customStartDate) : null;
    end = customEndDate ? new Date(customEndDate) : null;
  } else {
    const today = new Date();
    start = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
    );
    end = new Date(start.getTime() + 24 * 60 * 60 * 1000 - 1);
    if (range === "YESTERDAY") {
      start.setUTCDate(start.getUTCDate() - 1);
      end.setUTCDate(end.getUTCDate() - 1);
    } else if (range === "7D") {
      start.setUTCDate(start.getUTCDate() - 6);
    } else if (range === "30D") {
      start.setUTCDate(start.getUTCDate() - 29);
    }
  }

  return (!start || timestamp >= start.getTime()) &&
    (!end || timestamp <= end.getTime());
}

function splitTurnaroundMinutes(totalMinutes: number) {
  const safeTotal = Math.max(0, Math.trunc(totalMinutes));
  const tatDays = Math.floor(safeTotal / (24 * 60));
  const remainingMinutes = safeTotal % (24 * 60);
  const tatHours = Math.floor(remainingMinutes / 60);
  const tatMinutes = remainingMinutes % 60;

  return {
    tatDays: String(tatDays),
    tatHours: String(tatHours),
    tatMinutes: String(tatMinutes),
  };
}

function buildTurnaroundMinutes(parts: {
  tatDays: string;
  tatHours: string;
  tatMinutes: string;
}) {
  const tatDays = Number(parts.tatDays || "0");
  const tatHours = Number(parts.tatHours || "0");
  const tatMinutes = Number(parts.tatMinutes || "0");

  if (
    !Number.isInteger(tatDays) ||
    !Number.isInteger(tatHours) ||
    !Number.isInteger(tatMinutes) ||
    tatDays < 0 ||
    tatHours < 0 ||
    tatMinutes < 0
  ) {
    return { error: "Turnaround time must use whole numbers only." } as const;
  }

  if (tatHours > 23) {
    return { error: "Hours must be between 0 and 23." } as const;
  }

  if (tatMinutes > 59) {
    return { error: "Minutes must be between 0 and 59." } as const;
  }

  const totalMinutes = tatDays * 24 * 60 + tatHours * 60 + tatMinutes;
  if (totalMinutes <= 0) {
    return {
      error: "Turnaround time must be above zero. Use days, hours, or minutes.",
    } as const;
  }

  return { totalMinutes } as const;
}

function formatTurnaroundMinutes(totalMinutes: number) {
  const { tatDays, tatHours, tatMinutes } = splitTurnaroundMinutes(totalMinutes);
  const parts: string[] = [];

  if (tatDays !== "0") {
    parts.push(`${tatDays}d`);
  }
  if (tatHours !== "0") {
    parts.push(`${tatHours}h`);
  }
  if (tatMinutes !== "0" || parts.length === 0) {
    parts.push(`${tatMinutes}m`);
  }

  return parts.join(" ");
}

function parseTurnaroundText(value: string) {
  const normalized = value.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  if (/^\d+$/u.test(normalized)) {
    const totalMinutes = Number(normalized);
    return Number.isInteger(totalMinutes) && totalMinutes > 0
      ? totalMinutes
      : null;
  }

  const tokenPattern = /(\d+)\s*(d|day|days|h|hr|hrs|hour|hours|m|min|mins|minute|minutes)\b/giu;
  let totalMinutes = 0;
  let matched = false;
  const remainder = normalized.replace(tokenPattern, (_, amountText: string, unit: string) => {
    matched = true;
    const amount = Number(amountText);
    if (unit.startsWith("d")) {
      totalMinutes += amount * 24 * 60;
    } else if (unit.startsWith("h")) {
      totalMinutes += amount * 60;
    } else {
      totalMinutes += amount;
    }
    return " ";
  });

  if (!matched) {
    return null;
  }

  const leftover = remainder.replace(/[+,/\-]/gu, " ").replace(/\s+/gu, "").trim();
  if (leftover) {
    return null;
  }

  return totalMinutes > 0 ? totalMinutes : null;
}

function stripFileExtension(fileName: string) {
  return fileName.replace(/\.[^.]+$/u, "").trim();
}

function normalizeImportedTemplateText(value: string) {
  return value
    .replace(/\r\n?/gu, "\n")
    .replace(/\u0000/gu, "")
    .replace(/\n{3,}/gu, "\n\n")
    .trim();
}

function normalizePatientSearchValue(value: string) {
  return value.trim().toLowerCase().replace(/\s+/gu, " ");
}

function patientMatchesSearch(patient: PatientRecord, query: string) {
  const normalizedQuery = normalizePatientSearchValue(query);
  if (!normalizedQuery) {
    return true;
  }

  const name = [patient.firstName, patient.middleName ?? "", patient.lastName]
    .filter(Boolean)
    .join(" ");
  const searchableText = [
    name,
    patient.traceCode,
    patient.phone,
    patient.nhisId ?? "",
    patient.referralDoctorName ?? "",
  ]
    .map(normalizePatientSearchValue)
    .join(" ");

  return normalizedQuery
    .split(" ")
    .filter(Boolean)
    .every((token) => searchableText.includes(token));
}

function extractPdfPageText(
  items: Array<{ str?: string; transform?: number[]; hasEOL?: boolean }>,
) {
  const lines: string[] = [];
  let currentLine: string[] = [];
  let currentY: number | null = null;

  const flushLine = () => {
    if (currentLine.length === 0) {
      currentY = null;
      return;
    }

    lines.push(
      currentLine
        .join(" ")
        .replace(/\s+([,.;:!?])/gu, "$1")
        .replace(/\s+/gu, " ")
        .trim(),
    );
    currentLine = [];
    currentY = null;
  };

  for (const item of items) {
    const text = (item.str ?? "").replace(/\s+/gu, " ").trim();
    const nextY = Array.isArray(item.transform) ? Number(item.transform[5] ?? 0) : null;

    if (currentY !== null && nextY !== null && Math.abs(currentY - nextY) > 3) {
      flushLine();
    }

    if (text) {
      currentLine.push(text);
    }

    if (nextY !== null) {
      currentY = nextY;
    }

    if (item.hasEOL) {
      flushLine();
    }
  }

  flushLine();
  return lines.join("\n");
}

function escapeEditorHtml(value: string) {
  return value
    .replace(/&/gu, "&amp;")
    .replace(/</gu, "&lt;")
    .replace(/>/gu, "&gt;")
    .replace(/"/gu, "&quot;")
    .replace(/'/gu, "&#39;");
}

const labResultTemplateTypeLabels: Record<LabResultTemplateType, string> = {
  NUMERIC_PANEL: "Numeric panel",
  SINGLE_VALUE: "Single value",
  QUALITATIVE: "Qualitative",
  BLOOD_GROUP: "Blood group",
  DESCRIPTIVE: "Descriptive",
  CULTURE_SENSITIVITY: "Culture and sensitivity",
};

function createLabReportSections(testNames: string[]): LabReportSectionDraft[] {
  return testNames.map((testName) => ({
    testName,
    templateType: "",
    status: "Pending",
    values: {},
    analyteRows: [
      { analyte: "", result: "", unit: "", referenceRange: "", flag: "" },
    ],
    sensitivityRows: [{ antibiotic: "", interpretation: "" }],
  }));
}

function isLabReportSectionDraft(value: unknown): value is LabReportSectionDraft {
  if (!value || typeof value !== "object") {
    return false;
  }
  const section = value as Partial<LabReportSectionDraft>;
  const valuesAreStrings =
    section.values !== null &&
    typeof section.values === "object" &&
    Object.values(section.values).every(
      (fieldValue) => typeof fieldValue === "string",
    );
  const analyteRowsAreValid =
    Array.isArray(section.analyteRows) &&
    section.analyteRows.every(
      (row) =>
        row !== null &&
        typeof row === "object" &&
        ["analyte", "result", "unit", "referenceRange", "flag"].every(
          (field) => typeof (row as Record<string, unknown>)[field] === "string",
        ),
    );
  const sensitivityRowsAreValid =
    Array.isArray(section.sensitivityRows) &&
    section.sensitivityRows.every(
      (row) =>
        row !== null &&
        typeof row === "object" &&
        ["antibiotic", "interpretation"].every(
          (field) => typeof (row as Record<string, unknown>)[field] === "string",
        ),
    );
  return (
    typeof section.testName === "string" &&
    (section.templateType === "" ||
      labResultTemplateTypes.includes(section.templateType as LabResultTemplateType)) &&
    (section.status === "Pending" || section.status === "Done") &&
    valuesAreStrings &&
    analyteRowsAreValid &&
    sensitivityRowsAreValid
  );
}

function serializeLabReportFindings(
  sections: LabReportSectionDraft[],
  narrative: string,
) {
  const sectionHtml = sections
    .map((section) => {
      const data = escapeEditorHtml(
        encodeURIComponent(JSON.stringify(section)),
      );
      const typeLabel = section.templateType
        ? labResultTemplateTypeLabels[section.templateType]
        : "TODO: Select a template type";
      let resultsHtml =
        "<p>TODO: Clinician review required. Confirm this test's field definitions before clinical use.</p>";

      if (section.templateType === "NUMERIC_PANEL") {
        resultsHtml = `<table><thead><tr><th>Analyte</th><th>Result</th><th>Unit</th><th>Reference range</th><th>Flag</th></tr></thead><tbody>${section.analyteRows
          .map(
            (row) =>
              `<tr><td>${escapeEditorHtml(row.analyte || "TODO: analyte")}</td><td>${escapeEditorHtml(row.result || "TODO: result")}</td><td>${escapeEditorHtml(row.unit || "TODO: unit")}</td><td>${escapeEditorHtml(row.referenceRange || "TODO: range")}</td><td>${escapeEditorHtml(row.referenceRange ? row.flag || "TODO: review flag" : "TODO: range required")}</td></tr>`,
          )
          .join("")}</tbody></table><p>TODO: Confirm age- and sex-specific ranges and flag rules with the clinician.</p>`;
      } else if (section.templateType === "SINGLE_VALUE") {
        resultsHtml = `<table><tbody><tr><th>Analyte</th><td>${escapeEditorHtml(section.values.analyte || "TODO: analyte")}</td></tr><tr><th>Result</th><td>${escapeEditorHtml(section.values.result || "TODO: result")}</td></tr><tr><th>Unit</th><td>${escapeEditorHtml(section.values.unit || "TODO: unit")}</td></tr><tr><th>Reference range</th><td>${escapeEditorHtml(section.values.referenceRange || "TODO: range")}</td></tr><tr><th>Flag</th><td>${escapeEditorHtml(section.values.referenceRange ? section.values.flag || "TODO: review flag" : "TODO: range required")}</td></tr></tbody></table><p>TODO: Confirm age-, sex-, and cycle-specific ranges with the clinician.</p>`;
      } else if (section.templateType === "QUALITATIVE") {
        resultsHtml = `<table><tbody><tr><th>Result</th><td>${escapeEditorHtml(section.values.result || "TODO: choose result")}</td></tr><tr><th>Additional details</th><td>${escapeEditorHtml(section.values.additionalDetails || "TODO: clinician-defined fields")}</td></tr></tbody></table><p>TODO: Confirm test-specific method, titre, species, and other fields with the clinician.</p>`;
      } else if (section.templateType === "BLOOD_GROUP") {
        resultsHtml = `<table><tbody><tr><th>ABO group</th><td>${escapeEditorHtml(section.values.abo || "TODO: choose ABO group")}</td></tr><tr><th>Rhesus (D)</th><td>${escapeEditorHtml(section.values.rhesus || "TODO: choose Rh(D)")}</td></tr></tbody></table><p>TODO: Confirm the laboratory's approved blood-group reporting template.</p>`;
      } else if (section.templateType === "DESCRIPTIVE") {
        resultsHtml = `<table><tbody><tr><th>TODO: clinician-defined findings</th><td>${escapeEditorHtml(section.values.description || "TODO: enter approved findings")}</td></tr></tbody></table><p>TODO: Replace with clinician-approved groups and option fields.</p>`;
      } else if (section.templateType === "CULTURE_SENSITIVITY") {
        resultsHtml = `<p>Organism: ${escapeEditorHtml(section.values.organism || "TODO: organism")}</p><p>Colony count: ${escapeEditorHtml(section.values.colonyCount || "TODO: colony count")}</p><table><thead><tr><th>Antibiotic</th><th>Interpretation</th></tr></thead><tbody>${section.sensitivityRows
          .map(
            (row) =>
              `<tr><td>${escapeEditorHtml(row.antibiotic || "TODO: antibiotic")}</td><td>${escapeEditorHtml(row.interpretation || "TODO: choose interpretation")}</td></tr>`,
          )
          .join("")}</tbody></table><p>TODO: Confirm organism, colony-count units, antibiotic panel, and sensitivity terminology with the clinician.</p>`;
      }

      return `<section class="lab-report-result-section" data-lab-report-section="${data}"><h2>${escapeEditorHtml(section.testName)}</h2><p><strong>Template:</strong> ${escapeEditorHtml(typeLabel)} · <strong>Status:</strong> ${section.status}</p>${resultsHtml}</section>`;
    })
    .join("");
  const narrativeHtml = narrative.trim()
    ? `<section class="lab-report-narrative" data-lab-report-narrative="true"><h2>Report comment</h2>${ensureRichTextHtml(narrative)}</section>`
    : "";

  return `${sectionHtml}${narrativeHtml}`;
}

function parseLabReportFindings(
  findings: string,
  testNames: string[],
): LabReportDraftContent {
  if (typeof DOMParser === "undefined") {
    return {
      sections: createLabReportSections(testNames),
      narrative: ensureRichTextHtml(findings),
    };
  }

  const parsed = new DOMParser().parseFromString(findings, "text/html");
  const sections = Array.from(
    parsed.querySelectorAll<HTMLElement>("[data-lab-report-section]"),
  ).flatMap((element) => {
    const encoded = element.dataset.labReportSection;
    if (!encoded) {
      return [];
    }

    try {
      const section: unknown = JSON.parse(decodeURIComponent(encoded));
      return isLabReportSectionDraft(section) ? [section] : [];
    } catch {
      return [];
    }
  });
  const narrativeSection = parsed.querySelector<HTMLElement>(
    "[data-lab-report-narrative]",
  );

  return {
    sections:
      sections.length > 0 ? sections : createLabReportSections(testNames),
    narrative: narrativeSection
      ? narrativeSection.innerHTML
      : sections.length > 0
        ? ""
        : ensureRichTextHtml(findings),
  };
}

function plainTextToRichHtml(value: string) {
  const normalized = normalizeImportedTemplateText(value);
  if (!normalized) {
    return "";
  }

  return normalized
    .split(/\n{2,}/u)
    .map(
      (paragraph) =>
        `<p>${escapeEditorHtml(paragraph).replace(/\n/gu, "<br />")}</p>`,
    )
    .join("");
}

function looksLikeHtml(value: string) {
  return /<\/?[a-z][^>]*>/iu.test(value);
}

function ensureRichTextHtml(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  return looksLikeHtml(trimmed) ? trimmed : plainTextToRichHtml(trimmed);
}

function buildRichTextTextBlock(value: string) {
  return plainTextToRichHtml(value);
}

function joinRichTextSections(...sections: string[]) {
  return sections
    .map((section) => section.trim())
    .filter(Boolean)
    .join("");
}

function buildNarrativeReportDocumentHtml(params: {
  medicalHistory?: string | null;
  findings?: string | null;
  impression?: string | null;
}) {
  const sections = [
    params.medicalHistory?.trim()
      ? `<p><strong>History</strong></p>${ensureRichTextHtml(params.medicalHistory)}`
      : "",
    params.findings?.trim()
      ? params.medicalHistory?.trim() || params.impression?.trim()
        ? `<p><strong>Report</strong></p>${ensureRichTextHtml(params.findings)}`
        : ensureRichTextHtml(params.findings)
      : "",
    params.impression?.trim()
      ? `<p><strong>Impression</strong></p>${ensureRichTextHtml(params.impression)}`
      : "",
  ];

  return joinRichTextSections(...sections);
}

function richTextToPlainText(value: string) {
  if (!value.trim()) {
    return "";
  }

  if (typeof document === "undefined") {
    return value.replace(/<[^>]+>/gu, " ").replace(/\s+/gu, " ").trim();
  }

  const container = document.createElement("div");
  container.innerHTML = value;
  return (container.textContent || container.innerText || "")
    .replace(/\s+/gu, " ")
    .trim();
}

function buildEchoWorksheetHtml(params: {
  patient: PatientRecord | null;
  traceCode: string;
  worksheet: EchoWorksheetState;
  technician: string;
}) {
  const { patient, traceCode, worksheet, technician } = params;
  const read = (value: string) => escapeEditorHtml(value.trim() || " ");
  const labelStyle =
    "font-size:10px; font-weight:800; letter-spacing:0.08em; text-transform:uppercase; color:#111827;";
  const valueStyle =
    "min-height:18px; border-bottom:1px solid rgba(17,24,39,0.72); padding:1px 0; font-size:11px; line-height:1.2; color:#111827;";
  const patientName = patient
    ? `${patient.firstName} ${patient.middleName ?? ""} ${patient.lastName}`
        .replace(/\s+/gu, " ")
        .trim()
    : "";
  const patientSex = patient?.gender?.trim() ?? "";
  const patientDob = formatDateOnly(patient?.dateOfBirth);
  const patientAge = formatPatientAge(patient?.dateOfBirth);

  const lineField = (label: string, value: string, wide = false) => `
    <div style="display:grid; gap:4px; ${wide ? "grid-column: span 2;" : ""}">
      <div style="${labelStyle}">${escapeEditorHtml(label)}</div>
      <div style="${valueStyle} white-space:pre-wrap;">${read(value)}</div>
    </div>`;

  const lineTextarea = (label: string, value: string, minHeight: number) => `
    <div style="display:grid; gap:4px;">
      <div style="${labelStyle}">${escapeEditorHtml(label)}</div>
      <div style="min-height:${minHeight}px; ${valueStyle} white-space:pre-wrap;">${read(value)}</div>
    </div>`;

  const measurementCells = echoMeasurementPairs
    .flatMap(({ left, right }) => [left, right])
    .map(
      (field) => `
        <div style="display:grid; gap:4px;">
          <div style="${labelStyle}">${escapeEditorHtml(field.label)}</div>
          <div style="${valueStyle}">${read(worksheet[field.key])}</div>
        </div>`,
    )
    .join("");

  const otherCells = echoOtherFieldRows
    .map(
      (field) => `
        <div style="display:grid; gap:4px;">
          <div style="${labelStyle}">${escapeEditorHtml(field.label)}</div>
          <div style="display:grid; grid-template-columns:minmax(0,1fr) auto; gap:6px; align-items:end; ${valueStyle}">
            <span>${read(worksheet[field.key])}</span>
            ${field.suffix ? `<span style="font-size:9px; color:#475569;">${escapeEditorHtml(field.suffix)}</span>` : ""}
          </div>
        </div>`,
    )
    .join("");

  const dopplerTable = echoDopplerRows
    .map(
      (row) => `
        <tr>
          <th style="padding:5px 6px; border:1px solid #1f2937; text-align:left; font-size:10px; letter-spacing:0.04em; text-transform:uppercase;">${escapeEditorHtml(row.label)}</th>
          <td style="padding:5px 6px; border:1px solid #1f2937; vertical-align:top; min-width:88px;"><div style="min-height:16px; border-bottom:1px solid rgba(17,24,39,0.72); font-size:11px; line-height:1.2;">${read(worksheet[row.aortic])}</div>${row.unit ? `<div style="font-size:9px; color:#475569; margin-top:2px;">${escapeEditorHtml(row.unit)}</div>` : ""}</td>
          <td style="padding:5px 6px; border:1px solid #1f2937; vertical-align:top; min-width:88px;"><div style="min-height:16px; border-bottom:1px solid rgba(17,24,39,0.72); font-size:11px; line-height:1.2;">${read(worksheet[row.pulmonic])}</div>${row.unit ? `<div style="font-size:9px; color:#475569; margin-top:2px;">${escapeEditorHtml(row.unit)}</div>` : ""}</td>
          <td style="padding:5px 6px; border:1px solid #1f2937; vertical-align:top; min-width:88px;"><div style="min-height:16px; border-bottom:1px solid rgba(17,24,39,0.72); font-size:11px; line-height:1.2;">${read(worksheet[row.tricuspid])}</div>${row.unit ? `<div style="font-size:9px; color:#475569; margin-top:2px;">${escapeEditorHtml(row.unit)}</div>` : ""}</td>
          <td style="padding:5px 6px; border:1px solid #1f2937; vertical-align:top; min-width:88px;"><div style="min-height:16px; border-bottom:1px solid rgba(17,24,39,0.72); font-size:11px; line-height:1.2;">${read(worksheet[row.mitral])}</div>${row.unit ? `<div style="font-size:9px; color:#475569; margin-top:2px;">${escapeEditorHtml(row.unit)}</div>` : ""}</td>
        </tr>`,
    )
    .join("");

  return `
    <div style="border:2px solid #1f2937; border-radius:6px; padding:14px; background:#ffffff; color:#111827; font-family:'Segoe UI', Arial, sans-serif; box-shadow:0 8px 16px rgba(15,23,42,0.05);">
      <div style="display:grid; gap:10px;">
        <div style="font-size:13px; font-weight:800; color:#111827; letter-spacing:0.02em; text-transform:uppercase;">Adult Echocardiography Worksheet</div>
        <div style="display:grid; grid-template-columns:minmax(0,1.7fr) repeat(2,minmax(112px,1fr)); gap:10px;">
          ${lineField("Name", patientName, true)}
          ${lineField("Date", formatDateOnly(worksheet.studyDate))}
          ${lineField("ID", traceCode)}
        </div>
        <div style="display:grid; grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,1.8fr); gap:10px;">
          ${lineField("DOB", patientDob)}
          ${lineField("Age", patientAge)}
          ${lineField("Sex", patientSex)}
          ${lineField("Referring Physician", worksheet.referringPhysician)}
        </div>
        <div style="display:grid; grid-template-columns:minmax(0,1fr) 180px; gap:10px; align-items:start;">
          ${lineTextarea("Indications", worksheet.indications, 34)}
          ${lineField("Tech", technician)}
        </div>
        <div style="display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; align-items:end;">
          ${lineField("Height", worksheet.height)}
          ${lineField("Weight", worksheet.weight)}
          ${lineField("BSA", worksheet.bodySurfaceArea)}
          <div style="display:grid; gap:4px;">
            <div style="${labelStyle}">BP</div>
            <div style="display:grid; grid-template-columns:minmax(0,1fr) auto minmax(0,1fr); gap:8px; align-items:end;">
              <div style="${valueStyle}">${read(worksheet.bloodPressureSystolic)}</div>
              <div style="font-weight:700; color:#111827;">/</div>
              <div style="${valueStyle}">${read(worksheet.bloodPressureDiastolic)}</div>
            </div>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:minmax(0,1.2fr) minmax(220px,0.9fr); gap:0; border:1.5px solid #1f2937;">
          <div style="display:grid; gap:10px; padding:10px; border-right:1.5px solid #1f2937;">
            <div style="${labelStyle}">M-Mode/2D Measurements</div>
            <div style="display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px 12px;">${measurementCells}</div>
          </div>
          <div style="display:grid; gap:10px; padding:10px;">
            <div style="${labelStyle}">Other</div>
            <div style="display:grid; gap:10px 12px;">${otherCells}</div>
          </div>
        </div>
        <div style="display:grid; gap:8px;">
          <div style="${labelStyle}">Doppler Measurements</div>
          <table style="width:100%; border-collapse:collapse; font-size:10px; color:#111827;">
            <thead>
              <tr>
                <th style="padding:5px 6px; border:1px solid #1f2937; text-align:left; font-size:10px; letter-spacing:0.04em; text-transform:uppercase;">&nbsp;</th>
                <th style="padding:5px 6px; border:1px solid #1f2937; font-size:10px; letter-spacing:0.04em; text-transform:uppercase;">Aortic</th>
                <th style="padding:5px 6px; border:1px solid #1f2937; font-size:10px; letter-spacing:0.04em; text-transform:uppercase;">Pulmonic</th>
                <th style="padding:5px 6px; border:1px solid #1f2937; font-size:10px; letter-spacing:0.04em; text-transform:uppercase;">Tricuspid</th>
                <th style="padding:5px 6px; border:1px solid #1f2937; font-size:10px; letter-spacing:0.04em; text-transform:uppercase;">Mitral</th>
              </tr>
            </thead>
            <tbody>${dopplerTable}</tbody>
          </table>
        </div>
        <div style="display:grid; gap:6px;">
          <div style="${labelStyle}">Comments</div>
          <div style="min-height:72px; border:1px solid rgba(17,24,39,0.72); border-radius:4px; padding:8px 10px; white-space:pre-wrap; font-size:11px; line-height:1.25; color:#111827;">${read(worksheet.comments)}</div>
        </div>
      </div>
    </div>`;
}

function buildEchoWorksheetReportContent(params: {
  patient: PatientRecord | null;
  traceCode: string;
  worksheet: EchoWorksheetState;
  technician: string;
  title: string;
}) {
  const { patient, traceCode, worksheet, technician, title } = params;
  const medicalHistory = buildRichTextTextBlock(
    [
      worksheet.indications.trim()
        ? `Clinical indication: ${worksheet.indications.trim()}`
        : "Clinical indication: Adult echocardiography review.",
      worksheet.referringPhysician.trim()
        ? `Referring physician: ${worksheet.referringPhysician.trim()}`
        : "",
      technician.trim() ? `Tech: ${technician.trim()}` : "",
      worksheet.height.trim() ? `Height: ${worksheet.height.trim()}` : "",
      worksheet.weight.trim() ? `Weight: ${worksheet.weight.trim()}` : "",
      worksheet.bodySurfaceArea.trim()
        ? `BSA: ${worksheet.bodySurfaceArea.trim()}`
        : "",
      worksheet.bloodPressureSystolic.trim() || worksheet.bloodPressureDiastolic.trim()
        ? `BP: ${worksheet.bloodPressureSystolic.trim()} / ${worksheet.bloodPressureDiastolic.trim()}`
        : "",
      patient?.traceCode
        ? `Trace code: ${patient.traceCode}`
        : traceCode
          ? `Trace code: ${traceCode}`
          : "",
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return {
    medicalHistory,
    summary: worksheet.indications.trim() || title.trim(),
    findings: buildEchoWorksheetHtml({
      patient,
      traceCode,
      worksheet,
      technician,
    }),
    impression: ensureRichTextHtml(
      worksheet.conclusion.trim() ||
        worksheet.comments.trim() ||
        "Adult echocardiography worksheet completed.",
    ),
  };
}

function extractStructuredTemplateSections(text: string) {
  const normalized = normalizeImportedTemplateText(text);
  const sectionPattern =
    /^(TITLE|REPORT TITLE|MEDICAL HISTORY|HISTORY|SUMMARY|DESCRIPTION|FINDINGS|IMPRESSION|RECOMMENDATION)\s*:?\s*$/gimu;
  const matches = Array.from(normalized.matchAll(sectionPattern));
  const sections = new Map<string, string>();

  if (matches.length > 0) {
    for (let index = 0; index < matches.length; index += 1) {
      const match = matches[index];
      if (!match) {
        continue;
      }
      const nextMatch = matches[index + 1];
      const key = (match[1] ?? "").toUpperCase();
      const start = (match.index ?? 0) + match[0].length;
      const end = nextMatch?.index ?? normalized.length;
      sections.set(key, normalized.slice(start, end).trim());
    }
  }

  const lines = normalized
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const detectedTitle =
    sections.get("TITLE") ||
    sections.get("REPORT TITLE") ||
    (lines[0] && !lines[0].includes(":") ? lines[0] : "");
  const findings =
    sections.get("FINDINGS") || sections.get("DESCRIPTION") || normalized;
  const impression = sections.get("IMPRESSION") || "";
  const summary =
    sections.get("SUMMARY") ||
    (impression ? impression.split("\n")[0]?.trim() ?? "" : "");

  return {
    title: detectedTitle,
    medicalHistory:
      sections.get("MEDICAL HISTORY") || sections.get("HISTORY") || "",
    summary,
    findings,
    impression,
    recommendation: sections.get("RECOMMENDATION") || "",
  };
}

function formatStudyDepartmentLabel(
  department: FinanceAnalyticsPayload["studyPerformance"][number]["department"],
) {
  return department === "IMAGING" ? "Imaging" : "Lab";
}

function formatStudyKindLabel(
  kind: FinanceAnalyticsPayload["studyPerformance"][number]["kind"],
) {
  return kind === "IMAGING" ? "Scan" : "Test";
}

function splitStructuredLine(line: string, delimiter: string) {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const nextChar = line[index + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === delimiter && !inQuotes) {
      values.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  values.push(current.trim());
  return values;
}

function parseBulkServiceText(source: string) {
  const rows = source
    .split(/\r?\n/)
    .map((line, index) => ({ line: line.trim(), lineNumber: index + 1 }))
    .filter(({ line }) => line && !line.startsWith("#"));
  const services: ParsedBulkServiceRow[] = [];
  const errors: string[] = [];

  for (const row of rows) {
    const delimiter = row.line.includes("\t")
      ? "\t"
      : row.line.includes("|")
        ? "|"
        : ",";
    const values = splitStructuredLine(row.line, delimiter);

    if (
      values[0]?.toLowerCase() === "code" &&
      values[1]?.toLowerCase() === "name" &&
      values[2]?.toLowerCase() === "kind"
    ) {
      continue;
    }

    if (values.length < 6 || values.length > 7) {
      errors.push(
        `Line ${row.lineNumber}: use code, name, kind, specimen/modality, price, TAT, and optional active flag.`,
      );
      continue;
    }

    const [
      code = "",
      name = "",
      kindValue = "",
      detail = "",
      priceValue = "",
      tatValue = "",
      activeValue,
    ] = values;
    const normalizedKind = kindValue.toUpperCase();
    if (normalizedKind !== "TEST" && normalizedKind !== "IMAGING") {
      errors.push(`Line ${row.lineNumber}: kind must be TEST or IMAGING.`);
      continue;
    }
    const kind: ServiceInput["kind"] = normalizedKind;

    const priceCents = Number(priceValue);
    if (!Number.isInteger(priceCents) || priceCents < 0) {
      errors.push(
        `Line ${row.lineNumber}: price must be a whole number.`,
      );
      continue;
    }

    const tatMinutes = parseTurnaroundText(tatValue);
    if (!tatMinutes) {
      errors.push(
        `Line ${row.lineNumber}: TAT must be above zero using minutes or values like 1d 2h 30m.`,
      );
      continue;
    }

    const normalizedActive = activeValue?.toLowerCase();
    const isActive = normalizedActive
      ? !["false", "inactive", "archived", "0", "no"].includes(normalizedActive)
      : true;

    const parsedService: ServiceInput = {
      code,
      name,
      kind,
      specimenType: kind === "TEST" ? detail : "",
      modality: kind === "IMAGING" ? detail : "",
      priceCents,
      tatMinutes,
      isActive,
    };

    services.push({
      lineNumber: row.lineNumber,
      service: parsedService,
    });
  }

  return { services, errors };
}

function downloadTextFile(content: string, fileName: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  link.click();
  window.URL.revokeObjectURL(objectUrl);
}

function downloadBlobFile(blob: Blob, fileName: string) {
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  link.click();
  window.URL.revokeObjectURL(objectUrl);
}

function formatDate(value?: string | null) {
  return value ? new Date(value).toLocaleString() : "Not recorded";
}

function formatDateOnly(value?: string | null) {
  return value ? new Date(value).toLocaleDateString() : "";
}

function formatPatientAge(value?: string | null) {
  if (!value) {
    return "";
  }

  const birthDate = new Date(value);
  if (Number.isNaN(birthDate.getTime())) {
    return "";
  }

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDelta = today.getMonth() - birthDate.getMonth();
  if (
    monthDelta < 0 ||
    (monthDelta === 0 && today.getDate() < birthDate.getDate())
  ) {
    age -= 1;
  }

  return age >= 0 ? String(age) : "";
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Logo upload failed"));
    reader.readAsDataURL(file);
  });
}

function sanitizeDownloadName(value: string) {
  return value
    .trim()
    .replace(/[^a-z0-9_-]+/giu, "-")
    .replace(/-{2,}/gu, "-")
    .replace(/^-|-$/gu, "")
    .toLowerCase();
}

function estimateDataUrlBytes(dataUrl: string) {
  const [, encoded = ""] = dataUrl.split(",");
  return Math.floor((encoded.length * 3) / 4);
}

function loadImage(dataUrl: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image could not be loaded"));
    image.src = dataUrl;
  });
}

async function normalizeFacilityLogo(file: File) {
  if (!["image/png", "image/jpeg"].includes(file.type)) {
    throw new Error("Use a PNG or JPEG logo.");
  }
  if (file.size > 4 * 1024 * 1024) {
    throw new Error("Logo must be 4MB or smaller.");
  }

  const sourceUrl = await readFileAsDataUrl(file);
  const image = await loadImage(sourceUrl);
  const canvas = document.createElement("canvas");
  const maxEdge = 512;
  const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas processing is unavailable.");
  }

  context.clearRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  let output = canvas.toDataURL("image/png");
  if (estimateDataUrlBytes(output) > 320 * 1024) {
    output = canvas.toDataURL("image/jpeg", 0.86);
  }

  return {
    dataUrl: output,
    width,
    height,
    bytes: estimateDataUrlBytes(output),
  };
}

function getSyncTone(syncStatus: IntegrationDispatchStatusPayload) {
  if (syncStatus.failed > 0 || syncStatus.conflicts > 0) {
    return { label: "Attention Needed", tone: "warning" as const };
  }

  if (syncStatus.pending > 0) {
    return { label: "Dispatch Pending", tone: "warning" as const };
  }

  if (syncStatus.integrationConfigured) {
    return { label: "Connected", tone: "success" as const };
  }

  return { label: "Server Online", tone: "neutral" as const };
}

function getOrderTone(status: string) {
  if (["VERIFIED", "RELEASED", "APPROVED", "COMPLETED", "STORED"].includes(status)) {
    return "good";
  }
  if (["READY_FOR_REVIEW", "IN_PROGRESS", "IN_REVIEW", "PROCESSING", "COLLECTED", "RECEIVED", "AMENDED"].includes(status)) {
    return "warn";
  }
  if (["REGISTERED", "SCHEDULED", "ARRIVED", "SCANNING", "DRAFT", "PENDING"].includes(status)) {
    return "neutral";
  }
  return "critical";
}

function formatStatusLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatPaymentMethodLabel(value: PaymentInput["method"]) {
  return value === "MOBILE_MONEY_MTN"
    ? "Mobile Money MTN"
    : value === "MOBILE_MONEY_VODAFONE"
      ? "Mobile Money Vodafone"
      : value === "EMPLOYEE_DISCOUNT"
        ? "Employee Discount"
        : formatStatusLabel(value);
}

function getSampleTone(status: SampleRecord["status"]) {
  if (["STORED", "DISPOSED"].includes(status)) {
    return "good";
  }
  if (["COLLECTED", "RECEIVED", "PROCESSING"].includes(status)) {
    return "warn";
  }
  if (status === "PENDING") {
    return "neutral";
  }
  return "critical";
}

function getNextReportStatus(
  status: ReportRecord["status"],
): ReportStatusUpdateInput["status"] | null {
  if (status === "DRAFT") {
    return "IN_REVIEW";
  }
  if (status === "IN_REVIEW") {
    return "APPROVED";
  }
  if (status === "APPROVED" || status === "AMENDED") {
    return "RELEASED";
  }
  return null;
}

function isSonographyServiceLabel(value: string) {
  const normalized = value.toLowerCase();
  return normalized.includes("ultrasound") || normalized.includes("echo");
}

function isUltrasoundTemplate(
  templateKind: ReportInput["templateKind"],
): templateKind is UltrasoundTemplateKind {
  return templateKind !== "LAB_STANDARD";
}

function resolveUltrasoundTemplate(
  serviceLabel: string,
): UltrasoundTemplateKind {
  const normalized = serviceLabel.toLowerCase();
  if (normalized.includes("obstetric") || normalized.includes("pregnan")) {
    return "ULTRASOUND_OBSTETRIC";
  }
  if (normalized.includes("pelvic")) {
    return "ULTRASOUND_PELVIC";
  }
  if (normalized.includes("abdominal")) {
    return "ULTRASOUND_ABDOMINAL";
  }
  if (
    normalized.includes("echo") ||
    normalized.includes("echocardi") ||
    normalized.includes("cardiac")
  ) {
    return "ULTRASOUND_ECHOCARDIOGRAPHY";
  }
  return "ULTRASOUND_STANDARD";
}

function buildPresetMeasurementLines(
  templateKind: UltrasoundTemplateKind,
  assist: UltrasoundReportAssistState,
) {
  const fields = ultrasoundPresetFieldMap[templateKind] ?? [];
  return fields
    .map((field) => {
      const value = assist[field.key];
      return value.trim() ? `${field.label}: ${value.trim()}` : "";
    })
    .filter(Boolean);
}

function orderIncludesSonography(items: string[]) {
  return items.some((item) => isSonographyServiceLabel(item));
}

function getRoleMetricCards(
  role: (typeof userRoles)[number],
  bootstrap: BootstrapPayload,
  adminOverview: AdminOverviewPayload,
  workflow: WorkflowPayload,
) {
  const readyReports = workflow.reports.filter(
    (report) =>
      report.status === "APPROVED" || report.status === "RELEASED",
  ).length;

  if (role === "RECEPTION") {
    return [
      {
        label: "Today's appointments",
        value: bootstrap.metrics.patientsToday,
        note: "Registrations started",
      },
      {
        label: "Open diagnostics",
        value:
          workflow.samples.filter((sample) => sample.status !== "STORED").length +
          workflow.imaging.filter((study) => study.appointmentStatus !== "COMPLETED").length,
        note: "Lab and imaging requests still moving",
      },
      {
        label: "Ready to report",
        value: readyReports,
        note: "Results ready for preview or clinician handoff",
      },
      {
        label: "Recent patients",
        value: bootstrap.recentPatients.length,
        note: "Quick lookup",
      },
    ];
  }

  if (role === "SONOGRAPHER") {
    return [
      {
        label: "Today's scans",
        value: workflow.imaging.length,
        note: "Assigned studies",
      },
      {
        label: "Scanning now",
        value: workflow.imaging.filter(
          (study) => study.appointmentStatus === "SCANNING",
        ).length,
        note: "On the sonography bench",
      },
      {
        label: "Critical alerts",
        value: adminOverview.aiFlags.filter((flag) => flag.severity === "high")
          .length,
        note: "Escalate now",
      },
      {
        label: "Ready to report",
        value: workflow.imaging.filter(
          (study) =>
            study.appointmentStatus === "REPORTED" ||
            study.appointmentStatus === "COMPLETED",
        ).length,
        note: "Interpretation queue",
      },
    ];
  }

  if (role === "FINANCE") {
    return [
      {
        label: "Outstanding",
        value: formatMoney(adminOverview.finance.outstandingCents),
        note: "Collections follow-up",
      },
      {
        label: "Open invoices",
        value: adminOverview.finance.invoicesOpen,
        note: "Need payment",
      },
      {
        label: "Queued notices",
        value: adminOverview.notifications.queued,
        note: "Billing reminders",
      },
      {
        label: "Pending claims",
        value: adminOverview.finance.paymentMix.reduce(
          (sum, item) => sum + item.count,
          0,
        ),
        note: "Billing activity in motion",
      },
    ];
  }

  return [
    {
      label: "Lab queue",
      value: workflow.samples.length,
      note: "Specimens and bench work in motion",
    },
    {
      label: "Imaging queue",
      value: workflow.imaging.length,
      note: "Scheduled studies and room activity",
    },
    {
      label: "Ready to report",
      value: readyReports,
      note: "Lab and scan reports nearing release",
    },
    {
      label: "Open referrals",
      value: adminOverview.finance.referralLeaders.length,
      note: "Clinician follow-up",
    },
  ];
}

function getPortalSnapshotCards(
  role: (typeof userRoles)[number],
  bootstrap: BootstrapPayload,
  adminOverview: AdminOverviewPayload,
  workflow: WorkflowPayload,
  syncStatus: IntegrationDispatchStatusPayload,
): PortalSnapshotCard[] {
  const readyToReportCount = workflow.imaging.filter(
    (study) =>
      study.appointmentStatus === "REPORTED" ||
      study.appointmentStatus === "COMPLETED",
  ).length;

  if (role === "ADMIN") {
    return [
      {
        label: "Audit events",
        value: adminOverview.auditTrail.length,
        note: "Recent system actions under review",
      },
      {
        label: "Dispatch queue",
        value: syncStatus.pending,
        note: "Records waiting for integration delivery",
      },
      {
        label: "QC review",
        value: adminOverview.qc.pendingReview,
        note: "Release-risk items still open",
      },
    ];
  }

  if (role === "MANAGER") {
    return [
      {
        label: "Open requests",
        value: bootstrap.metrics.openOrders,
        note: "Orders still in operational flow",
      },
      {
        label: "Outstanding",
        value: formatMoney(adminOverview.finance.outstandingCents),
        note: "Collections not yet recovered",
      },
      {
        label: "Critical alerts",
        value: adminOverview.aiFlags.filter((flag) => flag.severity === "high")
          .length,
        note: "High-priority cases to watch",
      },
    ];
  }

  if (role === "DOCTOR") {
    return [
      {
        label: "Reading queue",
        value: readyToReportCount,
        note: "Studies prepared for clinical interpretation",
      },
      {
        label: "Reported today",
        value: workflow.reports.length,
        note: "Scan reports available in the session feed",
      },
      {
        label: "Critical findings",
        value: adminOverview.aiFlags.filter((flag) => flag.severity === "high")
          .length,
        note: "Interpret and escalate without delay",
      },
    ];
  }

  if (role === "RECEPTION") {
    return [
      {
        label: "Registrations",
        value: bootstrap.metrics.patientsToday,
        note: "Patients checked in today",
      },
      {
        label: "Open invoices",
        value: adminOverview.finance.invoicesOpen,
        note: "Payments still waiting at the desk",
      },
      {
        label: "Recent patients",
        value: bootstrap.recentPatients.length,
        note: "Quick lookup list ready for recall",
      },
    ];
  }

  if (role === "SONOGRAPHER") {
    return [
      {
        label: "Scheduled",
        value: workflow.imaging.filter(
          (study) => study.appointmentStatus === "SCHEDULED",
        ).length,
        note: "Patients not yet in the scan room",
      },
      {
        label: "Scanning",
        value: workflow.imaging.filter(
          (study) => study.appointmentStatus === "SCANNING",
        ).length,
        note: "Studies currently on the bench",
      },
      {
        label: "Draft handoff",
        value: readyToReportCount,
        note: "Studies ready for doctor review",
      },
    ];
  }

  return [
    {
      label: "Open requests",
      value: bootstrap.metrics.openOrders,
      note: "Current operational load",
    },
    {
      label: "Reported",
      value: workflow.reports.length,
      note: "Reports available in the workspace",
    },
    {
      label: "Sync",
      value: syncStatus.pending,
      note: "Pending integration payloads",
    },
  ];
}

function LeveyJenningsChart({
  points,
}: {
  points: AdminOverviewPayload["qc"]["leveyJennings"];
}) {
  if (points.length === 0) {
    return <div className="chart-empty">No QC trend points yet.</div>;
  }

  const width = 460;
  const height = 180;
  const values = points.flatMap((point) => [
    point.plus3sd,
    point.minus3sd,
    point.value,
  ]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const mapX = (index: number) =>
    (index / Math.max(points.length - 1, 1)) * (width - 48) + 24;
  const mapY = (value: number) =>
    height - 24 - ((value - min) / range) * (height - 48);
  const plot = (
    getter: (
      point: AdminOverviewPayload["qc"]["leveyJennings"][number],
    ) => number,
  ) =>
    points
      .map(
        (point, index) =>
          `${index === 0 ? "M" : "L"}${mapX(index)} ${mapY(getter(point))}`,
      )
      .join(" ");

  return (
    <div className="chart-wrap">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="lj-chart"
        role="img"
        aria-label="Levey-Jennings chart"
      >
        <path
          d={plot((point) => point.plus2sd)}
          className="chart-guide guide-2"
        />
        <path
          d={plot((point) => point.plus1sd)}
          className="chart-guide guide-1"
        />
        <path
          d={plot((point) => point.mean)}
          className="chart-guide guide-mean"
        />
        <path
          d={plot((point) => point.minus1sd)}
          className="chart-guide guide-1"
        />
        <path
          d={plot((point) => point.minus2sd)}
          className="chart-guide guide-2"
        />
        <path d={plot((point) => point.value)} className="chart-trace" />
        {points.map((point, index) => (
          <circle
            key={`${point.label}-${index}`}
            cx={mapX(index)}
            cy={mapY(point.value)}
            r="4"
            className="chart-point"
          />
        ))}
      </svg>
      <div className="chart-labels">
        {points.map((point, index) => (
          <span key={`${point.label}-${index}`}>{point.label}</span>
        ))}
      </div>
    </div>
  );
}

function StudyPerformanceChart({
  points,
}: {
  points: FinanceAnalyticsPayload["studyPerformance"][number]["trend"];
}) {
  if (points.length === 0) {
    return <div className="chart-empty">No study trend points yet.</div>;
  }

  const width = 460;
  const height = 200;
  const max = Math.max(
    1,
    ...points.flatMap((point) => [point.billedCents, point.collectedCents]),
  );
  const mapX = (index: number) =>
    (index / Math.max(points.length - 1, 1)) * (width - 48) + 24;
  const mapY = (value: number) => height - 24 - (value / max) * (height - 48);
  const plot = (
    getter: (
      point: FinanceAnalyticsPayload["studyPerformance"][number]["trend"][number],
    ) => number,
  ) =>
    points
      .map(
        (point, index) =>
          `${index === 0 ? "M" : "L"}${mapX(index)} ${mapY(getter(point))}`,
      )
      .join(" ");
  const guides = [0, 0.25, 0.5, 0.75, 1].map((ratio) => mapY(max * ratio));

  return (
    <div className="chart-wrap study-chart-wrap">
      <div className="study-chart-legend">
        <span>
          <i className="legend-swatch billed" />
          Billed
        </span>
        <span>
          <i className="legend-swatch collected" />
          Collected
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="study-chart"
        role="img"
        aria-label="Study performance trend chart"
      >
        {guides.map((guide, index) => (
          <path
            key={`study-guide-${index}`}
            d={`M 18 ${guide} L ${width - 18} ${guide}`}
            className="study-chart-guide"
          />
        ))}
        <path
          d={plot((point) => point.billedCents)}
          className="study-chart-trace billed"
        />
        <path
          d={plot((point) => point.collectedCents)}
          className="study-chart-trace collected"
        />
        {points.map((point, index) => (
          <g key={`${point.label}-${index}`}>
            <circle
              cx={mapX(index)}
              cy={mapY(point.billedCents)}
              r="4"
              className="study-chart-point billed"
            />
            <circle
              cx={mapX(index)}
              cy={mapY(point.collectedCents)}
              r="4"
              className="study-chart-point collected"
            />
          </g>
        ))}
      </svg>
      <div className="chart-labels">
        {points.map((point, index) => (
          <span key={`${point.label}-${index}`}>{point.label}</span>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState<"light" | "dark">(
    (window.localStorage.getItem("medilab-theme") as "light" | "dark") ??
      "light",
  );
  const [authSession, setAuthSession] = useState<AuthSessionPayload | null>(
    null,
  );
  const [authReady, setAuthReady] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [portalHash, setPortalHash] = useState(() => window.location.hash);
  const [activeNav, setActiveNav] = useState<NavKey>(
    () => parsePortalHash(window.location.hash)?.nav ?? "dashboard",
  );
  const [globalQuery, setGlobalQuery] = useState("");
  const [dashboardDateRange, setDashboardDateRange] = useState<CustomDateRange>(() => {
    const today = buildCurrentDateInputValue();
    return { startDate: today, endDate: today };
  });
  const [loginForm, setLoginForm] = useState({
    username: "",
    pin: "",
  });
  const [loginError, setLoginError] = useState("");
  const [showInitialSetupForm, setShowInitialSetupForm] = useState(false);
  const [setupStatus, setSetupStatus] = useState<SetupStatusPayload | null>(
    null,
  );
  const [setupForm, setSetupForm] = useState<InitialSetupFormState>({
    admin: {
      displayName: "",
      username: "",
      pin: "",
    },
  });
  const [bootstrap, setBootstrap] =
    useState<BootstrapPayload>(fallbackBootstrap);
  const [adminOverview, setAdminOverview] = useState<AdminOverviewPayload>(
    fallbackAdminOverview,
  );
  const [auditLogRange, setAuditLogRange] = useState<CustomDateRange>(() => {
    const today = buildCurrentDateInputValue();
    return { startDate: today, endDate: today };
  });
  const [auditLogEntries, setAuditLogEntries] = useState<
    AdminOverviewPayload["auditTrail"]
  >([]);
  const [auditLogsLoading, setAuditLogsLoading] = useState(false);
  const [auditLogsError, setAuditLogsError] = useState("");
  const [auditLogRefreshKey, setAuditLogRefreshKey] = useState(0);
  const [workflow, setWorkflow] = useState<WorkflowPayload>(emptyWorkflow);
  const [selectedDateWorkflow, setSelectedDateWorkflow] =
    useState<SelectedDateWorkflowPayload>({
      orders: [],
      samples: [],
      imaging: [],
      reports: [],
      payments: [],
    });
  const [financeAnalytics, setFinanceAnalytics] =
    useState<FinanceAnalyticsPayload>(fallbackFinanceAnalytics);
  const [analyticsRange, setAnalyticsRange] = useState<
    FinanceAnalyticsPayload["range"]
  >("CUSTOM");
  const [analyticsCustomDateRange, setAnalyticsCustomDateRange] = useState(() => {
    const today = buildCurrentDateInputValue();
    return { startDate: today, endDate: today };
  });
  const [selectedAnalyticsStudy, setSelectedAnalyticsStudy] = useState("");
  const [analyticsStudyDepartmentFilter, setAnalyticsStudyDepartmentFilter] =
    useState<"ALL" | "LAB" | "IMAGING">("ALL");
  const [billingPayerTypeFilter, setBillingPayerTypeFilter] = useState<
    "ALL" | InvoiceRecord["payerType"]
  >("ALL");
  const [billingClaimStatusFilter, setBillingClaimStatusFilter] = useState<
    "ALL" | InvoiceRecord["claimStatus"]
  >("ALL");
  const [expenseWorkspace, setExpenseWorkspace] =
    useState<ExpenseWorkspacePayload>(() =>
      buildEmptyExpenseWorkspace(fallbackFinanceAnalytics.range),
    );
  const [syncStatus, setSyncStatus] =
    useState<IntegrationDispatchStatusPayload>(emptySyncStatus);
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const backupImportInputRef = useRef<HTMLInputElement | null>(null);
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [users, setUsers] = useState<AdminUserSummaryPayload[]>([]);
  const [attendanceDate, setAttendanceDate] = useState(buildCurrentDateInputValue);
  const [attendanceWorkspace, setAttendanceWorkspace] =
    useState<AttendanceWorkspacePayload>(() =>
      buildEmptyAttendanceWorkspace(buildCurrentDateInputValue()),
    );
  const [attendanceSettingsForm, setAttendanceSettingsForm] =
    useState<AttendanceSettingsInput>({
      offDays: [],
      holidays: [],
    });
  const [services, setServices] = useState<CatalogSeedItem[]>([]);
  const [referralDoctors, setReferralDoctors] = useState<
    ReferralDoctorSummaryPayload[]
  >([]);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [selectedImagingStudyId, setSelectedImagingStudyId] = useState("");
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  const [registrationServiceQuery, setRegistrationServiceQuery] = useState("");
  const [registrationServiceCategory, setRegistrationServiceCategory] =
    useState<"ALL" | "ULTRASOUND" | "ECHO" | "LAB">("ALL");
  const [orderServiceQuery, setOrderServiceQuery] = useState("");
  const [registrationItemIds, setRegistrationItemIds] = useState<string[]>([]);
  const [patientReferralAmount, setPatientReferralAmount] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedReferralDoctorId, setSelectedReferralDoctorId] = useState("");
  const [selectedPatientReferralDoctorId, setSelectedPatientReferralDoctorId] =
    useState("");
  const [selectedSampleId, setSelectedSampleId] = useState("");
  const [scannedSample, setScannedSample] = useState<SampleRecord | null>(null);
  const [selectedBackupId, setSelectedBackupId] = useState("");
  const [statusText, setStatusText] = useState("Ready to connect");
  const [isSubmittingPatient, setIsSubmittingPatient] = useState(false);
  const patientSubmitInFlightRef = useRef(false);
  const [isDeletingPatient, setIsDeletingPatient] = useState(false);
  const patientDeleteInFlightRef = useRef(false);
  const [patientDeleteDialogOpen, setPatientDeleteDialogOpen] = useState(false);
  const [patientDeleteReason, setPatientDeleteReason] = useState("");
  const [patientForm, setPatientForm] = useState<PatientIntakeFormState>({
    firstName: "",
    lastName: "",
    middleName: "",
    traceCode: "",
    phone: "",
    location: "",
    allergies: "",
    medicalHistory: "",
    referralDoctorId: "",
    referralName: "",
    consentAccepted: true,
    gender: "",
    dateOfBirth: "",
  });
  const [intakeOrder, setIntakeOrder] = useState<IntakeOrderState>({
    orderedBy: "Front Desk",
    priority: "ROUTINE",
    payerType: "SELF_PAY",
    payerName: "",
    payerCoveragePercent: 0,
    payerMemberId: "",
    payerAuthorizationCode: "",
    insuranceProvider: "",
    insuranceAuthorized: false,
    scheduledFor: "",
  });
  const [intakePayment, setIntakePayment] = useState<IntakePaymentState>({
    amountCents: "0",
    method: "CASH",
    reference: "",
  });
  const [intakePaymentAmountInput, setIntakePaymentAmountInput] =
    useState("0.00");
  const [orderForm, setOrderForm] = useState<OrderInput>({
    patientId: "",
    itemIds: [],
    orderedBy: "Front Desk",
    priority: "ROUTINE",
    payerType: "SELF_PAY",
    payerName: "",
    payerCoveragePercent: 0,
    payerMemberId: "",
    payerAuthorizationCode: "",
    insuranceProvider: "",
    insuranceAuthorized: false,
    notes: "",
    referringClinic: "",
    scheduledFor: "",
    sonographerName: "",
    priorStudyReference: "",
    radiologistName: "",
  });
  const [sonographyDeskForm, setSonographyDeskForm] =
    useState<ImagingStudyUpdateInput>({
      appointmentStatus: "SCHEDULED",
      scheduledAt: "",
      sonographerName: "",
      radiologistName: "",
      priorStudyReference: "",
      criticalFlag: false,
    });
  const [reportForm, setReportForm] = useState<ReportInput>({
    patientId: "",
    orderId: "",
    title: "Scan Report",
    medicalHistory: "",
    summary: "",
    findings: "",
    impression: "",
    signedBy: "System Administrator",
    status: "IN_REVIEW",
    templateKind: "LAB_STANDARD",
    criticalFlag: false,
    imagePaths: [],
  });
  const [sampleForm, setSampleForm] = useState<SampleUpdateInput>({
    status: "PENDING",
    collectedBy: "",
    rejectionReason: "",
    note: "",
  });
  const [ultrasoundReportAssist, setUltrasoundReportAssist] =
    useState<UltrasoundReportAssistState>(defaultUltrasoundReportAssistState);
  const [echoWorksheet, setEchoWorksheet] = useState<EchoWorksheetState>(() =>
    buildDefaultEchoWorksheetState(),
  );
  const [reportImagePathsText, setReportImagePathsText] = useState("");
  const [reportPatientQuery, setReportPatientQuery] = useState("");
  const [reportQueueQuery, setReportQueueQuery] = useState("");
  const [labQueueQuery, setLabQueueQuery] = useState("");
  const [labReportSections, setLabReportSections] = useState<
    LabReportSectionDraft[]
  >([]);
  const [labReportNarrative, setLabReportNarrative] = useState("");
  const [showReportTemplateName, setShowReportTemplateName] = useState(false);
  const [qcForm, setQcForm] = useState({
    module: "Laboratory",
    instrumentName: "Sysmex XN-330",
    analyte: "Hemoglobin",
    controlLevel: "Normal",
    lotNumber: "",
    observedValue: "13.2",
    meanValue: "13.0",
    standardDeviation: "0.2",
    expectedRange: "12.8 - 13.6",
    performedBy: userDisplayByRole.QA,
    notes: "",
    traceCode: "",
  });
  const [inventoryForm, setInventoryForm] = useState({
    itemId: "",
    type: "RECEIPT",
    quantity: "1",
    reason: "",
    traceCode: "",
    actor: userDisplayByRole.LAB_TECH,
    expiryDate: "",
    preferredVendor: "",
    storageLocation: "",
  });
  const [paymentForm, setPaymentForm] = useState<PaymentInput>({
    invoiceId: "",
    amountCents: 0,
    method: "CASH",
    responsibility: "PATIENT",
    reference: "",
    receivedBy: userDisplayByRole.FINANCE,
    traceCode: "",
    notes: "",
  });
  const [facilityForm, setFacilityForm] = useState<FacilitySettingsInput>({
    name: fallbackBootstrap.facility.name,
    phone: fallbackBootstrap.facility.phone,
    email: fallbackBootstrap.facility.email,
    location: fallbackBootstrap.facility.location,
    logoDataUrl: fallbackBootstrap.facility.logoDataUrl,
    footerMessage: fallbackBootstrap.facility.footerMessage,
    printFontSize: fallbackBootstrap.facility.printFontSize,
    showFacilityProfileOnPrint: fallbackBootstrap.facility.showFacilityProfileOnPrint,
  });
  const [latestReceipt, setLatestReceipt] = useState<{
    paymentId: string;
    traceCode: string;
  } | null>(null);
  const [latestInvoiceId, setLatestInvoiceId] = useState("");
  const [reportTemplates, setReportTemplates] = useState<
    ReportTemplatePayload[]
  >([]);
  const [editingReportId, setEditingReportId] = useState("");
  const [ownProfile, setOwnProfile] = useState<OwnProfilePayload | null>(null);
  const [ownProfileForm, setOwnProfileForm] = useState<OwnProfileInput>({
    username: "",
    displayName: "",
  });
  const [selectedReportTemplateId, setSelectedReportTemplateId] = useState("");
  const [reportTemplateName, setReportTemplateName] = useState("");
  const [serviceForm, setServiceForm] = useState<ServiceFormState>({
    code: "",
    name: "",
    kind: "TEST",
    specimenType: "Whole Blood",
    modality: "Ultrasound",
    priceCents: "0",
    tatDays: "0",
    tatHours: "1",
    tatMinutes: "0",
    isActive: true,
  });
  const [serviceEditorOpen, setServiceEditorOpen] = useState(false);
  const [referralDoctorForm, setReferralDoctorForm] =
    useState<ReferralDoctorFormState>({
      fullName: "",
      phone: "",
      email: "",
      referralAmount: "0.00",
      isActive: true,
    });
  const [expenseForm, setExpenseForm] = useState<ExpenseFormState>({
    category: "Operations",
    description: "",
    amount: "",
    incurredAt: new Date().toISOString().slice(0, 10),
    recordedBy: userDisplayByRole.FINANCE,
    notes: "",
  });
  const [expenseEntryType, setExpenseEntryType] = useState<
    "EXPENSE" | "REFUND"
  >("EXPENSE");
  const [refundPatientQuery, setRefundPatientQuery] = useState("");
  const [refundPatientId, setRefundPatientId] = useState("");
  const [patientRecordsQuery, setPatientRecordsQuery] = useState("");
  const [patientRecordsVisibleCount, setPatientRecordsVisibleCount] =
    useState(100);
  const [patientRecordsDateRange, setPatientRecordsDateRange] = useState({
    startDate: buildCurrentDateInputValue(),
    endDate: buildCurrentDateInputValue(),
  });
  const [patientRecordDetailOpen, setPatientRecordDetailOpen] = useState(false);
  const [patientRecordActiveTab, setPatientRecordActiveTab] = useState<
    "tests" | "billing" | "timeline"
  >( "tests");
  const [reportHistoryById, setReportHistoryById] = useState<
    Record<string, ReportHistoryEntry[]>
  >({});
  const [expenseFilters, setExpenseFilters] = useState<ExpenseFiltersState>({
    category: "ALL",
    startDate: buildCurrentDateInputValue(),
    endDate: buildCurrentDateInputValue(),
  });
  const [isEditingPatientRecord, setIsEditingPatientRecord] = useState(false);
  const [patientRecordDraft, setPatientRecordDraft] =
    useState<PatientIntakeFormState>(buildPatientDraft());
  const [bulkServiceText, setBulkServiceText] = useState("");
  const [bulkImportFileName, setBulkImportFileName] = useState("");
  const [bulkImportMode, setBulkImportMode] =
    useState<BulkServiceImportMode>("SKIP_EXISTING");
  const [bulkImportHistory, setBulkImportHistory] = useState<
    BulkImportHistoryEntry[]
  >([]);
  const [notificationForm, setNotificationForm] = useState<NotificationInput>({
    patientId: "",
    traceCode: "",
    recipient: "",
    channel: "WHATSAPP",
    message: "",
    scheduledFor: "",
    createdBy: userDisplayByRole.ADMIN,
  });
  const [userForm, setUserForm] = useState<AdminUserInput>({
    username: "",
    displayName: "",
    role: "RECEPTION",
    pin: "",
  });
  const [pinRecovery, setPinRecovery] = useState({ userId: "", newPin: "" });
  const [selfPinChange, setSelfPinChange] = useState<ChangeOwnPinInput>({
    currentPin: "",
    newPin: "",
  });
  const [passwordVisibility, setPasswordVisibility] = useState({
    login: false,
    userCreate: false,
    recoverPin: false,
    selfCurrentPin: false,
    selfNewPin: false,
  });
  const [directoryUsers, setDirectoryUsers] = useState<
    UserDirectoryEntryPayload[]
  >([]);
  const [bellOpen, setBellOpen] = useState(false);
  const [bellForm, setBellForm] = useState({
    recipientUsername: "",
    message: "",
  });
  const [incomingAlerts, setIncomingAlerts] = useState<InternalAlertPayload[]>(
    [],
  );
  useEffect(() => {
    if (!authSession) {
      setOwnProfile(null);
      setOwnProfileForm({ username: "", displayName: "" });
      return;
    }

    setOwnProfile((current) => ({
      id: authSession.user.id,
      facilityId: authSession.user.facilityId,
      username: authSession.user.username,
      displayName: authSession.user.displayName,
      role: authSession.user.role,
      pinChangedAt: current?.pinChangedAt ?? new Date().toISOString(),
      lastLoginAt: current?.lastLoginAt ?? null,
    }));
    setOwnProfileForm({
      username: authSession.user.username,
      displayName: authSession.user.displayName,
    });
  }, [authSession]);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const heardAlertIdsRef = useRef<Set<string>>(new Set());
  const alertAudioContextRef = useRef<AudioContext | null>(null);
  const reportTemplateFileInputRef = useRef<HTMLInputElement | null>(null);

  const currentRole = authSession?.user.role ?? "ADMIN";
  const actorName = authSession?.user.displayName ?? "Unauthenticated";
  const allowedActions = authSession?.user.allowedActions ?? [];
  const portalProfile = portalProfiles[currentRole];
  const syncTone = getSyncTone(syncStatus);
  const externalNotificationChannels = notificationChannels.filter(
    (channel) => channel !== "INTERNAL",
  );
  const bellRecipientOptions = directoryUsers.filter(
    (user) => user.username !== authSession?.user.username,
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("medilab-theme", theme);
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const compactViewport = window.matchMedia("(max-width: 1080px)");

    const syncSidebarDrawer = () => {
      const drawerOpen = compactViewport.matches && sidebarOpen;
      document.body.classList.toggle("sidebar-drawer-open", drawerOpen);

      if (!compactViewport.matches && sidebarOpen) {
        setSidebarOpen(false);
      }
    };

    syncSidebarDrawer();
    compactViewport.addEventListener("change", syncSidebarDrawer);

    return () => {
      document.body.classList.remove("sidebar-drawer-open");
      compactViewport.removeEventListener("change", syncSidebarDrawer);
    };
  }, [sidebarOpen]);

  useEffect(() => {
    if (!sidebarOpen) {
      return undefined;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [sidebarOpen]);

  useEffect(() => {
    let mounted = true;

    void (async () => {
      try {
        const sessionResponse = await fetch(`${apiBase}/auth/session`, {
          credentials: "include",
        });

        if (sessionResponse.ok) {
          const session =
            (await sessionResponse.json()) as AuthSessionPayload;

          if (!mounted) {
            return;
          }

          setAuthSession(session);
          setSetupStatus(null);
          setActiveNav(resolvePortalNavForRole(session.user.role));
          setReportForm((current) => ({
            ...current,
            signedBy: session.user.displayName,
          }));
          return;
        }

        const statusResponse = await fetch(`${apiBase}/setup/status`, {
          credentials: "include",
        });

        if (!statusResponse.ok) {
          throw new Error("Setup status unavailable");
        }

        const status = (await statusResponse.json()) as SetupStatusPayload;
        if (!mounted) {
          return;
        }

        setSetupStatus(status);
        if (status.requiresSetup) {
          setStatusText(
            "Complete the first administrator setup to open MediLab Nexus.",
          );
        }
      } catch {
        if (!mounted) {
          return;
        }

        setSetupStatus(null);
        setStatusText(
          "Database setup is not ready. Confirm the PostgreSQL connection and run the schema push before registering the first administrator.",
        );
      } finally {
        if (mounted) {
          setAuthReady(true);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  async function requestJson<T>(path: string, init?: RequestInit) {
    const headers = new Headers(init?.headers ?? {});
    if (init?.body !== undefined && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const response = await fetch(`${apiBase}${path}`, {
      ...init,
      headers,
      credentials: "include",
    });
    if (!response.ok) {
      let message = `Request failed: ${response.status}`;
      try {
        const payload = (await response.json()) as { message?: string };
        if (payload.message) {
          message = payload.message;
        }
      } catch {
        // Ignore non-JSON error bodies and fall back to the status code.
      }
      throw new Error(message);
    }
    if (response.status === 204) {
      return undefined as T;
    }
    return (await response.json()) as T;
  }

  function triggerWorkflowRefresh(
    kind: "patient" | "order" | "report" | "system" = "system",
    refreshCurrentTab = true,
  ) {
    if (typeof window === "undefined") {
      return;
    }

    const payload = { kind, at: Date.now() };
    if (refreshCurrentTab) {
      window.dispatchEvent(
        new CustomEvent("medilab-workflow-refresh", { detail: payload }),
      );
    }

    try {
      if ("BroadcastChannel" in window) {
        const channel = new BroadcastChannel("medilab-nexus-sync");
        channel.postMessage(payload);
        channel.close();
      }
    } catch {
      // Ignore cross-tab messaging errors and fall back to local storage.
    }

    try {
      window.localStorage.setItem("medilab-workflow-refresh", JSON.stringify(payload));
    } catch {
      // Ignore storage write failures in restricted environments.
    }
  }

  function togglePasswordVisibility(key: keyof typeof passwordVisibility) {
    setPasswordVisibility((current) => ({
      ...current,
      [key]: !current[key],
    }));
  }

  async function playBellAlertSound() {
    const AudioContextClass =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioContextClass) {
      return;
    }

    if (!alertAudioContextRef.current) {
      alertAudioContextRef.current = new AudioContextClass();
    }

    const context = alertAudioContextRef.current;
    if (context.state === "suspended") {
      await context.resume();
    }

    const now = context.currentTime;
    const scheduleTone = (
      offset: number,
      frequency: number,
      duration: number,
    ) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.18, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now + offset);
      oscillator.stop(now + offset + duration + 0.02);
    };

    scheduleTone(0, 784, 0.18);
    scheduleTone(0.2, 988, 0.22);
  }

  async function primeAlertAudio() {
    const AudioContextClass =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioContextClass) {
      return;
    }

    if (!alertAudioContextRef.current) {
      alertAudioContextRef.current = new AudioContextClass();
    }

    if (alertAudioContextRef.current.state === "suspended") {
      await alertAudioContextRef.current.resume();
    }
  }

  async function acknowledgeAlert(alertId: string) {
    await requestJson<{ id: string; status: string }>(
      `/notifications/${alertId}/acknowledge`,
      {
        method: "POST",
      },
    );
  }

  async function loadOperationalData() {
    if (!authSession) {
      return;
    }

    const baseOverview = {
      ...fallbackAdminOverview,
      actor: {
        displayName: authSession.user.displayName,
        role: authSession.user.role,
        allowedActions: authSession.user.allowedActions,
      },
    } satisfies AdminOverviewPayload;

    const refreshPanelNames = [
      "facility and catalog",
      "patients",
      "workflow",
      "profile",
      "admin overview",
      "finance analytics",
      "backups",
      "users",
      "user directory",
      "services",
      "referral doctors",
      "report templates",
      "integration status",
    ];
    const results = await Promise.allSettled([
        requestJson<BootstrapPayload>("/bootstrap"),
        requestJson<PatientRecord[]>("/patients"),
        requestJson<WorkflowPayload>("/workflow"),
        requestJson<OwnProfilePayload>("/auth/profile"),
        allowedActions.includes("admin:view")
          ? requestJson<AdminOverviewPayload>("/admin/overview")
          : Promise.resolve(baseOverview),
        allowedActions.includes("finance:manage")
          ? requestJson<FinanceAnalyticsPayload>(
              `/analytics/finance?${buildAnalyticsQueryString(
                analyticsRange,
                analyticsCustomDateRange,
              )}`,
            )
          : Promise.resolve(fallbackFinanceAnalytics),
        allowedActions.includes("backup:manage")
          ? requestJson<BackupRecord[]>("/admin/backups")
          : Promise.resolve([]),
        allowedActions.includes("user:manage")
          ? requestJson<AdminUserSummaryPayload[]>("/admin/users")
          : Promise.resolve([]),
        requestJson<UserDirectoryEntryPayload[]>("/users/directory"),
        allowedActions.includes("service:manage")
          ? requestJson<CatalogSeedItem[]>("/admin/services")
          : Promise.resolve(bootstrap.catalog),
        allowedActions.includes("service:manage")
          ? requestJson<ReferralDoctorSummaryPayload[]>(
              "/admin/referral-doctors",
            )
          : requestJson<ReferralDoctorSummaryPayload[]>("/referral-doctors"),
        canWriteReports
          ? requestJson<ReportTemplatePayload[]>("/report-templates")
          : Promise.resolve([]),
        allowedActions.includes("integration:manage")
          ? requestJson<IntegrationDispatchStatusPayload>(
              "/admin/integrations/status",
            )
          : Promise.resolve(emptySyncStatus),
      ]);

    const [
      bootstrapResult,
      patientResult,
      workflowResult,
      ownProfileResult,
      overviewResult,
      financeResult,
      backupResult,
      userResult,
      directoryResult,
      serviceResult,
      referralDoctorResult,
      reportTemplateResult,
      syncResult,
    ] = results;

    const failedRefreshPanels = results.reduce<string[]>(
      (failedPanels, result, index) => {
        if (result.status === "rejected") {
          failedPanels.push(refreshPanelNames[index] ?? "workspace data");
        }
        return failedPanels;
      },
      [],
    );

    const bootstrapPayload =
      bootstrapResult.status === "fulfilled" ? bootstrapResult.value : bootstrap;
    const patientList =
      patientResult.status === "fulfilled" ? patientResult.value : patients;
    const workflowPayload =
      workflowResult.status === "fulfilled" ? workflowResult.value : workflow;
    const ownProfilePayload =
      ownProfileResult.status === "fulfilled"
        ? ownProfileResult.value
        : ownProfile ?? {
            id: authSession.user.id,
            facilityId: authSession.user.facilityId,
            username: authSession.user.username,
            displayName: authSession.user.displayName,
            role: authSession.user.role,
            pinChangedAt: "",
            lastLoginAt: null,
          };
    const overview =
      overviewResult.status === "fulfilled" ? overviewResult.value : baseOverview;
    const financeAnalyticsPayload =
      financeResult.status === "fulfilled"
        ? financeResult.value
        : {
            ...fallbackFinanceAnalytics,
            range: analyticsRange,
            customStartDate:
              analyticsRange === "CUSTOM" && analyticsCustomDateRange.startDate
                ? new Date(analyticsCustomDateRange.startDate).toISOString()
                : null,
            customEndDate:
              analyticsRange === "CUSTOM" && analyticsCustomDateRange.endDate
                ? new Date(analyticsCustomDateRange.endDate).toISOString()
                : null,
            generatedAt: new Date().toISOString(),
          };
    const backupList =
      backupResult.status === "fulfilled" ? backupResult.value : backups;
    const userList = userResult.status === "fulfilled" ? userResult.value : users;
    const directoryList =
      directoryResult.status === "fulfilled" ? directoryResult.value : directoryUsers;
    const serviceList =
      serviceResult.status === "fulfilled" ? serviceResult.value : services;
    const referralDoctorList =
      referralDoctorResult.status === "fulfilled"
        ? referralDoctorResult.value
        : referralDoctors;
    const reportTemplateList =
      reportTemplateResult.status === "fulfilled"
        ? reportTemplateResult.value
        : reportTemplates;
    const syncPayload =
      syncResult.status === "fulfilled" ? syncResult.value : syncStatus;

    startTransition(() => {
      setBootstrap(bootstrapPayload);
      setPatients(patientList);
      setWorkflow(workflowPayload);
      setOwnProfile(ownProfilePayload);
      setOwnProfileForm({
        username: ownProfilePayload.username,
        displayName: ownProfilePayload.displayName,
      });
      setAdminOverview(overview);
      setFinanceAnalytics(financeAnalyticsPayload);
      setBackups(backupList);
      setUsers(userList);
      setDirectoryUsers(directoryList);
      setServices(serviceList);
      setReferralDoctors(referralDoctorList);
      setReportTemplates(reportTemplateList);
      setSyncStatus(syncPayload);
    });

    if (!selectedBackupId && backupList[0]) {
      setSelectedBackupId(backupList[0].id);
    }

    if (failedRefreshPanels.length > 0) {
      setStatusText(
        `Could not refresh ${failedRefreshPanels.join(", ")} for ${authSession.user.displayName}. Previously loaded data is still shown.`,
      );
      return;
    }

    setStatusText(`Connected as ${authSession.user.displayName}`);
  }

  async function loadExpenseWorkspace() {
    if (!authSession || !allowedActions.includes("finance:manage")) {
      setExpenseWorkspace(buildEmptyExpenseWorkspace(analyticsRange));
      return;
    }

    try {
      const params = new URLSearchParams({ range: analyticsRange });
      if (expenseFilters.category !== "ALL") {
        params.set("category", expenseFilters.category);
      }
      if (expenseFilters.startDate) {
        params.set("startDate", expenseFilters.startDate);
      }
      if (expenseFilters.endDate) {
        params.set("endDate", expenseFilters.endDate);
      }

      const payload = await requestJson<ExpenseWorkspacePayload>(
        `/finance/expenses?${params.toString()}`,
      );
      startTransition(() => {
        setExpenseWorkspace(payload);
      });
    } catch {
      setExpenseWorkspace(buildEmptyExpenseWorkspace(analyticsRange));
    }
  }

  async function loadSelectedDateWorkflow() {
    if (!authSession) {
      setSelectedDateWorkflow({
        orders: [],
        samples: [],
        imaging: [],
        reports: [],
        payments: [],
      });
      return;
    }

    const { startDate, endDate: selectedEndDate } = dashboardDateRange;
    const endDate = selectedEndDate || startDate;
    const params = new URLSearchParams({ startDate, endDate });
    try {
      const payload = await requestJson<SelectedDateWorkflowPayload>(
        `/workflow/by-date?${params.toString()}`,
      );
      setSelectedDateWorkflow(payload);
    } catch {
      setSelectedDateWorkflow({
        orders: [],
        samples: [],
        imaging: [],
        reports: [],
        payments: [],
      });
    }
  }

  async function loadAttendanceWorkspace() {
    if (!authSession || !allowedActions.includes("admin:view")) {
      setAttendanceWorkspace(buildEmptyAttendanceWorkspace(attendanceDate));
      setAttendanceSettingsForm({ offDays: [], holidays: [] });
      return;
    }

    try {
      const payload = await requestJson<AttendanceWorkspacePayload>(
        `/admin/attendance?date=${encodeURIComponent(attendanceDate)}`,
      );
      setAttendanceWorkspace(payload);
      setAttendanceSettingsForm(payload.settings);
    } catch {
      setAttendanceWorkspace(buildEmptyAttendanceWorkspace(attendanceDate));
    }
  }

  useEffect(() => {
    const handleWorkflowRefresh = () => {
      void loadOperationalData();
      void loadSelectedDateWorkflow();
      setAuditLogRefreshKey((current) => current + 1);
    };
    const handleStorageWorkflowRefresh = (event: StorageEvent) => {
      if (event.key === "medilab-workflow-refresh") {
        void loadOperationalData();
        void loadSelectedDateWorkflow();
        setAuditLogRefreshKey((current) => current + 1);
      }
    };

    window.addEventListener("medilab-workflow-refresh", handleWorkflowRefresh);
    window.addEventListener("storage", handleStorageWorkflowRefresh);
    const workflowRefreshInterval = window.setInterval(() => {
      void loadSelectedDateWorkflow();
    }, 10000);

    return () => {
      window.clearInterval(workflowRefreshInterval);
      window.removeEventListener("medilab-workflow-refresh", handleWorkflowRefresh);
      window.removeEventListener("storage", handleStorageWorkflowRefresh);
    };
  }, [
    authSession?.user.id,
    dashboardDateRange.startDate,
    dashboardDateRange.endDate,
  ]);

  useEffect(() => {
    void loadOperationalData();
  }, [
    authSession?.user.id,
    analyticsRange,
    analyticsCustomDateRange.startDate,
    analyticsCustomDateRange.endDate,
  ]);

  useEffect(() => {
    if (
      !authSession ||
      !authSession.user.allowedActions.includes("admin:view")
    ) {
      setAuditLogEntries([]);
      setAuditLogsLoading(false);
      setAuditLogsError("");
      return;
    }

    let active = true;
    const query = new URLSearchParams({
      startDate: auditLogRange.startDate,
      endDate: auditLogRange.endDate,
    });
    setAuditLogEntries([]);
    setAuditLogsLoading(true);
    setAuditLogsError("");

    void requestJson<AdminOverviewPayload["auditTrail"]>(
      `/admin/audit-logs?${query.toString()}`,
    )
      .then((entries) => {
        if (active) {
          setAuditLogEntries(entries);
        }
      })
      .catch((error) => {
        if (active) {
          setAuditLogsError(
            error instanceof Error
              ? error.message
              : "Audit logs could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setAuditLogsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [
    authSession?.user.id,
    auditLogRange.startDate,
    auditLogRange.endDate,
    auditLogRefreshKey,
  ]);

  useEffect(() => {
    void loadSelectedDateWorkflow();
  }, [
    authSession?.user.id,
    dashboardDateRange.startDate,
    dashboardDateRange.endDate,
  ]);

  useEffect(() => {
    void loadExpenseWorkspace();
  }, [
    authSession?.user.id,
    analyticsRange,
    expenseFilters.category,
    expenseFilters.startDate,
    expenseFilters.endDate,
  ]);

  useEffect(() => {
    void loadAttendanceWorkspace();
  }, [authSession?.user.id, attendanceDate]);

  useEffect(() => {
    if (!setupStatus?.requiresSetup) {
      setShowInitialSetupForm(false);
    }
  }, [setupStatus]);

  useEffect(() => {
    const primeAudio = () => {
      void primeAlertAudio().catch(() => undefined);
      window.removeEventListener("pointerdown", primeAudio);
      window.removeEventListener("keydown", primeAudio);
    };

    window.addEventListener("pointerdown", primeAudio, { once: true });
    window.addEventListener("keydown", primeAudio, { once: true });

    return () => {
      window.removeEventListener("pointerdown", primeAudio);
      window.removeEventListener("keydown", primeAudio);
    };
  }, []);

  useEffect(() => {
    if (!authSession) {
      setIncomingAlerts([]);
      setBellOpen(false);
      return;
    }

    let active = true;

    const pollInbox = async () => {
      try {
        const alerts = await requestJson<InternalAlertPayload[]>(
          "/notifications/inbox",
        );
        if (!active) {
          return;
        }

        const freshAlerts = alerts.filter(
          (alert) => !heardAlertIdsRef.current.has(alert.id),
        );

        if (freshAlerts.length === 0) {
          return;
        }

        freshAlerts.forEach((alert) => {
          heardAlertIdsRef.current.add(alert.id);
        });

        setIncomingAlerts((current) => {
          const knownIds = new Set(current.map((alert) => alert.id));
          return [
            ...freshAlerts.filter((alert) => !knownIds.has(alert.id)),
            ...current,
          ];
        });
        const newestAlert = freshAlerts[0];
        if (!newestAlert) {
          return;
        }
        setStatusText(`${newestAlert.createdBy} needs your attention.`);
        await playBellAlertSound();
        await Promise.all(
          freshAlerts.map((alert) => acknowledgeAlert(alert.id)),
        );
      } catch {
        // Ignore transient polling failures.
      }
    };

    void pollInbox();
    const intervalId = window.setInterval(() => {
      void pollInbox();
    }, 10000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [authSession?.user.username]);

  useEffect(() => {
    if (!authSession) {
      return;
    }
    setReportForm((current) => ({
      ...current,
      signedBy: authSession.user.displayName,
    }));
    setExpenseForm((current) => ({
      ...current,
      recordedBy: authSession.user.displayName,
    }));
    setNotificationForm((current) => ({
      ...current,
      createdBy: authSession.user.displayName,
    }));
    setBellForm((current) => ({
      recipientUsername: current.recipientUsername,
      message:
        current.message || `You are needed by ${authSession.user.displayName}.`,
    }));
  }, [authSession?.user.displayName]);

  useEffect(() => {
    setFacilityForm({
      name: bootstrap.facility.name,
      phone: bootstrap.facility.phone,
      email: bootstrap.facility.email,
      location: bootstrap.facility.location,
      logoDataUrl: bootstrap.facility.logoDataUrl,
      footerMessage: bootstrap.facility.footerMessage,
      printFontSize: bootstrap.facility.printFontSize,
      showFacilityProfileOnPrint: bootstrap.facility.showFacilityProfileOnPrint,
    });
  }, [bootstrap.facility]);

  useEffect(() => {
    const selectedService = services.find(
      (service) => service.id === selectedServiceId,
    );
    if (!selectedService) {
      return;
    }

    setServiceForm({
      code: selectedService.code,
      name: selectedService.name,
      kind: selectedService.kind,
      specimenType: selectedService.specimenType ?? "",
      modality: selectedService.modality ?? "",
      priceCents: String(selectedService.priceCents),
      ...splitTurnaroundMinutes(selectedService.tatMinutes),
      isActive: selectedService.isActive ?? true,
    });
  }, [selectedServiceId, services]);

  useEffect(() => {
    const selectedDoctor = referralDoctors.find(
      (doctor) => doctor.id === selectedReferralDoctorId,
    );
    if (!selectedDoctor) {
      return;
    }

    setReferralDoctorForm({
      fullName: selectedDoctor.fullName,
      phone: selectedDoctor.phone ?? "",
      email: selectedDoctor.email ?? "",
      referralAmount: formatMoneyInput(selectedDoctor.referralAmountCents),
      isActive: selectedDoctor.isActive,
    });
  }, [selectedReferralDoctorId, referralDoctors]);

  useEffect(() => {
    const currentPatient =
      patients.find((patient) => patient.id === selectedPatientId) ??
      patients.find((patient) => patient.id === reportForm.patientId) ??
      null;
    setSelectedPatientReferralDoctorId(currentPatient?.referralDoctorId ?? "");
    setPatientRecordDraft(buildPatientDraft(currentPatient));
    setIsEditingPatientRecord(false);
  }, [patients, reportForm.patientId, selectedPatientId]);

  useEffect(() => {
    const selectedOrder = workflow.orders.find(
      (order) => order.id === reportForm.orderId,
    );
    if (!selectedOrder) {
      return;
    }

    const sonographyItem = selectedOrder.items.find((item) =>
      isSonographyServiceLabel(item),
    );

    setReportForm((current) => ({
      ...current,
      patientId: selectedOrder.patientId,
      title:
        current.title === "Scan Report"
          ? `${selectedOrder.items[0] ?? "Scan"} Report`
          : current.title,
      templateKind: sonographyItem
        ? resolveUltrasoundTemplate(sonographyItem)
        : current.templateKind,
    }));
  }, [reportForm.orderId, workflow.orders]);

  const catalogOptions = useMemo(
    () =>
      bootstrap.catalog.length
        ? bootstrap.catalog
        : services.filter((service) => service.isActive !== false),
    [bootstrap.catalog, services],
  );
  const selectedPatient = useMemo(
    () =>
      patients.find((patient) => patient.id === selectedPatientId) ??
      patients.find((patient) => patient.id === reportForm.patientId) ??
      null,
    [patients, reportForm.patientId, selectedPatientId],
  );
  const availableReferralDoctors = useMemo(
    () => referralDoctors.filter((doctor) => doctor.isActive !== false),
    [referralDoctors],
  );
  const selectedPatientTimeline = useMemo(() => {
    if (!selectedPatient) {
      return [] as PatientTimelineEntry[];
    }

    const events: PatientTimelineEntry[] = [
      {
        id: `patient-${selectedPatient.id}`,
        occurredAt: selectedPatient.createdAt,
        label: "Patient registered",
        detail: `${selectedPatient.traceCode} profile opened for operational tracking.`,
        meta: selectedPatient.referralDoctorName
          ? `Referral linked to ${selectedPatient.referralDoctorName}`
          : "No referral doctor linked at registration",
        tone: "good",
      },
    ];

    for (const order of workflow.orders.filter(
      (entry) => entry.patientId === selectedPatient.id,
    )) {
      events.push({
        id: `order-${order.id}`,
        occurredAt: order.createdAt,
        label: `Order ${order.accessionNumber}`,
        detail: `${order.items.length} service(s) requested for ${order.patientTraceCode}.`,
        meta: `${order.status} · ${order.items.join(", ") || "No items listed"}`,
        tone:
          order.status === "COMPLETED"
            ? "good"
            : order.status === "CANCELLED"
              ? "critical"
              : "neutral",
      });
    }

    for (const invoice of workflow.invoices.filter(
      (entry) => entry.patientId === selectedPatient.id,
    )) {
      events.push({
        id: `invoice-${invoice.id}`,
        occurredAt: invoice.createdAt,
        label: `Invoice ${invoice.accessionNumber}`,
        detail: `${formatMoney(invoice.amountPaidCents)} paid against ${formatMoney(invoice.totalDueCents)} due.`,
        meta:
          invoice.balanceCents > 0
            ? `${invoice.status} · Balance ${formatMoney(invoice.balanceCents)}`
            : `${invoice.status} · Settled${invoice.paymentsCount > 0 ? ` in ${invoice.paymentsCount} payment(s)` : ""}`,
        tone:
          invoice.balanceCents > 0
            ? invoice.status === "OVERDUE"
              ? "critical"
              : "warn"
            : "good",
      });
    }

    for (const report of workflow.reports.filter(
      (entry) => entry.patientId === selectedPatient.id,
    )) {
      events.push({
        id: `report-${report.id}`,
        occurredAt: report.signedAt ?? report.createdAt,
        label: report.signedAt ? "Report signed" : "Report drafted",
        detail: report.title,
        meta: report.signedAt
          ? `${report.status} · Signed by ${report.signedBy ?? "Unknown"}`
          : `${report.status} · Awaiting scan sign-off`,
        tone: report.criticalFlag
          ? "critical"
          : report.signedAt
            ? "good"
            : "neutral",
      });
    }

    return events.sort(
      (left, right) =>
        new Date(right.occurredAt).getTime() -
        new Date(left.occurredAt).getTime(),
    );
  }, [selectedPatient, workflow.invoices, workflow.orders, workflow.reports]);
  const selectedPatientHistorySummary = useMemo(() => {
    if (!selectedPatient) {
      return null;
    }

    const orderCount = workflow.orders.filter(
      (entry) => entry.patientId === selectedPatient.id,
    ).length;
    const reportCount = workflow.reports.filter(
      (entry) => entry.patientId === selectedPatient.id,
    ).length;
    const outstandingBalanceCents = workflow.invoices
      .filter((entry) => entry.patientId === selectedPatient.id)
      .reduce((sum, entry) => sum + entry.balanceCents, 0);

    return {
      orderCount,
      reportCount,
      outstandingBalanceCents,
      lastActivityAt:
        selectedPatientTimeline[0]?.occurredAt ?? selectedPatient.createdAt,
    };
  }, [
    selectedPatient,
    selectedPatientTimeline,
    workflow.invoices,
    workflow.orders,
    workflow.reports,
  ]);
  const patientTestsById = useMemo(() => {
    const testsByPatient = new Map<string, string[]>();

    workflow.orders.forEach((order) => {
      const existing = testsByPatient.get(order.patientId) ?? [];
      const merged = [...existing];

      order.items.forEach((item) => {
        if (!merged.includes(item)) {
          merged.push(item);
        }
      });

      testsByPatient.set(order.patientId, merged);
    });

    return testsByPatient;
  }, [workflow.orders]);
  const selectedPatientPayments = useMemo(() => {
    if (!selectedPatient) {
      return [] as WorkflowPayload["payments"];
    }

    return workflow.payments.filter(
      (payment) => payment.patientId === selectedPatient.id,
    );
  }, [selectedPatient, workflow.payments]);
  const selectedPatientReports = useMemo(
    () =>
      selectedPatient
        ? workflow.reports
            .filter((report) => report.patientId === selectedPatient.id)
            .sort(
              (left, right) =>
                new Date(right.signedAt ?? right.createdAt).getTime() -
                new Date(left.signedAt ?? left.createdAt).getTime(),
            )
        : ([] as WorkflowPayload["reports"]),
    [selectedPatient, workflow.reports],
  );
  const selectedPatientOrders = useMemo(
    () =>
      selectedPatient
        ? workflow.orders.filter((order) => order.patientId === selectedPatient.id)
        : [],
    [selectedPatient, workflow.orders],
  );
  const selectedPatientInvoices = useMemo(
    () =>
      selectedPatient
        ? workflow.invoices.filter((invoice) => invoice.patientId === selectedPatient.id)
        : [],
    [selectedPatient, workflow.invoices],
  );
  useEffect(() => {
    if (!selectedPatient || !patientRecordDetailOpen) {
      return;
    }

    let current = true;
    void Promise.all(
      selectedPatientReports.map(async (report) => {
        try {
          const history = await requestJson<ReportHistoryEntry[]>(
            `/reports/${report.id}/history`,
          );
          return [report.id, history] as const;
        } catch {
          return [report.id, []] as const;
        }
      }),
    ).then((entries) => {
      if (current) {
        setReportHistoryById(Object.fromEntries(entries));
      }
    });

    return () => {
      current = false;
    };
  }, [patientRecordDetailOpen, selectedPatient, selectedPatientReports]);
  const filteredPatientRecords = useMemo(() => {
    const query = patientRecordsQuery.trim();
    const startDate =
      patientRecordsDateRange.startDate || buildCurrentDateInputValue();
    const endDate = patientRecordsDateRange.endDate || startDate;
    const dayStart = new Date(`${startDate}T00:00:00`);
    const dayEnd = new Date(`${endDate}T23:59:59.999`);

    const dateFilteredPatients = patients.filter((patient) => {
      const createdAt = new Date(patient.createdAt);
      return createdAt >= dayStart && createdAt <= dayEnd;
    });

    if (!query) {
      return dateFilteredPatients;
    }

    return dateFilteredPatients.filter((patient) => {
      const tests = patientTestsById.get(patient.id) ?? [];
      return (
        patientMatchesSearch(patient, query) ||
        tests.some((value) => normalizePatientSearchValue(value).includes(normalizePatientSearchValue(query)))
      );
    });
  }, [patientRecordsDateRange, patientRecordsQuery, patientTestsById, patients]);
  const visiblePatientRecords = filteredPatientRecords.slice(
    0,
    patientRecordsVisibleCount,
  );
  const refundPatientMatches = useMemo(() => {
    const query = refundPatientQuery.trim().toLowerCase();
    const sortedPatients = [...patients].sort((left, right) =>
      `${left.firstName} ${left.lastName}`.localeCompare(
        `${right.firstName} ${right.lastName}`,
      ),
    );

    if (!query) {
      return sortedPatients;
    }

    return sortedPatients.filter((patient) =>
      [
        patient.traceCode,
        patient.firstName,
        patient.lastName,
        patient.phone,
      ].some((value) => value.toLowerCase().includes(query)),
    );
  }, [patients, refundPatientQuery]);
  const selectedRefundPatient = useMemo(
    () => patients.find((patient) => patient.id === refundPatientId) ?? null,
    [patients, refundPatientId],
  );
  const sonographyIntakeCatalog = useMemo(() => {
    const scoreCatalogItem = (item: CatalogSeedItem) => {
      const modality = item.modality?.toLowerCase() ?? "";
      if (
        item.kind === "IMAGING" &&
        (modality.includes("ultrasound") || modality.includes("echo"))
      ) {
        return 3;
      }
      if (item.kind === "IMAGING") {
        return 2;
      }
      return 1;
    };

    return [...catalogOptions].sort((left, right) => {
      const scoreDifference = scoreCatalogItem(right) - scoreCatalogItem(left);
      if (scoreDifference !== 0) {
        return scoreDifference;
      }

      return left.name.localeCompare(right.name);
    });
  }, [catalogOptions]);
  const servicesCatalog = useMemo(
    () => (services.length ? services : bootstrap.catalog),
    [bootstrap.catalog, services],
  );
  const sonographyStudies = useMemo(
    () =>
      [...workflow.imaging]
        .filter(
          (study) =>
            isSonographyServiceLabel(study.serviceName) ||
            isSonographyServiceLabel(study.modality),
        )
        .sort((left, right) => {
          const leftTime = new Date(
            left.scheduledAt ?? left.createdAt,
          ).getTime();
          const rightTime = new Date(
            right.scheduledAt ?? right.createdAt,
          ).getTime();
          return leftTime - rightTime;
        }),
    [workflow.imaging],
  );
  const waitingResultOrders = useMemo(
    () =>
      selectedDateWorkflow.orders
        .filter((order) => order.status !== "CANCELLED")
        .map((order) => ({
          order,
          report: selectedDateWorkflow.reports.find(
            (report) => report.orderId === order.id,
          ) ?? null,
        }))
        .filter(({ report }) => !report?.printedAt)
        .sort(
          (left, right) =>
            new Date(right.order.createdAt).getTime() -
            new Date(left.order.createdAt).getTime(),
        ),
    [selectedDateWorkflow.orders, selectedDateWorkflow.reports],
  );
  const specimenBoard = useMemo(
    () => [
      {
        label: "Pending",
        statuses: ["PENDING", "REJECTED"] as SampleRecord["status"][],
      },
      {
        label: "Collected",
        statuses: ["COLLECTED", "RECEIVED"] as SampleRecord["status"][],
      },
      {
        label: "In Lab",
        statuses: ["PROCESSING", "STORED", "DISPOSED"] as SampleRecord["status"][],
      },
    ],
    [],
  );
  const [sampleSearchQuery, setSampleSearchQuery] = useState("");
  const [sampleScanValue, setSampleScanValue] = useState("");
  const [sampleCameraOpen, setSampleCameraOpen] = useState(false);
  const [selectedSampleStatus, setSelectedSampleStatus] = useState<
    "ALL" | SampleRecord["status"]
  >("ALL");
  const filteredSamples = useMemo(() => {
    const query = sampleSearchQuery.trim().toLowerCase();

    return workflow.samples.filter((sample) => {
      if (
        selectedSampleStatus !== "ALL" &&
        sample.status !== selectedSampleStatus
      ) {
        return false;
      }

      if (!query) {
        return true;
      }

      return [
        sample.patientTraceCode,
        sample.specimenType,
        sample.traceLabel,
        sample.collectedBy ?? "",
      ].some((value) => value.toLowerCase().includes(query));
    });
  }, [sampleSearchQuery, selectedSampleStatus, workflow.samples]);
  const pendingSampleCount = useMemo(
    () =>
      filteredSamples.filter((sample) =>
        ["PENDING", "REJECTED"].includes(sample.status),
      ).length,
    [filteredSamples],
  );
  const activeBenchSampleCount = useMemo(
    () =>
      filteredSamples.filter((sample) =>
        ["COLLECTED", "RECEIVED", "PROCESSING"].includes(sample.status),
      ).length,
    [filteredSamples],
  );
  const selectedSample = useMemo(
    () =>
      (scannedSample?.id === selectedSampleId ? scannedSample : null) ??
      workflow.samples.find((sample) => sample.id === selectedSampleId) ??
      workflow.samples[0] ??
      null,
    [scannedSample, selectedSampleId, workflow.samples],
  );
  useEffect(() => {
    if (!selectedSampleId && workflow.samples[0]) {
      setSelectedSampleId(workflow.samples[0].id);
    }
  }, [selectedSampleId, workflow.samples]);
  useEffect(() => {
    if (!selectedSample) {
      return;
    }

    setSampleForm({
      status: selectedSample.status,
      collectedBy: selectedSample.collectedBy ?? "",
      rejectionReason: selectedSample.rejectionReason ?? "",
      note: "",
    });
  }, [selectedSample]);
  const filteredRegistrationServices = useMemo(() => {
    const query = registrationServiceQuery.trim().toLowerCase();
    return sonographyIntakeCatalog.filter((item) => {
      const searchableValues = [
        item.name,
        item.code,
        item.modality ?? "",
        item.department,
      ];
      const matchesQuery =
        !query ||
        searchableValues.some((value) => value.toLowerCase().includes(query));
      const serviceDescription =
        `${item.name} ${item.modality ?? ""}`.toLowerCase();
      const isEcho = /echo|echocardiograph|cardiac/u.test(serviceDescription);
      const matchesCategory =
        registrationServiceCategory === "ALL" ||
        (registrationServiceCategory === "LAB" &&
          (item.kind === "TEST" || item.department === "LAB")) ||
        (registrationServiceCategory === "ECHO" && isEcho) ||
        (registrationServiceCategory === "ULTRASOUND" &&
          item.kind === "IMAGING" &&
          !isEcho &&
          /ultrasound|sonograph|doppler|usg/u.test(serviceDescription));

      return matchesQuery && matchesCategory;
    });
  }, [
    registrationServiceCategory,
    registrationServiceQuery,
    sonographyIntakeCatalog,
  ]);
  const filteredOrderServices = useMemo(() => {
    const query = orderServiceQuery.trim().toLowerCase();
    if (!query) {
      return sonographyIntakeCatalog;
    }

    return sonographyIntakeCatalog.filter((item) =>
      [item.name, item.code, item.modality ?? "", item.department].some(
        (value) => value.toLowerCase().includes(query),
      ),
    );
  }, [orderServiceQuery, sonographyIntakeCatalog]);
  const selectedImagingStudy = useMemo(
    () =>
      sonographyStudies.find((study) => study.id === selectedImagingStudyId) ??
      sonographyStudies.find(
        (study) => study.patientId === selectedPatientId,
      ) ??
      sonographyStudies[0] ??
      null,
    [selectedImagingStudyId, selectedPatientId, sonographyStudies],
  );
  useEffect(() => {
    if (!selectedImagingStudyId && sonographyStudies[0]) {
      setSelectedImagingStudyId(sonographyStudies[0].id);
    }
  }, [selectedImagingStudyId, sonographyStudies]);
  useEffect(() => {
    if (!selectedImagingStudy) {
      return;
    }

    setSonographyDeskForm({
      appointmentStatus: selectedImagingStudy.appointmentStatus,
      scheduledAt: selectedImagingStudy.scheduledAt
        ? selectedImagingStudy.scheduledAt.slice(0, 16)
        : "",
      sonographerName: selectedImagingStudy.sonographerName ?? "",
      radiologistName: selectedImagingStudy.radiologistName ?? "",
      priorStudyReference: selectedImagingStudy.priorStudyReference ?? "",
      criticalFlag: selectedImagingStudy.criticalFlag,
    });
    setNotificationForm((current) => ({
      ...current,
      patientId: selectedImagingStudy.patientId,
      traceCode: selectedImagingStudy.patientTraceCode,
      recipient:
        current.patientId === selectedImagingStudy.patientId &&
        current.recipient
          ? current.recipient
          : (selectedPatient?.phone ?? current.recipient),
    }));
  }, [selectedImagingStudy, selectedPatient?.phone]);
  const searchMatches = useMemo(() => {
    const query = globalQuery.trim();
    if (!query) {
      return patients.slice(0, 6);
    }

    return patients
      .filter((patient) => patientMatchesSearch(patient, query))
      .slice(0, 8);
  }, [globalQuery, patients]);
  const showPatientIntakeTools =
    currentRole !== "DOCTOR" && currentRole !== "SONOGRAPHER";
  const canEditPatientRecords = allowedActions.includes("patient:write");
  const canDeletePatients = allowedActions.includes("patient:delete");
  const canDeleteAllPatients = allowedActions.includes("patient:delete_all");
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [selectedOrderStatus, setSelectedOrderStatus] = useState<
    "ALL" | string
  >("ALL");
  const orderMatches = useMemo(() => {
    const query = globalQuery.trim().toLowerCase();
    if (!query) {
      return workflow.orders.slice(0, 6);
    }

    return workflow.orders
      .filter((order) =>
        [
          order.patientTraceCode,
          order.patientName,
          order.accessionNumber,
          order.items.join(" "),
        ].some((value) => value.toLowerCase().includes(query)),
      )
      .slice(0, 8);
  }, [globalQuery, workflow.orders]);
  const orderStatusOptions = useMemo(
    () =>
      Array.from(new Set(workflow.orders.map((order) => order.status).filter(Boolean))),
    [workflow.orders],
  );
  const filteredOrders = useMemo(() => {
    const query = orderSearchQuery.trim().toLowerCase();

    return workflow.orders.filter((order) => {
      if (selectedOrderStatus !== "ALL" && order.status !== selectedOrderStatus) {
        return false;
      }

      if (!query) {
        return true;
      }

      return [
        order.patientTraceCode,
        order.patientName,
        order.accessionNumber,
        order.items.join(" "),
      ].some((value) => value.toLowerCase().includes(query));
    });
  }, [orderSearchQuery, selectedOrderStatus, workflow.orders]);
  const openOrderCount = useMemo(
    () =>
      filteredOrders.filter(
        (order) => !["COMPLETED", "RELEASED", "CANCELLED"].includes(order.status),
      ).length,
    [filteredOrders],
  );
  const completedOrderCount = useMemo(
    () =>
      filteredOrders.filter((order) =>
        ["COMPLETED", "RELEASED"].includes(order.status),
      ).length,
    [filteredOrders],
  );
  const recentCritical = useMemo(
    () =>
      selectedDateWorkflow.imaging
        .filter((study) => study.criticalFlag)
        .map((study) => ({
          title: `${study.patientTraceCode} · ${study.serviceName}`,
        })),
    [selectedDateWorkflow.imaging],
  );
  const totalCents = useMemo(
    () =>
      catalogOptions
        .filter((item) =>
          selectedItemIds.includes(getCatalogSelectionValue(item)),
        )
        .reduce((sum, item) => sum + item.priceCents, 0),
    [catalogOptions, selectedItemIds],
  );
  const registrationTotalCents = useMemo(
    () =>
      catalogOptions
        .filter((item) =>
          registrationItemIds.includes(getCatalogSelectionValue(item)),
        )
        .reduce((sum, item) => sum + item.priceCents, 0),
    [catalogOptions, registrationItemIds],
  );
  const selectedRegistrationServices = useMemo(
    () =>
      catalogOptions.filter((item) =>
        registrationItemIds.includes(getCatalogSelectionValue(item)),
      ),
    [catalogOptions, registrationItemIds],
  );
  const registrationDueCents = useMemo(
    () =>
      registrationTotalCents -
      Math.round(
        registrationTotalCents *
          ((intakeOrder.payerType === "SELF_PAY"
            ? 0
            : intakeOrder.payerCoveragePercent) /
            100),
      ),
    [
      intakeOrder.payerCoveragePercent,
      intakeOrder.payerType,
      registrationTotalCents,
    ],
  );
  useEffect(() => {
    setSelectedItemIds((current) => {
      const normalized = normalizeCatalogSelectionValues(current, catalogOptions);
      return normalized.length === current.length &&
        normalized.every((value, index) => value === current[index])
        ? current
        : normalized;
    });
    setRegistrationItemIds((current) => {
      const normalized = normalizeCatalogSelectionValues(current, catalogOptions);
      return normalized.length === current.length &&
        normalized.every((value, index) => value === current[index])
        ? current
        : normalized;
    });
  }, [catalogOptions]);
  const expenseFilterCategories = useMemo(
    () => ["ALL", ...expenseWorkspace.availableCategories],
    [expenseWorkspace.availableCategories],
  );
  const reportableOrders = useMemo(
    () =>
      workflow.orders.filter(
        (order) =>
          !workflow.reports.some((report) => report.orderId === order.id),
      ),
    [workflow.orders, workflow.reports],
  );
  const labReportOrderIds = useMemo(
    () => new Set(workflow.samples.map((sample) => sample.orderId)),
    [workflow.samples],
  );
  const scanReportOrderIds = useMemo(
    () =>
      new Set(
        workflow.orders
          .filter(
            (order) =>
              workflow.imaging.some((study) => study.orderId === order.id) ||
              orderIncludesSonography(order.items),
          )
          .map((order) => order.id),
      ),
    [workflow.imaging, workflow.orders],
  );
  const isLabReportWorkspace = activeNav === "labReports";
  const activeReportOrderIds = isLabReportWorkspace
    ? labReportOrderIds
    : scanReportOrderIds;
  const activeReportableOrders = useMemo(
    () => reportableOrders.filter((order) => activeReportOrderIds.has(order.id)),
    [activeReportOrderIds, reportableOrders],
  );
  const reportWorkspaceQueueOrders = useMemo(
    () =>
      workflow.orders.filter((order) => {
        if (!scanReportOrderIds.has(order.id)) {
          return false;
        }
        const existingReport = workflow.reports.find(
          (report) => report.orderId === order.id,
        );
        return !existingReport || existingReport.status !== "RELEASED";
      }),
    [scanReportOrderIds, workflow.orders, workflow.reports],
  );
  const labReportQueueOrders = useMemo(
    () =>
      workflow.orders.filter((order) => {
        if (!labReportOrderIds.has(order.id)) {
          return false;
        }
        const existingReport = workflow.reports.find(
          (report) => report.orderId === order.id,
        );
        return !existingReport || existingReport.status !== "RELEASED";
      }),
    [labReportOrderIds, workflow.orders, workflow.reports],
  );
  const filteredReportPatients = useMemo(() => {
    const normalizedQuery = reportPatientQuery.trim().toLowerCase();
    const reportPatientIds = new Set(
      activeReportableOrders.map((order) => order.patientId),
    );
    if (reportForm.patientId) {
      reportPatientIds.add(reportForm.patientId);
    }
    const sortedPatients = [...patients].sort((left, right) => {
      const leftLabel = `${left.firstName} ${left.lastName}`.trim();
      const rightLabel = `${right.firstName} ${right.lastName}`.trim();

      return (
        leftLabel.localeCompare(rightLabel) ||
        left.traceCode.localeCompare(right.traceCode)
      );
    });

    if (!normalizedQuery) {
      return sortedPatients.filter((patient) => reportPatientIds.has(patient.id));
    }

    return sortedPatients.filter((patient) => {
      return (
        reportPatientIds.has(patient.id) &&
        patientMatchesSearch(patient, normalizedQuery)
      );
    });
  }, [activeReportableOrders, patients, reportPatientQuery]);
  const reportOrdersForSelectedPatient = useMemo(
    () =>
      [...activeReportableOrders]
        .concat(
          workflow.orders.filter(
            (order) =>
              order.id === reportForm.orderId &&
              !activeReportableOrders.some((entry) => entry.id === order.id),
          ),
        )
        .filter(
          (order) =>
            !reportForm.patientId || order.patientId === reportForm.patientId,
        )
        .sort(
          (left, right) =>
            new Date(right.createdAt).getTime() -
            new Date(left.createdAt).getTime(),
        ),
    [activeReportableOrders, reportForm.orderId, reportForm.patientId, workflow.orders],
  );
  const selectedReportOrder = useMemo(
    () =>
      reportOrdersForSelectedPatient.find(
        (order) => order.id === reportForm.orderId,
      ) ??
      activeReportableOrders.find((order) => order.id === reportForm.orderId) ??
      null,
    [activeReportableOrders, reportForm.orderId, reportOrdersForSelectedPatient],
  );
  const selectedReportPatient = useMemo(
    () => patients.find((patient) => patient.id === reportForm.patientId) ?? null,
    [patients, reportForm.patientId],
  );
  const selectedReportImagingStudy = useMemo(
    () =>
      workflow.imaging.find((study) => study.orderId === reportForm.orderId) ??
      null,
    [reportForm.orderId, workflow.imaging],
  );
  const selectedUltrasoundTemplatePreset = useMemo(
    () =>
      isUltrasoundTemplate(reportForm.templateKind)
        ? ultrasoundTemplatePresets[reportForm.templateKind]
        : null,
    [reportForm.templateKind],
  );
  const isEchoWorksheetTemplate = false;
  const narrativeReportDocumentHtml = useMemo(
    () =>
      buildNarrativeReportDocumentHtml({
        medicalHistory: reportForm.medicalHistory,
        findings: reportForm.findings,
        impression: reportForm.impression,
      }),
    [reportForm.findings, reportForm.impression, reportForm.medicalHistory],
  );
  const visibleReportTemplateKinds = useMemo(
    () =>
      isLabReportWorkspace
        ? reportTemplateKinds.filter((templateKind) => templateKind === "LAB_STANDARD")
        : reportTemplateKinds.filter((templateKind) => templateKind !== "LAB_STANDARD"),
    [isLabReportWorkspace],
  );
  const visibleSavedReportTemplates = useMemo(
    () =>
      reportTemplates.filter((template) =>
        template.name.trim().toLowerCase() === "general template"
          ? true
          : isLabReportWorkspace
          ? template.templateKind === "LAB_STANDARD"
          : template.templateKind !== "LAB_STANDARD",
      ),
    [isLabReportWorkspace, reportTemplates],
  );
  useEffect(() => {
    if (!selectedReportTemplateId) {
      return;
    }

    if (!visibleSavedReportTemplates.some((template) => template.id === selectedReportTemplateId)) {
      setSelectedReportTemplateId("");
    }
  }, [selectedReportTemplateId, visibleSavedReportTemplates]);
  useEffect(() => {
    if (!reportForm.orderId) {
      setReportForm((current) => {
        const nextTitle = isLabReportWorkspace ? "Lab Report" : "Scan Report";
        const nextTemplateKind = isLabReportWorkspace
          ? "LAB_STANDARD"
          : current.templateKind;

        if (
          current.title === nextTitle &&
          current.templateKind === nextTemplateKind
        ) {
          return current;
        }

        return {
          ...current,
          title: nextTitle,
          templateKind: nextTemplateKind,
        };
      });
    }
  }, [isLabReportWorkspace, reportForm.orderId]);
  useEffect(() => {
    if (!reportForm.patientId) {
      if (!reportForm.orderId) {
        return;
      }

      setReportForm((current) => ({
        ...current,
        orderId: "",
      }));
      return;
    }

    if (reportOrdersForSelectedPatient.length === 0) {
      if (!reportForm.orderId) {
        return;
      }

      setReportForm((current) =>
        current.patientId === reportForm.patientId
          ? {
              ...current,
              orderId: "",
            }
          : current,
      );
      return;
    }

    const orderStillMatchesPatient = reportOrdersForSelectedPatient.some(
      (order) => order.id === reportForm.orderId,
    );
    if (!orderStillMatchesPatient) {
      setReportForm((current) =>
        current.patientId === reportForm.patientId
          ? {
              ...current,
              orderId: reportOrdersForSelectedPatient[0]?.id ?? "",
            }
          : current,
      );
    }
  }, [
    reportForm.orderId,
    reportForm.patientId,
    reportOrdersForSelectedPatient,
  ]);

  useEffect(() => {
    if (!selectedReportOrder) {
      return;
    }

    const serviceName =
      selectedReportImagingStudy?.serviceName ??
      selectedReportOrder.items[0] ??
      "Scan";
    const templateKind =
      selectedReportImagingStudy ||
      orderIncludesSonography(selectedReportOrder.items)
        ? resolveUltrasoundTemplate(serviceName)
        : "LAB_STANDARD";
    const preset =
      templateKind === "LAB_STANDARD"
        ? null
        : ultrasoundTemplatePresets[templateKind];

    setReportForm((current) => {
      if (current.orderId !== selectedReportOrder.id) {
        return current;
      }

      return {
        ...current,
        patientId: selectedReportOrder.patientId,
        title: `${serviceName} Report`,
        templateKind,
        findings:
          current.orderId === selectedReportOrder.id && current.findings
            ? current.findings
            : ensureRichTextHtml(preset?.findingsStarter ?? ""),
        impression:
          current.orderId === selectedReportOrder.id && current.impression
            ? current.impression
            : ensureRichTextHtml(preset?.impressionStarter ?? ""),
      };
    });

    if (preset) {
      setUltrasoundReportAssist((current) => ({
        ...defaultUltrasoundReportAssistState,
        sonographerName:
          current.sonographerName ||
          selectedReportImagingStudy?.sonographerName ||
          "",
        technique: current.technique || preset.techniquePlaceholder,
      }));
    }
  }, [selectedReportImagingStudy, selectedReportOrder]);

  useEffect(() => {
    if (
      !isUltrasoundTemplate(reportForm.templateKind) ||
      !selectedReportImagingStudy
    ) {
      return;
    }

    setUltrasoundReportAssist((current) => ({
      ...current,
      sonographerName:
        current.sonographerName ||
        selectedReportImagingStudy.sonographerName ||
        "",
    }));
  }, [reportForm.templateKind, selectedReportImagingStudy]);
  useEffect(() => {
    if (reportForm.templateKind !== "ULTRASOUND_ECHOCARDIOGRAPHY") {
      return;
    }

    const reportMedicalHistory = richTextToPlainText(reportForm.medicalHistory);
    const registeredMedicalHistory = selectedReportPatient?.medicalHistory?.trim() ?? "";
    const reportImpression = richTextToPlainText(reportForm.impression);

    setEchoWorksheet((current) => ({
      ...buildDefaultEchoWorksheetState(),
      ...current,
      studyDate: current.studyDate || new Date().toISOString().slice(0, 10),
      referringPhysician:
        current.referringPhysician ||
        selectedReportPatient?.referralDoctorName ||
        selectedReportPatient?.referralName ||
        "",
      indications: current.indications || reportMedicalHistory || registeredMedicalHistory,
      conclusion:
        current.conclusion || reportImpression || "Adult echocardiography worksheet completed.",
    }));
  }, [
    reportForm.templateKind,
    reportForm.orderId,
    reportForm.medicalHistory,
    reportForm.impression,
    selectedReportPatient,
  ]);
  const labServices = useMemo(
    () =>
      servicesCatalog
        .filter((service) => service.kind === "TEST")
        .sort(
          (left, right) =>
            Number(right.isActive ?? true) - Number(left.isActive ?? true) ||
            left.name.localeCompare(right.name),
        ),
    [servicesCatalog],
  );
  const imagingServices = useMemo(
    () =>
      servicesCatalog
        .filter((service) => service.kind === "IMAGING")
        .sort(
          (left, right) =>
            Number(right.isActive ?? true) - Number(left.isActive ?? true) ||
            left.name.localeCompare(right.name),
        ),
    [servicesCatalog],
  );
  const [serviceSearchQuery, setServiceSearchQuery] = useState("");
  const [selectedServiceKind, setSelectedServiceKind] = useState<
    "ALL" | ServiceInput["kind"]
  >("ALL");
  const [selectedServiceState, setSelectedServiceState] = useState<
    "ALL" | "ACTIVE" | "ARCHIVED"
  >("ACTIVE");
  const filteredServiceRows = useMemo(() => {
    const query = serviceSearchQuery.trim().toLowerCase();

    return servicesCatalog.filter((service) => {
      if (selectedServiceKind !== "ALL" && service.kind !== selectedServiceKind) {
        return false;
      }

      if (selectedServiceState === "ACTIVE" && service.isActive === false) {
        return false;
      }
      if (selectedServiceState === "ARCHIVED" && service.isActive !== false) {
        return false;
      }

      if (!query) {
        return true;
      }

      return [
        service.name,
        service.code,
        service.kind,
        service.modality ?? "",
        service.specimenType ?? "",
      ].some((value) => value.toLowerCase().includes(query));
    });
  }, [selectedServiceKind, selectedServiceState, serviceSearchQuery, servicesCatalog]);
  const filteredLabServiceRows = useMemo(
    () => filteredServiceRows.filter((service) => service.kind === "TEST"),
    [filteredServiceRows],
  );
  const filteredImagingServiceRows = useMemo(
    () => filteredServiceRows.filter((service) => service.kind === "IMAGING"),
    [filteredServiceRows],
  );
  const activeServiceCount = useMemo(
    () => filteredServiceRows.filter((service) => service.isActive !== false).length,
    [filteredServiceRows],
  );
  const imagingServiceCount = useMemo(
    () => filteredServiceRows.filter((service) => service.kind === "IMAGING").length,
    [filteredServiceRows],
  );
  const bulkServicePreview = useMemo(
    () => parseBulkServiceText(bulkServiceText),
    [bulkServiceText],
  );
  const bulkPreviewEntries = useMemo(() => {
    const existingCodes = new Set(
      services.map((service) => service.code.trim().toUpperCase()),
    );
    const codeCounts = new Map<string, number>();
    for (const entry of bulkServicePreview.services) {
      const code = entry.service.code.trim().toUpperCase();
      codeCounts.set(code, (codeCounts.get(code) ?? 0) + 1);
    }

    return bulkServicePreview.services.map((entry) => {
      const normalizedCode = entry.service.code.trim().toUpperCase();
      const duplicateInBatch = (codeCounts.get(normalizedCode) ?? 0) > 1;

      if (duplicateInBatch) {
        return {
          ...entry,
          status: "skip",
          statusLabel: "Will skip",
          statusTone: "tag-critical",
          note: "Duplicate code appears more than once in this batch.",
        } satisfies BulkServicePreviewEntry;
      }

      if (existingCodes.has(normalizedCode)) {
        return {
          ...entry,
          status:
            bulkImportMode === "OVERWRITE_EXISTING" ? "overwrite" : "skip",
          statusLabel:
            bulkImportMode === "OVERWRITE_EXISTING"
              ? "Will overwrite"
              : "Will skip",
          statusTone:
            bulkImportMode === "OVERWRITE_EXISTING"
              ? "tag-warn"
              : "tag-critical",
          note:
            bulkImportMode === "OVERWRITE_EXISTING"
              ? "Existing service code will be updated in place."
              : "Existing service code will be left unchanged.",
        } satisfies BulkServicePreviewEntry;
      }

      return {
        ...entry,
        status: "new",
        statusLabel: "New",
        statusTone: "tag-good",
        note: "New service will be created in the active catalog.",
      } satisfies BulkServicePreviewEntry;
    });
  }, [bulkImportMode, bulkServicePreview.services, services]);
  const outstandingInvoices = useMemo(
    () =>
      [...workflow.invoices]
        .filter(
          (invoice) =>
            invoice.patientBalanceCents > 0 && invoice.status !== "VOID",
        )
        .sort((left, right) => {
          if (right.patientBalanceCents !== left.patientBalanceCents) {
            return right.patientBalanceCents - left.patientBalanceCents;
          }

          return (
            new Date(left.createdAt).getTime() -
            new Date(right.createdAt).getTime()
          );
        }),
    [workflow.invoices],
  );
  const claimInvoices = useMemo(
    () =>
      workflow.invoices.filter((invoice) => invoice.payerType !== "SELF_PAY"),
    [workflow.invoices],
  );
  const filteredClaimInvoices = useMemo(
    () =>
      claimInvoices.filter((invoice) => {
        if (
          billingPayerTypeFilter !== "ALL" &&
          invoice.payerType !== billingPayerTypeFilter
        ) {
          return false;
        }
        if (
          billingClaimStatusFilter !== "ALL" &&
          invoice.claimStatus !== billingClaimStatusFilter
        ) {
          return false;
        }
        return true;
      }),
    [billingClaimStatusFilter, billingPayerTypeFilter, claimInvoices],
  );
  const filteredClaimSummary = useMemo(
    () => ({
      invoicesCount: filteredClaimInvoices.length,
      coveredCents: filteredClaimInvoices.reduce(
        (sum, invoice) => sum + invoice.payerResponsibilityCents,
        0,
      ),
      pendingCount: filteredClaimInvoices.filter((invoice) =>
        ["PENDING", "SUBMITTED", "PARTIAL"].includes(invoice.claimStatus),
      ).length,
      settledCount: filteredClaimInvoices.filter(
        (invoice) => invoice.claimStatus === "SETTLED",
      ).length,
    }),
    [filteredClaimInvoices],
  );
  const metrics = getRoleMetricCards(
    currentRole,
    bootstrap,
    adminOverview,
    workflow,
  );
  const canWriteReports = allowedActions.includes("report:write");
  const pickupReports = useMemo(
    () =>
      workflow.reports.filter(
        (report) =>
          report.status !== "IN_REVIEW" &&
          !report.printedAt &&
          activeReportOrderIds.has(report.orderId),
      ),
    [activeReportOrderIds, workflow.reports],
  );
  const canEditPrintSettings =
    currentRole === "DOCTOR" ||
    currentRole === "SONOGRAPHER" ||
    currentRole === "ADMIN";
  const canManageQc = allowedActions.includes("qc:manage");
  const canManageInventory = allowedActions.includes("inventory:manage");
  const canManageFinance = allowedActions.includes("finance:manage");
  const canManageServices = allowedActions.includes("service:manage");
  const canManageBackups = allowedActions.includes("backup:manage");
  const canQueueNotifications = allowedActions.includes("notify:queue");
  const canManageUsers = allowedActions.includes("user:manage");
  const canManageIntegrations = allowedActions.includes("integration:manage");
  const canManageAttendanceSettings = currentRole === "ADMIN";
  const visibleNavItems = useMemo(() => {
    const scopedNavItems = portalProfile
      ? navItems.filter((item) => portalProfile.navKeys.includes(item.key))
      : navItems;

    return scopedNavItems.filter((item) =>
      hasNavAccess(item.key, allowedActions),
    );
  }, [allowedActions, portalProfile]);
  const visibleNavKeys = useMemo(
    () => new Set(visibleNavItems.map((item) => item.key)),
    [visibleNavItems],
  );
  const visibleNavSections = useMemo(
    () =>
      navSections
        .map((section) => ({
          ...section,
          items: section.items
            .map((key) => visibleNavItems.find((item) => item.key === key))
            .filter((item): item is (typeof navItems)[number] => Boolean(item)),
        }))
        .filter((section) => section.items.length > 0),
    [visibleNavItems],
  );
  const selectedSavedReportTemplate = useMemo(
    () =>
      visibleSavedReportTemplates.find(
        (template) => template.id === selectedReportTemplateId,
      ) ??
      null,
    [selectedReportTemplateId, visibleSavedReportTemplates],
  );
  const filteredStudyPerformance = useMemo(
    () =>
      analyticsStudyDepartmentFilter === "ALL"
        ? financeAnalytics.studyPerformance
        : financeAnalytics.studyPerformance.filter(
            (study) => study.department === analyticsStudyDepartmentFilter,
          ),
    [analyticsStudyDepartmentFilter, financeAnalytics.studyPerformance],
  );
  const analyticsStudyDepartments = useMemo(
    () =>
      [
        "ALL",
        ...Array.from(
          new Set(
            financeAnalytics.studyPerformance.map((study) => study.department),
          ),
        ),
      ] as Array<"ALL" | "LAB" | "IMAGING">,
    [financeAnalytics.studyPerformance],
  );
  const selectedAnalyticsStudyEntry = useMemo(
    () =>
      filteredStudyPerformance.find(
        (study) => study.description === selectedAnalyticsStudy,
      ) ?? null,
    [filteredStudyPerformance, selectedAnalyticsStudy],
  );
  const selectedAnalyticsStudyInvoices = useMemo(() => {
    if (!selectedAnalyticsStudy) {
      return [];
    }

    const matchingOrderIds = new Set(
      workflow.orders
        .filter((order) => order.items.includes(selectedAnalyticsStudy))
        .map((order) => order.id),
    );

    return workflow.invoices.filter((invoice) =>
      matchingOrderIds.has(invoice.orderId) &&
      isWithinAnalyticsDateRange(
        invoice.createdAt,
        financeAnalytics.range,
        financeAnalytics.customStartDate,
        financeAnalytics.customEndDate,
      ),
    );
  }, [
    financeAnalytics.customEndDate,
    financeAnalytics.customStartDate,
    financeAnalytics.range,
    selectedAnalyticsStudy,
    workflow.invoices,
    workflow.orders,
  ]);
  const rankedStudyPerformance = useMemo(
    () =>
      [...filteredStudyPerformance].sort((left, right) => {
        if (right.growthRatePercent !== left.growthRatePercent) {
          return right.growthRatePercent - left.growthRatePercent;
        }
        if (right.billedCents !== left.billedCents) {
          return right.billedCents - left.billedCents;
        }
        return left.description.localeCompare(right.description);
      }),
    [filteredStudyPerformance],
  );
  const topStudiesByRevenue = useMemo(
    () =>
      [...filteredStudyPerformance]
        .sort((left, right) => right.billedCents - left.billedCents)
        .slice(0, 8),
    [filteredStudyPerformance],
  );
  const portalQuickActions = (
    portalProfile?.actions ?? defaultPortalActions
  ).filter((action) => visibleNavKeys.has(action.target));
  const dashboardPortalItems = visibleNavItems.filter(
    (item) => item.key !== "dashboard",
  );
  const dashboardActionItems = useMemo(
    () =>
      Array.from(
        new Map(
          [
            ...portalQuickActions,
            ...dashboardPortalItems.slice(0, 4).map((item) => ({
              label: item.label,
              target: item.key,
              tone: "ghost" as const,
            })),
          ].map((item) => [item.target, item]),
        ).values(),
      ).slice(0, 4),
    [dashboardPortalItems, portalQuickActions],
  );
  const dashboardActivityItems = useMemo(() => {
    const paymentEvents = selectedDateWorkflow.payments.map((payment) => ({
      id: `payment-${payment.id}`,
      label: "Payment recorded",
      meta: `${payment.traceCode} · ${formatMoney(payment.amountCents)}`,
      occurredAt: payment.createdAt,
      tone: "good" as const,
    }));
    const orderEvents = selectedDateWorkflow.orders.map((order) => ({
      id: `order-${order.id}`,
      label: "Order created",
      meta: `${order.patientTraceCode} · ${order.items[0] ?? "Request"}`,
      occurredAt: order.createdAt,
      tone: "neutral" as const,
    }));
    const reportEvents = selectedDateWorkflow.reports.map((report) => ({
      id: `report-${report.id}`,
      label: report.signedAt ? "Report signed" : "Report drafted",
      meta: `${report.title} · ${report.signedBy ?? "Pending signature"}`,
      occurredAt: report.signedAt ?? report.createdAt,
      tone: report.criticalFlag ? "critical" : "good",
    }));

    return [...paymentEvents, ...orderEvents, ...reportEvents]
      .sort(
        (left, right) =>
          new Date(right.occurredAt).getTime() -
          new Date(left.occurredAt).getTime(),
      )
      .slice(0, 4);
  }, [selectedDateWorkflow.orders, selectedDateWorkflow.payments, selectedDateWorkflow.reports]);
  const dashboardCollectedCents = financeAnalytics.summary.collectedCents;
  const dashboardTransactionCount = selectedDateWorkflow.payments.length;
  const dashboardAveragePaymentCents =
    dashboardTransactionCount > 0
      ? Math.round(dashboardCollectedCents / dashboardTransactionCount)
      : 0;
  const dashboardPendingItems =
    selectedDateWorkflow.orders.length +
    selectedDateWorkflow.samples.length +
    selectedDateWorkflow.reports.filter((report) => !report.signedAt).length;
  const dashboardLabPendingCount = selectedDateWorkflow.samples.filter(
    (sample) => sample.status === "PENDING",
  ).length;
  const dashboardLabBenchCount = selectedDateWorkflow.samples.filter((sample) =>
    ["COLLECTED", "RECEIVED", "PROCESSING"].includes(sample.status),
  ).length;
  const dashboardImagingScheduledCount = selectedDateWorkflow.imaging.filter(
    (study) => ["SCHEDULED", "ARRIVED"].includes(study.appointmentStatus),
  ).length;
  const dashboardImagingActiveCount = selectedDateWorkflow.imaging.filter(
    (study) => ["SCANNING", "REPORTED"].includes(study.appointmentStatus),
  ).length;
  const dashboardReportsDraftCount = selectedDateWorkflow.reports.filter(
    (report) => report.status === "DRAFT",
  ).length;
  const dashboardReportsReviewCount = selectedDateWorkflow.reports.filter(
    (report) => report.status === "IN_REVIEW",
  ).length;
  const signedTurnaroundDurations = selectedDateWorkflow.reports.flatMap(
    (report) => {
      if (!report.signedAt) {
        return [];
      }
      const order = selectedDateWorkflow.orders.find(
        (entry) => entry.id === report.orderId,
      );
      if (!order) {
        return [];
      }
      const elapsedMinutes =
        (new Date(report.signedAt).getTime() -
          new Date(order.createdAt).getTime()) /
        60_000;
      return Number.isFinite(elapsedMinutes) && elapsedMinutes >= 0
        ? [elapsedMinutes]
        : [];
    },
  );
  const dashboardAverageTurnaroundMinutes = signedTurnaroundDurations.length
    ? Math.round(
        signedTurnaroundDurations.reduce((total, value) => total + value, 0) /
          signedTurnaroundDurations.length,
      )
    : null;
  const dashboardOverdueOrderCount = selectedDateWorkflow.orders.filter(
    (order) => {
      if (!order.expectedTatMinutes) {
        return false;
      }
      const hasSignedReport = selectedDateWorkflow.reports.some(
        (report) => report.orderId === order.id && report.signedAt,
      );
      const elapsedMinutes =
        (Date.now() - new Date(order.createdAt).getTime()) / 60_000;
      return !hasSignedReport && elapsedMinutes > order.expectedTatMinutes;
    },
  ).length;
  const dashboardReadyReportsCount = selectedDateWorkflow.reports.filter(
    (report) => ["APPROVED", "RELEASED"].includes(report.status),
  ).length;
  const dashboardMetricValues: Record<string, string | number> = {
    "Lab queue": selectedDateWorkflow.samples.length,
    "Imaging queue": selectedDateWorkflow.imaging.length,
    "Ready to report": dashboardReadyReportsCount,
    "Open referrals": financeAnalytics.topReferrers.length,
    "Today's scans": selectedDateWorkflow.imaging.length,
    "Scanning now": selectedDateWorkflow.imaging.filter(
      (study) => study.appointmentStatus === "SCANNING",
    ).length,
    "Critical alerts": selectedDateWorkflow.imaging.filter(
      (study) => study.criticalFlag,
    ).length,
    Outstanding: formatMoney(financeAnalytics.summary.outstandingCents),
    "Today's appointments": new Set(
      selectedDateWorkflow.orders.map((order) => order.patientId),
    ).size,
    "Open diagnostics": selectedDateWorkflow.samples.length + selectedDateWorkflow.imaging.length,
    "Recent patients": new Set(
      selectedDateWorkflow.orders.map((order) => order.patientId),
    ).size,
  };
  const dashboardMetricLabels: Record<string, string> = {
    "Today's appointments": "Appointments in period",
    "Today's scans": "Scans in period",
    "Recent patients": "Patients in period",
  };

  useEffect(() => {
    const firstVisibleNavItem = visibleNavItems[0];
    if (!firstVisibleNavItem) {
      return;
    }

    if (!visibleNavKeys.has(activeNav)) {
      setActiveNav(firstVisibleNavItem.key);
    }
  }, [activeNav, visibleNavItems, visibleNavKeys]);

  useEffect(() => {
    const syncFromHash = () => {
      const nextHash = window.location.hash;
      setPortalHash(nextHash);

      const route = parsePortalHash(nextHash);
      if (
        authSession &&
        route &&
        route.role === currentRole &&
        visibleNavKeys.has(route.nav)
      ) {
        setActiveNav(route.nav);
      }
    };

    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [authSession, currentRole, visibleNavKeys]);

  useEffect(() => {
    if (!authSession || !isPrimaryPortalRole(currentRole)) {
      return;
    }

    const nextHash = buildPortalHash(currentRole, activeNav);
    if (portalHash === nextHash) {
      return;
    }

    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}${nextHash}`,
    );
    setPortalHash(nextHash);
  }, [activeNav, authSession, currentRole, portalHash]);

  useEffect(() => {
    const amountCents =
      intakePayment.method === "EMPLOYEE_DISCOUNT"
        ? 0
        : registrationDueCents;
    setIntakePayment((current) => ({
      ...current,
      amountCents: String(amountCents),
    }));
    setIntakePaymentAmountInput(formatMoneyInput(amountCents));
  }, [intakePayment.method, registrationDueCents]);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      const response = await fetch(`${apiBase}/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm),
      });
      if (!response.ok) {
        if (response.status === 423) {
          const payload = (await response.json()) as { message: string };
          throw new Error(payload.message);
        }
        throw new Error("Invalid username or PIN");
      }

      const session = (await response.json()) as AuthSessionPayload;
      setAuthSession(session);
      setLoginError("");
      const today = buildCurrentDateInputValue();
      setDashboardDateRange({ startDate: today, endDate: today });
      setAnalyticsRange("CUSTOM");
      setAnalyticsCustomDateRange({ startDate: today, endDate: today });
      setExpenseFilters((current) => ({ ...current, startDate: today, endDate: today }));
      setSetupStatus(null);
      setActiveNav(resolvePortalNavForRole(session.user.role));
      setStatusText(`Signed in as ${session.user.displayName}`);
    } catch (error) {
      setLoginError(
        error instanceof Error
          ? error.message
          : "Login failed. Confirm the MediLab Nexus server is running.",
      );
    }
  }

  async function handleInitialSetup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      const session = await requestJson<AuthSessionPayload>(
        "/setup/initialize",
        {
          method: "POST",
          body: JSON.stringify(setupForm satisfies InitialSetupInput),
        },
      );
      setAuthSession(session);
      const today = buildCurrentDateInputValue();
      setDashboardDateRange({ startDate: today, endDate: today });
      setAnalyticsRange("CUSTOM");
      setAnalyticsCustomDateRange({ startDate: today, endDate: today });
      setExpenseFilters((current) => ({ ...current, startDate: today, endDate: today }));
      setSetupStatus({
        requiresSetup: false,
        hasUsers: true,
        hasFacility: true,
        facility: setupStatus?.facility ?? bootstrap.facility,
      });
      setActiveNav(resolvePortalNavForRole(session.user.role));
      setStatusText(`Setup complete. Signed in as ${session.user.displayName}.`);
    } catch (error) {
      setStatusText(
        error instanceof Error
          ? error.message
          : "Initial setup failed. Confirm the MediLab Nexus server is running.",
      );
    }
  }

  function handleSelectedDateRangeChange(range: CustomDateRange) {
    const startDate = range.startDate || buildCurrentDateInputValue();
    const selectedRange = {
      startDate,
      endDate: range.endDate || startDate,
    };
    setDashboardDateRange(selectedRange);
    setAnalyticsCustomDateRange(selectedRange);
    setAnalyticsRange("CUSTOM");
    setExpenseFilters((current) => ({
      ...current,
      startDate: selectedRange.startDate,
      endDate: selectedRange.endDate,
    }));
  }

  function openPatientDeleteDialog() {
    if (!selectedPatient || patientDeleteInFlightRef.current) {
      return;
    }

    setPatientDeleteReason("");
    setPatientDeleteDialogOpen(true);
  }

  async function handleDeletePatient(reasonInput: string) {
    if (patientDeleteInFlightRef.current) {
      return;
    }
    if (!selectedPatient) {
      setStatusText("Choose a patient record before deleting it");
      return;
    }

    const reason = reasonInput.trim();
    if (reason.length < 3 || reason.length > 500) {
      setStatusText("Enter a deletion reason between 3 and 500 characters.");
      return;
    }

    patientDeleteInFlightRef.current = true;
    setIsDeletingPatient(true);
    setStatusText("Deleting patient...");

    try {
      await requestJson(`/patients/${selectedPatient.id}`, {
        method: "DELETE",
        body: JSON.stringify({ reason }),
      });
      setPatients((current) =>
        current.filter((patient) => patient.id !== selectedPatient.id),
      );
      setSelectedPatientId("");
      setPatientRecordDraft(buildPatientDraft(null));
      setIsEditingPatientRecord(false);
      setRefundPatientId((current) =>
        current === selectedPatient.id ? "" : current,
      );
      setOrderForm((current) => ({
        ...current,
        patientId:
          current.patientId === selectedPatient.id ? "" : current.patientId,
      }));
      setNotificationForm((current) => ({
        ...current,
        patientId:
          current.patientId === selectedPatient.id ? "" : current.patientId,
        traceCode:
          current.patientId === selectedPatient.id ? "" : current.traceCode,
      }));
      setPatientDeleteDialogOpen(false);
      setPatientDeleteReason("");
      setPatientRecordDetailOpen(false);
      triggerWorkflowRefresh("patient");
      setStatusText(`Deleted patient ${selectedPatient.traceCode}`);
    } catch (error) {
      setStatusText(
        error instanceof Error
          ? error.message
          : "Patient record could not be deleted right now",
      );
    } finally {
      patientDeleteInFlightRef.current = false;
      setIsDeletingPatient(false);
    }
  }

  async function handleDeleteAllPatients() {
    if (patients.length === 0) {
      setStatusText("There are no patient records to delete");
      return;
    }

    if (
      !window.confirm(
        `Delete all ${patients.length} patient record(s)? This removes related orders, reports, samples, invoices, and receipts for the current facility.`,
      )
    ) {
      return;
    }

    const reasonInput = window.prompt(
      "Why are all patient records being deleted?",
    );
    if (reasonInput === null) {
      return;
    }
    const reason = reasonInput.trim();
    if (reason.length < 3 || reason.length > 500) {
      setStatusText("Enter a deletion reason between 3 and 500 characters.");
      return;
    }

    try {
      const result = await requestJson<{ deletedPatients: number }>(
        "/patients",
        {
          method: "DELETE",
          body: JSON.stringify({ reason }),
        },
      );
      setPatients([]);
      setSelectedPatientId("");
      setPatientRecordDraft(buildPatientDraft(null));
      setIsEditingPatientRecord(false);
      setRefundPatientId("");
      setPatientRecordsQuery("");
      setOrderForm((current) => ({
        ...current,
        patientId: "",
      }));
      setNotificationForm((current) => ({
        ...current,
        patientId: "",
        traceCode: "",
      }));
      setReportForm((current) => ({
        ...current,
        patientId: "",
        orderId: "",
        traceCode: "",
      }));
      triggerWorkflowRefresh("patient");
      setStatusText(`Deleted ${result.deletedPatients} patient record(s)`);
    } catch (error) {
      setStatusText(
        error instanceof Error ? error.message : "Bulk patient deletion failed",
      );
    }
  }

  async function handleLogout() {
    try {
      if (authSession) {
        await fetch(`${apiBase}/auth/logout`, {
          method: "POST",
          credentials: "include",
        });
      }
    } finally {
      setAuthSession(null);
      setAuthReady(true);
      setBellOpen(false);
      setIncomingAlerts([]);
      setStatusText("Signed out");
    }
  }

  async function handleAttendanceSettingsSave(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!authSession || currentRole !== "ADMIN") {
      setStatusText("Only the administrator can update attendance off days and holidays.");
      return;
    }

    try {
      const updated = await requestJson<AttendanceSettingsInput>(
        "/admin/attendance/settings",
        {
          method: "PUT",
          body: JSON.stringify(attendanceSettingsForm satisfies AttendanceSettingsInput),
        },
      );
      setAttendanceSettingsForm(updated);
      await loadAttendanceWorkspace();
      setStatusText("Attendance calendar updated");
    } catch (error) {
      setStatusText(
        error instanceof Error
          ? error.message
          : "Attendance calendar could not be saved right now",
      );
    }
  }

  function openPatient(patient: PatientRecord, nextNav: NavKey = "patients") {
    setSelectedPatientId(patient.id);
    setPatientRecordDetailOpen(nextNav === "patientRecords");
    setPatientRecordActiveTab("tests");
    setOrderForm((current) => ({ ...current, patientId: patient.id }));
    setNotificationForm((current) => ({
      ...current,
      patientId: patient.id,
      traceCode: patient.traceCode,
      recipient: current.recipient || patient.phone,
    }));
    setActiveNav(nextNav);
  }

  async function handlePatientSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (patientSubmitInFlightRef.current) {
      return;
    }
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const submitAction =
      submitter instanceof HTMLButtonElement ? submitter.value : "";
    const shouldCollectPayment = [
      "print-receipt",
      "apply-discount",
    ].includes(submitAction);
    const shouldPrintReceipt = submitAction === "print-receipt";
    const submittedPaymentCents =
      parseMoneyInputToCents(intakePaymentAmountInput);

    if (
      shouldCollectPayment &&
      intakePayment.method !== "EMPLOYEE_DISCOUNT" &&
      (submittedPaymentCents === undefined ||
        !Number.isFinite(submittedPaymentCents) ||
        submittedPaymentCents <= 0)
    ) {
      setStatusText("Enter an amount received greater than zero");
      return;
    }

    const referralName = patientForm.referralName.trim();
    const referralAmountInput = patientReferralAmount.trim();
    const referralAmountCents = parseMoneyInputToCents(referralAmountInput);

    if (referralAmountInput !== "" && !referralName) {
      setStatusText(
        "Enter the referral name before adding a referral amount",
      );
      return;
    }

    if (
      referralAmountCents !== undefined &&
      (!Number.isFinite(referralAmountCents) || referralAmountCents < 0)
    ) {
      setStatusText("Referral amount must be zero or higher");
      return;
    }

    patientSubmitInFlightRef.current = true;
    setIsSubmittingPatient(true);
    setStatusText("Saving patient...");

    try {
      const created = await requestJson<PatientRecord>("/patients", {
        method: "POST",
        body: JSON.stringify({
          ...patientForm,
          referralName,
          referralAmountCents,
        } satisfies PatientInput),
      });
      setPatients((current) => [created, ...current]);
      openPatient(created);
      let statusMessage = `Patient ${created.traceCode} registered`;

      if (registrationItemIds.length > 0) {
        try {
          const orderResponse = await requestJson<{
            order: { id: string; accessionNumber: string };
            invoice: { id: string; amountDueCents: number };
          }>("/orders", {
            method: "POST",
            body: JSON.stringify({
              patientId: created.id,
              itemIds: registrationItemIds,
              orderedBy: intakeOrder.orderedBy,
              priority: intakeOrder.priority,
              payerType: intakeOrder.payerType,
              payerName: intakeOrder.payerName,
              payerCoveragePercent: intakeOrder.payerCoveragePercent,
              payerMemberId: intakeOrder.payerMemberId,
              payerAuthorizationCode: intakeOrder.payerAuthorizationCode,
              insuranceProvider: intakeOrder.insuranceProvider,
              insuranceAuthorized: intakeOrder.insuranceAuthorized,
              scheduledFor: intakeOrder.scheduledFor,
              sonographerName: "",
              priorStudyReference: "",
              radiologistName: "",
            } satisfies OrderInput),
          });

          setLatestInvoiceId(orderResponse.invoice.id);
          statusMessage = `Patient ${created.traceCode} registered and order ${orderResponse.order.accessionNumber} created`;

          if (
            canManageFinance &&
            shouldCollectPayment &&
            (intakePayment.method === "EMPLOYEE_DISCOUNT" ||
              Number(intakePayment.amountCents) > 0)
          ) {
            try {
              const paymentResponse = await requestJson<{
                payment: { id: string; traceCode: string | null };
                updatedInvoice: { id: string };
              }>("/billing/payments", {
                method: "POST",
                body: JSON.stringify({
                  invoiceId: orderResponse.invoice.id,
                  amountCents:
                    intakePayment.method === "EMPLOYEE_DISCOUNT"
                      ? 0
                      : Number(intakePayment.amountCents),
                  method: intakePayment.method,
                  responsibility: "PATIENT",
                  reference: intakePayment.reference,
                  receivedBy: actorName,
                  traceCode: created.traceCode,
                } satisfies PaymentInput),
              });

              setLatestInvoiceId(paymentResponse.updatedInvoice.id);
              setLatestReceipt({
                paymentId: paymentResponse.payment.id,
                traceCode:
                  paymentResponse.payment.traceCode ?? created.traceCode,
              });
              statusMessage =
                intakePayment.method === "EMPLOYEE_DISCOUNT"
                  ? `Patient ${created.traceCode} registered, service request added, and employee discount applied with zero amount paid`
                  : `Patient ${created.traceCode} registered, service request added, payment captured, and receipt generated`;
              if (
                shouldPrintReceipt &&
                intakePayment.method !== "EMPLOYEE_DISCOUNT"
              ) {
                await handlePreviewReceipt(paymentResponse.payment.id);
              }
            } catch (error) {
              statusMessage =
                error instanceof Error
                  ? `Patient ${created.traceCode} registered and service request added, but payment failed: ${error.message}`
                  : `Patient ${created.traceCode} registered and service request added, but payment could not be captured`;
            }
          } else if (
            shouldCollectPayment &&
            !canManageFinance
          ) {
            statusMessage = `Patient ${created.traceCode} registered and service request added. Payment requires a finance-capable account.`;
          }
        } catch (error) {
          statusMessage =
            error instanceof Error
              ? `Patient ${created.traceCode} registered, but the service request failed: ${error.message}`
              : `Patient ${created.traceCode} registered, but the service request could not be created`;
        }
      }

      triggerWorkflowRefresh("patient", registrationItemIds.length > 0);
      openPatient(created);
      setPatientForm(buildPatientDraft());
      setPatientReferralAmount("");
      setRegistrationItemIds([]);
      setRegistrationServiceQuery("");
      setRegistrationServiceCategory("ALL");
      setIntakeOrder({
        orderedBy: "Front Desk",
        priority: "ROUTINE",
        payerType: "SELF_PAY",
        payerName: "",
        payerCoveragePercent: 0,
        payerMemberId: "",
        payerAuthorizationCode: "",
        insuranceProvider: "",
        insuranceAuthorized: false,
        scheduledFor: "",
      });
      setIntakePayment({
        amountCents: "0",
        method: "CASH",
        reference: "",
      });
      setIntakePaymentAmountInput("0.00");
      setStatusText(statusMessage);
    } catch (error) {
      setStatusText(
        error instanceof Error
          ? error.message
          : "Patient registration failed. Verify server connectivity and try again.",
      );
    } finally {
      patientSubmitInFlightRef.current = false;
      setIsSubmittingPatient(false);
    }
  }

  async function handleSelectedPatientReferralUpdate() {
    if (!selectedPatient) {
      setStatusText("Choose a patient before updating the referral doctor");
      return;
    }

    try {
      const updated = await requestJson<PatientRecord>(
        `/patients/${selectedPatient.id}/referral`,
        {
          method: "PUT",
          body: JSON.stringify({
            referralDoctorId: selectedPatientReferralDoctorId,
          } satisfies PatientReferralUpdateInput),
        },
      );
      setPatients((current) =>
        current.map((patient) =>
          patient.id === updated.id ? updated : patient,
        ),
      );
      await loadOperationalData();
      setStatusText(
        updated.referralDoctorName
          ? `${updated.traceCode} now linked to ${updated.referralDoctorName}`
          : `${updated.traceCode} referral doctor cleared`,
      );
    } catch {
      setStatusText("Patient referral doctor could not be updated right now");
    }
  }

  async function handlePatientRecordUpdate(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!selectedPatient) {
      setStatusText("Choose a patient record before saving changes");
      return;
    }

    try {
      const updated = await requestJson<PatientRecord>(
        `/patients/${selectedPatient.id}`,
        {
          method: "PUT",
          body: JSON.stringify(patientRecordDraft satisfies PatientInput),
        },
      );
      setPatients((current) =>
        current.map((patient) =>
          patient.id === updated.id ? updated : patient,
        ),
      );
      setPatientRecordDraft(buildPatientDraft(updated));
      setIsEditingPatientRecord(false);
      await loadOperationalData();
      triggerWorkflowRefresh("patient");
      setStatusText(`Updated patient record ${updated.traceCode}`);
    } catch (error) {
      setStatusText(
        error instanceof Error
          ? error.message
          : "Patient record could not be updated right now",
      );
    }
  }

  async function handleOrderSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payerName = orderForm.payerName.trim();
    const payload: OrderInput = {
      ...orderForm,
      patientId: selectedPatientId || orderForm.patientId,
      itemIds: selectedItemIds,
      insuranceProvider:
        orderForm.payerType === "SELF_PAY" ? "" : payerName,
    };
    try {
      await requestJson("/orders", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setStatusText(
        selectedItemIds.some((itemId) => {
          const catalogItem = catalogOptions.find(
            (entry) => (entry.id ?? entry.code) === itemId,
          );
          return catalogItem ? catalogItem.kind === "IMAGING" : false;
        })
          ? "Sonography request placed into the workflow"
          : "Order placed into the workflow",
      );
      setSelectedItemIds([]);
      setOrderServiceQuery("");
      await loadOperationalData();
    } catch {
      setStatusText(
        "Order submission failed. Retry when the server is available.",
      );
    }
  }

  function syncLabReportDraft(
    sections: LabReportSectionDraft[],
    narrative: string,
  ) {
    setLabReportSections(sections);
    setLabReportNarrative(narrative);
    setReportForm((current) => ({
      ...current,
      findings: serializeLabReportFindings(sections, narrative),
    }));
  }

  function updateLabReportSection(
    sectionIndex: number,
    update: (section: LabReportSectionDraft) => LabReportSectionDraft,
  ) {
    const nextSections = labReportSections.map((section, index) =>
      index === sectionIndex ? update(section) : section,
    );
    syncLabReportDraft(nextSections, labReportNarrative);
  }

  function updateLabReportValue(
    sectionIndex: number,
    field: string,
    value: string,
  ) {
    updateLabReportSection(sectionIndex, (section) => ({
      ...section,
      values: { ...section.values, [field]: value },
    }));
  }

  function updateLabAnalyteRow(
    sectionIndex: number,
    rowIndex: number,
    field: keyof LabAnalyteDraft,
    value: string,
  ) {
    updateLabReportSection(sectionIndex, (section) => ({
      ...section,
      analyteRows: section.analyteRows.map((row, index) =>
        index === rowIndex ? { ...row, [field]: value } : row,
      ),
    }));
  }

  function updateLabSensitivityRow(
    sectionIndex: number,
    rowIndex: number,
    field: keyof LabSensitivityDraft,
    value: string,
  ) {
    updateLabReportSection(sectionIndex, (section) => ({
      ...section,
      sensitivityRows: section.sensitivityRows.map((row, index) =>
        index === rowIndex ? { ...row, [field]: value } : row,
      ),
    }));
  }

  function updateLabReportNarrative(value: string) {
    syncLabReportDraft(labReportSections, value);
  }

  async function handleReportSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = buildPreparedReportPayload();
    if (!payload) {
      return;
    }
    const submitter = (event.nativeEvent as SubmitEvent).submitter as
      | HTMLButtonElement
      | null;
    if (submitter?.value === "DRAFT" || submitter?.value === "IN_REVIEW") {
      payload.status = submitter.value;
    }

    try {
      const saved = await requestJson<SavedReportPayload>(
        editingReportId ? `/reports/${editingReportId}` : "/reports",
        {
          method: editingReportId ? "PUT" : "POST",
          body: JSON.stringify(payload),
        },
      );
      setReportForm({
        patientId: "",
        orderId: "",
        title: "Scan Report",
        medicalHistory: "",
        summary: "",
        findings: "",
        impression: "",
        signedBy: actorName,
        status: "IN_REVIEW",
        templateKind: "LAB_STANDARD",
        criticalFlag: false,
        imagePaths: [],
      });
      setLabReportSections([]);
      setLabReportNarrative("");
      setEditingReportId("");
      setSelectedReportTemplateId("");
      setReportTemplateName("");
      setShowReportTemplateName(false);
      setReportImagePathsText("");
      setUltrasoundReportAssist(defaultUltrasoundReportAssistState);
      setEchoWorksheet(buildDefaultEchoWorksheetState());
      setActiveNav(isLabReportWorkspace ? "labReports" : "scanReports");
      triggerWorkflowRefresh("report");
      await loadOperationalData();
      setStatusText(
        `${editingReportId ? "Updated" : "Saved"} report ${saved.title} as ${formatStatusLabel(saved.status)}`,
      );
      if (saved.status === "APPROVED" || saved.status === "RELEASED") {
        setStatusText(
          `Report ${saved.title} was saved and is now ready for the reception print queue.`,
        );
      } else if (saved.status === "DRAFT") {
        setStatusText(
          `Draft ${saved.title} was saved and sent to reception for preview and printing.`,
        );
      }
    } catch {
      setStatusText(
        `Report could not be ${editingReportId ? "updated" : "saved"}. Retry when the server is available.`,
      );
    }
  }

  function buildPreparedReportPayload() {
    if (!reportForm.patientId || !reportForm.orderId) {
      setStatusText(
        "Select the patient and order before previewing, printing, or saving the report.",
      );
      return null;
    }

    if (
      reportForm.title.trim().length < 3 ||
      reportForm.signedBy.trim().length < 3
    ) {
      setStatusText(
        "Add a report title and signature before previewing, printing, or saving.",
      );
      return null;
    }

    const findings = ensureRichTextHtml(narrativeReportDocumentHtml);

    if (richTextToPlainText(findings).length < 3) {
      setStatusText(
        "Add the report document content before previewing, printing, or saving.",
      );
      return null;
    }

    return {
      ...reportForm,
      title: reportForm.title.trim(),
      signedBy: reportForm.signedBy.trim(),
      medicalHistory: "",
      summary: reportForm.summary.trim() || reportForm.title.trim(),
      findings,
      impression: "",
      imagePaths: reportWorkspaceRedesignEnabled &&
        !isLabReportWorkspace &&
        canWriteReports
        ? Array.from(
            findings.matchAll(/<img\b[^>]*\balt=["']([^"']*)["'][^>]*>/giu),
            (match) => match[1]?.trim() ?? "",
          ).filter(Boolean)
        : reportImagePathsText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    } satisfies ReportInput;
  }

  async function handlePreviewDraftReport(autoPrint = false) {
    const payload = buildPreparedReportPayload();
    if (!payload) {
      return;
    }

    const preview = openPreviewWindow(
      autoPrint
        ? "Popup blocked. Allow popups to print the report."
        : "Popup blocked. Allow popups to preview the report.",
      autoPrint ? "Preparing report for print" : "Preparing report preview",
    );
    if (!preview) {
      return;
    }

    try {
      const printable = await requestJson<PrintableReportPayload>(
        "/reports/preview",
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
      );
      if (writePreviewWindow(preview, printable.html)) {
        if (autoPrint) {
          triggerPreviewPrint(preview, 180);
          setStatusText(`Opened printable draft ${payload.title}`);
        } else {
          setStatusText(`Opened preview for ${payload.title}`);
        }
      } else {
        setStatusText("Preview window was closed before the report loaded");
      }
    } catch {
      preview.close();
      setStatusText("Draft preview is unavailable right now");
    }
  }

  function applyReportTemplate(template: ReportTemplatePayload) {
    setReportForm((current) => ({
      ...current,
      templateKind: template.templateKind,
      title: template.title,
      medicalHistory: ensureRichTextHtml(template.medicalHistory),
      summary: template.summary,
      findings: ensureRichTextHtml(template.findings),
      impression: ensureRichTextHtml(template.impression),
    }));
    setUltrasoundReportAssist({
      ...defaultUltrasoundReportAssistState,
      ...template.assist,
    });
    setEchoWorksheet(parseEchoWorksheetState(template.assist.echoWorksheetJson));
    setReportTemplateName(template.name);
    setStatusText(`Loaded report template ${template.name}`);
  }

  async function handleSaveReportTemplate() {
    const templateName = reportTemplateName.trim() || reportForm.title.trim();
    const summaryText = reportForm.summary.trim() || reportForm.title.trim();
    const findingsHtml = ensureRichTextHtml(narrativeReportDocumentHtml);

    if (
      !templateName ||
      summaryText.length < 3 ||
      richTextToPlainText(findingsHtml).length < 3
    ) {
      setStatusText(
        "Add a template name plus report summary/document content before saving the template.",
      );
      return;
    }

    try {
      const saved = await requestJson<ReportTemplatePayload>(
        "/report-templates",
        {
          method: "POST",
          body: JSON.stringify({
            name: templateName,
            templateKind: reportForm.templateKind,
            title: reportForm.title,
            medicalHistory: "",
            summary: summaryText,
            findings: findingsHtml,
            impression: "",
            assist: {
              ...ultrasoundReportAssist,
              echoWorksheetJson: JSON.stringify(echoWorksheet),
            },
          } satisfies ReportTemplateInput),
        },
      );
      setReportTemplates((current) => {
        const remaining = current.filter((template) => template.id !== saved.id);
        return [saved, ...remaining];
      });
      setSelectedReportTemplateId(saved.id);
      setReportTemplateName(saved.name);
      setShowReportTemplateName(false);
      setStatusText(`Saved report template ${saved.name}`);
    } catch {
      setStatusText("Report template could not be saved right now.");
    }
  }

  async function handleDeleteReportTemplate() {
    if (!selectedSavedReportTemplate) {
      setStatusText("Choose a saved template first.");
      return;
    }

    if (!window.confirm(`Delete template ${selectedSavedReportTemplate.name}?`)) {
      return;
    }

    try {
      await requestJson(`/report-templates/${selectedSavedReportTemplate.id}`, {
        method: "DELETE",
      });
      setReportTemplates((current) =>
        current.filter((template) => template.id !== selectedSavedReportTemplate.id),
      );
      setSelectedReportTemplateId("");
      setStatusText(`Deleted report template ${selectedSavedReportTemplate.name}`);
    } catch {
      setStatusText("Report template could not be deleted right now.");
    }
  }

  async function handleExportCurrentTemplateDocument() {
    const templateName = reportTemplateName.trim() || reportForm.title.trim();
    const descriptionHtml = ensureRichTextHtml(narrativeReportDocumentHtml);

    if (!templateName || richTextToPlainText(descriptionHtml).length < 3) {
      setStatusText("Add a template name and document content before export.");
      return;
    }

    const facilityContact = [
      bootstrap.facility.location,
      bootstrap.facility.phone,
      bootstrap.facility.email,
    ]
      .filter(Boolean)
      .join(" · ");
    const wordHtml = `<!doctype html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(templateName)}</title>
    <style>
      @page { size: A4; margin: 1.1cm; }
      body { font-family: Georgia, "Times New Roman", serif; color: #10233d; margin: 0; }
      .sheet { max-width: 780px; margin: 0 auto; }
      .brand { border-bottom: 2px solid #cbd5e1; padding-bottom: 14px; margin-bottom: 20px; }
      .brand h1 { margin: 0 0 6px; font-size: 26px; text-transform: uppercase; }
      .brand p { margin: 0; color: #475569; }
      .section { margin-bottom: 18px; }
      .section h2 { margin: 0 0 8px; font-size: 16px; text-transform: uppercase; text-decoration: underline; }
      .section h3 { margin: 0 0 8px; font-size: 14px; }
      .section p { margin: 0 0 12px; }
      table { width: 100%; border-collapse: collapse; margin: 12px 0; }
      th, td { border: 1px solid #94a3b8; padding: 8px 10px; vertical-align: top; }
      th { background: #eff6ff; }
      img { max-width: 100%; height: auto; }
      mark { padding: 0.05rem 0.18rem; border-radius: 4px; }
      .editor-page-break { page-break-before: always; break-before: page; height: 0; border: 0; }
    </style>
  </head>
  <body>
    <div class="sheet">
      <header class="brand">
        <h1>${escapeHtml(bootstrap.facility.name)}</h1>
        <p>${escapeHtml(templateName)}</p>
        ${facilityContact ? `<p>${escapeHtml(facilityContact)}</p>` : ""}
      </header>
      ${reportForm.summary.trim() ? `<section class="section"><h2>Summary</h2><p>${escapeHtml(reportForm.summary.trim())}</p></section>` : ""}
      <section class="section"><h2>Report</h2>${descriptionHtml}</section>
    </div>
  </body>
</html>`;

    try {
      const { asBlob } = await import("html-docx-js-typescript");
      const result = await asBlob(wordHtml, {
        margins: {
          top: 720,
          right: 720,
          bottom: 720,
          left: 720,
        },
      });
      const blob =
        result instanceof Blob
          ? result
          : new Blob([
              new Uint8Array(Array.from(result as unknown as Iterable<number>)),
            ], {
              type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            });

      downloadBlobFile(
        blob,
        `${sanitizeDownloadName(templateName) || "report-template"}.docx`,
      );
      setStatusText(`Exported ${templateName} as a DOCX document`);
    } catch {
      setStatusText("DOCX export could not be completed right now.");
    }
  }

  async function handleEditSavedReport(reportId: string) {
    try {
      const report = await requestJson<SavedReportPayload>(`/reports/${reportId}`);
      const isLabReport = report.templateKind === "LAB_STANDARD";
      const labDraft = isLabReport
        ? parseLabReportFindings(
            ensureRichTextHtml(report.findings),
            workflow.orders.find((order) => order.id === report.orderId)?.items ?? [],
          )
        : null;
      setEditingReportId(report.id);
      setSelectedPatientId(report.patientId);
      setReportPatientQuery(`${report.patientTraceCode} · ${report.patientName}`);
      setLabReportSections(labDraft?.sections ?? []);
      setLabReportNarrative(labDraft?.narrative ?? "");
      setReportForm({
        patientId: report.patientId,
        orderId: report.orderId,
        title: report.title,
        medicalHistory: report.medicalHistory,
        summary: report.summary,
        findings: labDraft
          ? serializeLabReportFindings(labDraft.sections, labDraft.narrative)
          : ensureRichTextHtml(report.findings),
        impression: report.impression,
        signedBy: report.signedBy || actorName,
        status: report.status,
        templateKind: report.templateKind,
        criticalFlag: report.criticalFlag,
        imagePaths: report.imagePaths,
      });
      setReportImagePathsText(report.imagePaths.join(", "));
      setSelectedReportTemplateId("");
      setReportTemplateName(report.title);
      setUltrasoundReportAssist(defaultUltrasoundReportAssistState);
      setEchoWorksheet(buildDefaultEchoWorksheetState());
      setActiveNav(
        report.templateKind === "LAB_STANDARD" ? "labReports" : "scanReports",
      );
      setStatusText(`Loaded saved report ${report.title} for editing`);
    } catch {
      setStatusText("Saved report could not be opened right now.");
    }
  }

  async function handleImportReportTemplateFile(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const [file] = Array.from(event.target.files ?? []);
    if (!file) {
      return;
    }

    try {
      const lowerName = file.name.toLowerCase();
      let rawText = "";
      let importedDocumentHtml = "";

      if (lowerName.endsWith(".pdf")) {
        const pdfjs = await import("pdfjs-dist/build/pdf.mjs");
        const workerModule = await import("pdfjs-dist/build/pdf.worker.mjs?url");
        pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;
        const document = await pdfjs.getDocument({
          data: await file.arrayBuffer(),
        }).promise;
        const pages: string[] = [];

        for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
          const page = await document.getPage(pageNumber);
          const content = await page.getTextContent();
          const textItems = content.items as Array<{
            str?: string;
            transform?: number[];
            hasEOL?: boolean;
          }>;
          pages.push(extractPdfPageText(textItems));
        }

        rawText = pages.join("\n\n");
        importedDocumentHtml = ensureRichTextHtml(rawText);
      } else if (lowerName.endsWith(".docx")) {
        const mammoth = await import("mammoth");
        const arrayBuffer = await file.arrayBuffer();
        const [htmlResult, textResult] = await Promise.all([
          mammoth.convertToHtml({ arrayBuffer }),
          mammoth.extractRawText({ arrayBuffer }),
        ]);
        rawText = textResult.value;
        importedDocumentHtml = ensureRichTextHtml(
          htmlResult.value.trim() || textResult.value,
        );
      } else if (lowerName.endsWith(".html") || lowerName.endsWith(".htm")) {
        importedDocumentHtml = await file.text();
        rawText = richTextToPlainText(importedDocumentHtml);
      } else if (lowerName.endsWith(".txt")) {
        rawText = await file.text();
        importedDocumentHtml = ensureRichTextHtml(rawText);
      } else if (lowerName.endsWith(".doc")) {
        throw new Error(
          "Legacy .doc templates are not supported reliably. Save the file as .docx or PDF and try again.",
        );
      } else {
        throw new Error(
          "Unsupported template file. Use .docx, PDF, HTML, or plain text.",
        );
      }

      const normalizedRawText = normalizeImportedTemplateText(rawText);
      if (!normalizedRawText && !richTextToPlainText(importedDocumentHtml)) {
        throw new Error("Template file did not contain readable report content.");
      }

      const parsed = extractStructuredTemplateSections(normalizedRawText);
      const fallbackDocumentHtml = buildNarrativeReportDocumentHtml({
        medicalHistory: parsed.medicalHistory,
        findings: parsed.findings || normalizedRawText,
        impression: parsed.impression,
      });
      const narrativeDocumentHtml = importedDocumentHtml.trim()
        ? ensureRichTextHtml(importedDocumentHtml)
        : fallbackDocumentHtml;
      const importedLabDraft = isLabReportWorkspace
        ? parseLabReportFindings(
            narrativeDocumentHtml,
            selectedReportOrder?.items ?? [],
          )
        : null;

      setReportForm((current) => ({
        ...current,
        title: parsed.title || stripFileExtension(file.name) || current.title,
        medicalHistory: "",
        summary: parsed.summary || current.summary,
        findings: importedLabDraft
          ? serializeLabReportFindings(
              importedLabDraft.sections,
              importedLabDraft.narrative,
            )
          : narrativeDocumentHtml,
        impression: "",
      }));
      if (importedLabDraft) {
        setLabReportSections(importedLabDraft.sections);
        setLabReportNarrative(importedLabDraft.narrative);
      }
      setUltrasoundReportAssist((current) => ({
        ...current,
        recommendation: parsed.recommendation || current.recommendation,
      }));
      setReportTemplateName(stripFileExtension(file.name));
      setActiveNav(isLabReportWorkspace ? "labReports" : "scanReports");
      setStatusText(`Loaded template from ${file.name}`);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Template file could not be loaded.";
      setStatusText(message);
    } finally {
      event.target.value = "";
    }
  }

  async function handleSampleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedSample) {
      setStatusText("Choose a specimen before updating its lifecycle");
      return;
    }

    try {
      const updatedSample = await requestJson<SampleRecord>(
        `/samples/${selectedSample.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            ...sampleForm,
            collectedBy: sampleForm.collectedBy.trim() || actorName,
          } satisfies SampleUpdateInput),
        },
      );
      setScannedSample(updatedSample);
      await loadOperationalData();
      setStatusText(
        `${selectedSample.traceLabel} moved to ${formatStatusLabel(sampleForm.status)}`,
      );
    } catch (error) {
      setStatusText(
        error instanceof Error
          ? error.message
          : "Specimen update failed. Retry when the server is available.",
      );
    }
  }

  async function selectSampleByBarcode(value: string) {
    const label = value.trim();
    if (!label) {
      return;
    }

    try {
      const sample = await requestJson<SampleRecord>(
        `/samples/by-label?label=${encodeURIComponent(label)}`,
      );
      setScannedSample(sample);
      setSelectedSampleId(sample.id);
      setStatusText(`Opened specimen ${sample.traceLabel}`);
    } catch (error) {
      setStatusText(
        error instanceof Error
          ? error.message
          : `No specimen matches barcode "${label}"`,
      );
    }
  }

  function handleSampleBarcodeSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sampleScanValue.trim()) {
      return;
    }
    selectSampleByBarcode(sampleScanValue);
    setSampleScanValue("");
  }

  async function handlePrintSpecimenLabel() {
    if (!selectedSample) {
      setStatusText("Choose a specimen before printing its barcode label");
      return;
    }

    const labelWindow = window.open("", "_blank");
    if (!labelWindow) {
      setStatusText("Allow popups to print the specimen label");
      return;
    }

    try {
      const qrCode = await QRCode.toDataURL(selectedSample.traceLabel, {
        errorCorrectionLevel: "M",
        margin: 1,
        width: 220,
      });
      labelWindow.document.open();
      labelWindow.document.write(`<!doctype html>
        <html><head><title>Specimen label</title><style>
          @page { size: 50mm 35mm; margin: 2mm; }
          body { font-family: Arial, sans-serif; text-align: center; color: #000; }
          img { width: 23mm; height: 23mm; }
          p { font-size: 8pt; margin: 1mm 0 0; overflow-wrap: anywhere; }
        </style></head><body>
          <img src="${qrCode}" alt="Specimen barcode" />
          <p>${escapeHtml(selectedSample.traceLabel)}</p>
          <script>window.addEventListener("load", () => window.print(), { once: true });</script>
        </body></html>`);
      labelWindow.document.close();
      setStatusText(`Printing specimen label for ${selectedSample.traceLabel}`);
    } catch (error) {
      labelWindow.close();
      setStatusText(
        error instanceof Error
          ? error.message
          : "Specimen barcode label could not be generated",
      );
    }
  }

  async function handleSonographyDeskSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    if (!selectedImagingStudy) {
      setStatusText("Choose a sonography study before updating the scan desk");
      return;
    }

    try {
      await requestJson(`/imaging/${selectedImagingStudy.id}`, {
        method: "PATCH",
        body: JSON.stringify(sonographyDeskForm),
      });
      await loadOperationalData();
      setStatusText(
        `${selectedImagingStudy.serviceName} updated to ${sonographyDeskForm.appointmentStatus}`,
      );
    } catch {
      setStatusText(
        "Sonography desk update failed. Retry when the server is available.",
      );
    }
  }

  function openUltrasoundReportDraft() {
    if (!selectedImagingStudy) {
      setStatusText(
        "Choose a sonography study before opening the scan report draft",
      );
      return;
    }

    const templateKind = resolveUltrasoundTemplate(
      selectedImagingStudy.serviceName,
    );
    const preset = ultrasoundTemplatePresets[templateKind];

    setSelectedPatientId(selectedImagingStudy.patientId);
    setReportPatientQuery(
      `${selectedImagingStudy.patientTraceCode} · ${selectedImagingStudy.patientName}`,
    );
    setReportForm((current) => ({
      ...current,
      patientId: selectedImagingStudy.patientId,
      orderId: selectedImagingStudy.orderId,
      title: `${selectedImagingStudy.serviceName} Report`,
      medicalHistory:
        current.orderId === selectedImagingStudy.orderId
          ? current.medicalHistory
          : "",
      templateKind,
      summary:
        current.orderId === selectedImagingStudy.orderId ? current.summary : "",
      status:
        current.orderId === selectedImagingStudy.orderId ? current.status : "DRAFT",
      findings:
        current.orderId === selectedImagingStudy.orderId && current.findings
          ? current.findings
          : ensureRichTextHtml(preset.findingsStarter),
      impression:
        current.orderId === selectedImagingStudy.orderId && current.impression
          ? current.impression
          : ensureRichTextHtml(preset.impressionStarter),
    }));
    setUltrasoundReportAssist((current) => ({
      ...defaultUltrasoundReportAssistState,
      sonographerName: selectedImagingStudy.sonographerName ?? "",
      technique: preset.techniquePlaceholder,
    }));
    setActiveNav("scanReports");
  }

  function openReportDraftForOrder(orderId: string) {
    const order = selectedDateWorkflow.orders.find((item) => item.id === orderId);
    if (!order) {
      setStatusText("This order is no longer in the selected date window.");
      return;
    }

    const imagingStudy = selectedDateWorkflow.imaging.find(
      (study) => study.orderId === order.id,
    );
    const scanServiceName =
      imagingStudy?.serviceName ?? order.items.find(isSonographyServiceLabel);
    const templateKind = scanServiceName
      ? resolveUltrasoundTemplate(scanServiceName)
      : "LAB_STANDARD";
    const preset = scanServiceName
      ? ultrasoundTemplatePresets[
          resolveUltrasoundTemplate(scanServiceName)
        ]
      : null;

    setSelectedPatientId(order.patientId);
    setReportPatientQuery(`${order.patientTraceCode} · ${order.patientName}`);
    setEditingReportId("");
    setSelectedReportTemplateId("");
    setReportTemplateName("");
    setReportImagePathsText("");
    setReportForm((current) => ({
      ...current,
      patientId: order.patientId,
      orderId: order.id,
      title: `${order.items[0] ?? (imagingStudy ? "Scan" : "Lab")} Report`,
      medicalHistory: "",
      summary: "",
      findings: preset ? ensureRichTextHtml(preset.findingsStarter) : "",
      impression: preset ? ensureRichTextHtml(preset.impressionStarter) : "",
      signedBy: actorName,
      status: "DRAFT",
      templateKind,
      criticalFlag: false,
      imagePaths: [],
    }));
    setUltrasoundReportAssist({
      ...defaultUltrasoundReportAssistState,
      sonographerName: imagingStudy?.sonographerName ?? "",
      technique: preset?.techniquePlaceholder ?? "",
    });
    setEchoWorksheet(buildDefaultEchoWorksheetState());
    setActiveNav(scanServiceName ? "scanReports" : "labReports");
  }

  function updateUltrasoundAssistField(
    field: keyof UltrasoundReportAssistState,
    value: string,
  ) {
    setUltrasoundReportAssist((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateEchoWorksheetField(
    field: keyof EchoWorksheetState,
    value: string,
  ) {
    setEchoWorksheet((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function openPreviewWindow(blockedMessage: string, loadingTitle: string) {
    const preview = window.open("", "_blank");
    if (!preview) {
      setStatusText(blockedMessage);
      return null;
    }

    preview.document.open();
    preview.document.write(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${loadingTitle}</title>
    <style>
      :root { color-scheme: light; font-family: Georgia, "Times New Roman", serif; }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        background: linear-gradient(180deg, #f5efe4, #edf4ef);
        color: #16332c;
      }
      .preview-loading {
        padding: 24px 28px;
        border-radius: 20px;
        background: rgba(255, 253, 249, 0.94);
        border: 1px solid rgba(13, 95, 88, 0.14);
        box-shadow: 0 24px 60px rgba(27, 43, 37, 0.12);
        text-align: center;
      }
    </style>
  </head>
  <body>
    <div class="preview-loading">Preparing printable preview...</div>
  </body>
</html>`);
    preview.document.close();
    return preview;
  }

  function writePreviewWindow(preview: Window, html: string) {
    if (preview.closed) {
      return false;
    }

    preview.document.open();
    preview.document.write(html);
    preview.document.close();
    preview.focus();
    return true;
  }

  function triggerPreviewPrint(preview: Window, delayMs = 0) {
    window.setTimeout(() => {
      if (!preview.closed) {
        preview.focus();
        preview.print();
      }
    }, delayMs);
  }

  function escapeHtml(value: string) {
    return value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  async function handlePreviewReport(reportId: string, autoPrint = false) {
    const preview = openPreviewWindow(
      autoPrint
        ? "Popup blocked. Allow popups to print the report."
        : "Popup blocked. Allow popups to preview the report.",
      autoPrint ? "Preparing report for print" : "Preparing report preview",
    );
    if (!preview) {
      return;
    }

    try {
      const printable = await requestJson<PrintableReportPayload>(
        `/reports/${reportId}/printable`,
      );
      if (writePreviewWindow(preview, printable.html)) {
        if (autoPrint) {
          preview.addEventListener(
            "afterprint",
            () => {
              void requestJson<{ reportId: string; printedAt: string }>(
                `/reports/${reportId}/print-confirmation`,
                { method: "POST", body: JSON.stringify({}) },
              )
                .then(async () => {
                  await Promise.all([
                    loadOperationalData(),
                    loadSelectedDateWorkflow(),
                  ]);
                  setStatusText(`Printed ${printable.fileName}`);
                })
                .catch(() => {
                  setStatusText("Print completed, but the worklist could not be updated. Refresh the page to retry.");
                });
            },
            { once: true },
          );
          triggerPreviewPrint(preview, 180);
          setStatusText(`Printing ${printable.fileName}`);
        } else {
          setStatusText(`Opened printable report ${printable.fileName}`);
        }
      } else {
        setStatusText("Preview window was closed before the report loaded");
      }
    } catch {
      preview.close();
      setStatusText("Printable preview is unavailable right now");
    }
  }

  async function handlePreviewReceipt(paymentId: string) {
    const preview = openPreviewWindow(
      "Popup blocked. Allow popups to preview the receipt.",
      "Preparing receipt preview",
    );
    if (!preview) {
      return;
    }

    try {
      const printable = await requestJson<PrintableReceiptPayload>(
        `/billing/payments/${paymentId}/printable`,
      );
      if (writePreviewWindow(preview, printable.html)) {
        setStatusText(`Opened printable receipt ${printable.fileName}`);
      } else {
        setStatusText("Preview window was closed before the receipt loaded");
      }
    } catch {
      preview.close();
      setStatusText("Printable receipt is unavailable right now");
    }
  }

  async function handlePreviewInvoice(invoiceId: string) {
    const preview = openPreviewWindow(
      "Popup blocked. Allow popups to preview the invoice.",
      "Preparing invoice preview",
    );
    if (!preview) {
      return;
    }

    try {
      const printable = await requestJson<PrintableInvoicePayload>(
        `/billing/invoices/${invoiceId}/printable`,
      );
      if (writePreviewWindow(preview, printable.html)) {
        setLatestInvoiceId(invoiceId);
        setStatusText(`Opened printable invoice ${printable.fileName}`);
      } else {
        setStatusText("Preview window was closed before the invoice loaded");
      }
    } catch {
      preview.close();
      setStatusText("Printable invoice is unavailable right now");
    }
  }

  function handlePrintPatientRecord() {
    if (!selectedPatient) {
      setStatusText("Choose a patient record before printing");
      return;
    }

    const preview = openPreviewWindow(
      "Popup blocked. Allow popups to print the patient record.",
      "Preparing patient record",
    );
    if (!preview) {
      return;
    }

    const patientTests = patientTestsById.get(selectedPatient.id) ?? [];
    const patientRecordLogoSrc =
      bootstrap.facility.logoDataUrl.trim() || logoSrc;
    const patientRecordTypographyCss =
      bootstrap.facility.printFontSize === "SMALL"
        ? "--print-body-size: 12px; --print-title-size: 24px; --print-section-title-size: 16px; --print-copy-size: 13px;"
        : bootstrap.facility.printFontSize === "LARGE"
          ? "--print-body-size: 16px; --print-title-size: 32px; --print-section-title-size: 20px; --print-copy-size: 16px;"
          : "--print-body-size: 14px; --print-title-size: 28px; --print-section-title-size: 18px; --print-copy-size: 14px;";
    const patientRecordContactLine = [
      bootstrap.facility.location,
      bootstrap.facility.phone,
      bootstrap.facility.email,
    ]
      .filter((value) => value.trim().length > 0)
      .join(" / ");
    const timelineMarkup = selectedPatientTimeline
      .map(
        (entry) => `
          <article class="timeline-item">
            <div>
              <strong>${escapeHtml(entry.label)}</strong>
              <span>${escapeHtml(entry.detail)}</span>
              <small>${escapeHtml(entry.meta)}</small>
            </div>
            <small>${escapeHtml(formatDate(entry.occurredAt))}</small>
          </article>`,
      )
      .join("");

    const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(selectedPatient.traceCode)} Patient Record</title>
    <style>
      :root { color-scheme: light; font-family: Georgia, "Times New Roman", serif; ${patientRecordTypographyCss} color: #1a1a1a; background: #f5f5f5; }
      * { box-sizing: border-box; }
      body { margin: 0; padding: 18px; color: #1f2a24; background: #f5f5f5; font-size: var(--print-body-size); }
      .sheet { max-width: 900px; margin: 0 auto; background: #fff; border: 1px solid #d7d7d7; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.08); }
      .hero, .section { padding: 14px 24px; }
      .hero { border-bottom: 1px solid #d7d7d7; }
      .section { border-bottom: 1px solid #ececec; }
      .section:last-of-type { border-bottom: 0; }
      .brand-row { display: flex; justify-content: space-between; gap: 18px; align-items: flex-start; }
      .brand-main { display: flex; gap: 18px; align-items: flex-start; }
      .brand-logo { width: 72px; height: 72px; object-fit: contain; flex: 0 0 auto; }
      .brand-copy { display: grid; gap: 4px; }
      .brand-copy p, .brand-copy h1, .brand-copy h2 { margin: 0; }
      .facility-name { font-size: calc(var(--print-title-size) - 8px); font-weight: 700; text-transform: uppercase; letter-spacing: 0.02em; }
      .brand-copy p { font-size: var(--print-copy-size); }
      .brand-copy h2 { font-size: var(--print-title-size); text-transform: uppercase; letter-spacing: 0.03em; margin-top: 6px; }
      .record-type { font-size: var(--print-copy-size); text-transform: uppercase; text-decoration: underline; margin-top: 2px; }
      .rule { margin-top: 10px; border-top: 2px solid #1f1f1f; }
      .brand-actions { display: grid; justify-items: end; gap: 12px; }
      .print-button { border: 0; border-radius: 999px; padding: 10px 18px; font: inherit; font-weight: 700; color: #1f1f1f; background: #f3f4f6; cursor: pointer; }
      .section h3 { margin: 0 0 8px; font-size: var(--print-section-title-size); text-transform: uppercase; text-decoration: underline; }
      .section-copy-title { margin: 0 0 8px; font-size: var(--print-title-size); }
      .meta-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 20px; }
      .meta-grid strong, .timeline-item strong { display: block; }
      .meta-grid strong { font-size: 13px; text-transform: uppercase; }
      .timeline-item { display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-top: 1px solid #ecefed; }
      .timeline-item:first-child { border-top: 0; padding-top: 0; }
      .muted { color: #5c6b63; }
      @media (max-width: 720px) {
        .brand-row, .brand-main { flex-direction: column; }
        .brand-actions { justify-items: start; }
        .brand-logo { width: 60px; height: 60px; }
        .meta-grid { grid-template-columns: 1fr; }
      }
      @media print { .print-button { display: none; } body { padding: 0; background: #fff; } .sheet { border: 0; box-shadow: none; } .section { break-inside: avoid; } }
    </style>
  </head>
  <body>
    <div class="sheet">
      <section class="hero">
        <div class="brand-row">
          <div class="brand-main">
            <img class="brand-logo" src="${patientRecordLogoSrc}" alt="Facility logo" />
            <div class="brand-copy">
              <p class="facility-name">${escapeHtml(bootstrap.facility.name)}</p>
              ${patientRecordContactLine ? `<p>${escapeHtml(patientRecordContactLine)}</p>` : ""}
              <h2>${escapeHtml(selectedPatient.firstName)} ${escapeHtml(selectedPatient.lastName)}</h2>
              <p class="record-type">Patient Record</p>
              <div class="rule"></div>
            </div>
          </div>
          <div class="brand-actions">
            <button class="print-button" type="button" onclick="window.print()">Print patient record</button>
          </div>
        </div>
      </section>
      <section class="section">
        <h3>Patient details</h3>
        <div class="meta-grid">
          <div><strong>Trace code</strong><span>${escapeHtml(selectedPatient.traceCode)}</span></div>
          <div><strong>Phone</strong><span>${escapeHtml(selectedPatient.phone || "-")}</span></div>
          <div><strong>Gender</strong><span>${escapeHtml(selectedPatient.gender || "-")}</span></div>
          <div><strong>Location</strong><span>${escapeHtml(selectedPatient.location || "-")}</span></div>
          <div><strong>Date of birth</strong><span>${escapeHtml(selectedPatient.dateOfBirth || "-")}</span></div>
          <div><strong>NHIS ID</strong><span>${escapeHtml(selectedPatient.nhisId || "-")}</span></div>
          <div><strong>Referral</strong><span>${escapeHtml(selectedPatient.referralDoctorName || selectedPatient.referralName || "-")}</span></div>
        </div>
      </section>
      <section class="section">
        <h3>Tests and scans</h3>
        <p>${escapeHtml(patientTests.join(", ") || "No tests or scans ordered yet.")}</p>
      </section>
      <section class="section">
        <h3>Clinical notes</h3>
        <p><strong>Allergies</strong><br />${escapeHtml(selectedPatient.allergies || "No allergies recorded.")}</p>
        <p><strong>Medical history</strong><br />${escapeHtml(selectedPatient.medicalHistory || "No medical history recorded.")}</p>
      </section>
      <section class="section">
        <h3>Visit timeline</h3>
        ${timelineMarkup || '<p class="muted">No timeline activity recorded yet.</p>'}
      </section>
    </div>
  </body>
</html>`;

    if (writePreviewWindow(preview, html)) {
      setStatusText(
        `Opened printable patient record ${selectedPatient.traceCode}`,
      );
    } else {
      setStatusText(
        "Preview window was closed before the patient record loaded",
      );
    }
  }

  async function handlePreviewAnalytics() {
    const preview = openPreviewWindow(
      "Popup blocked. Allow popups to preview the operations report.",
      "Preparing operations report preview",
    );
    if (!preview) {
      return;
    }

    try {
      const printable = await requestJson<PrintableAnalyticsPayload>(
        `/analytics/finance/printable?${buildAnalyticsQueryString(
          analyticsRange,
          analyticsCustomDateRange,
        )}`,
      );
      if (writePreviewWindow(preview, printable.html)) {
        setStatusText(`Opened operations report ${printable.fileName}`);
      } else {
        setStatusText(
          "Preview window was closed before the operations report loaded",
        );
      }
    } catch {
      preview.close();
      setStatusText("Printable operations report is unavailable right now");
    }
  }

  function handlePrintSelectedAnalyticsStudy() {
    if (!selectedAnalyticsStudyEntry) {
      return;
    }

    const preview = openPreviewWindow(
      "Popup blocked. Allow popups to print the patient list.",
      "Preparing service patient list",
    );
    if (!preview) {
      return;
    }

    const uniquePatientCount = new Set(
      selectedAnalyticsStudyInvoices.map((invoice) => invoice.patientId),
    ).size;
    const rows = selectedAnalyticsStudyInvoices
      .map(
        (invoice) => `
          <tr>
            <td>${escapeHtml(invoice.patientName || "Name not recorded")}</td>
            <td>${escapeHtml(invoice.traceCode)}</td>
            <td>${escapeHtml(invoice.accessionNumber)}</td>
            <td>${escapeHtml(formatMoney(invoice.amountPaidCents))}</td>
            <td>${escapeHtml(formatDate(invoice.createdAt))}</td>
          </tr>`,
      )
      .join("");
    const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(selectedAnalyticsStudyEntry.description)} patient list</title>
    <style>
      * { box-sizing: border-box; }
      @page { size: A4 portrait; margin: 14mm; }
      body { margin: 0; color: #111; font: 11pt Arial, sans-serif; }
      .sheet { max-width: 1000px; margin: 0 auto; }
      header { border-bottom: 1px solid #222; margin-bottom: 18px; padding-bottom: 12px; }
      h1, p { margin: 0 0 8px; }
      h1 { font-size: 20pt; }
      .summary { display: flex; flex-wrap: wrap; gap: 8px 24px; margin: 16px 0; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #777; padding: 8px; text-align: left; }
      th { background: #f0f0f0; }
      tr { break-inside: avoid; page-break-inside: avoid; }
      .print-button { margin-bottom: 16px; padding: 8px 14px; font: inherit; }
      @media print { .print-button { display: none; } }
    </style>
  </head>
  <body>
    <main class="sheet">
      <header>
        <p>${escapeHtml(bootstrap.facility.name)}</p>
        <h1>${escapeHtml(selectedAnalyticsStudyEntry.description)} - Patient List</h1>
        <p>Reporting period: ${escapeHtml(analyticsRangeSummaryLabel)}</p>
      </header>
      <div class="summary">
        <span>Invoices: ${selectedAnalyticsStudyInvoices.length}</span>
        <span>Patients: ${uniquePatientCount}</span>
        <span>Amount billed: ${escapeHtml(formatMoney(selectedAnalyticsStudyEntry.billedCents))}</span>
        <span>Amount paid: ${escapeHtml(formatMoney(selectedAnalyticsStudyEntry.collectedCents))}</span>
        <span>Outstanding: ${escapeHtml(formatMoney(selectedAnalyticsStudyEntry.outstandingCents))}</span>
      </div>
      <button class="print-button" type="button" onclick="window.print()">Print patient list</button>
      <table>
        <thead>
          <tr><th>Patient name</th><th>Trace code</th><th>Accession</th><th>Invoice paid</th><th>Date</th></tr>
        </thead>
        <tbody>
          ${rows || '<tr><td colspan="5">No invoices found for this service and period.</td></tr>'}
        </tbody>
      </table>
    </main>
  </body>
</html>`;

    if (writePreviewWindow(preview, html)) {
      setStatusText(`Opened printable patient list for ${selectedAnalyticsStudyEntry.description}`);
    } else {
      preview.close();
      setStatusText("Printable patient list could not be opened");
    }
  }

  function handleDownloadAnalyticsCsv() {
    const rangeLabel =
      financeAnalytics.range === "CUSTOM"
        ? `${analyticsCustomDateRange.startDate || "Start"} to ${analyticsCustomDateRange.endDate || "End"}`
        : analyticsRangeLabels[financeAnalytics.range];
    const rows = [
      ["Report Area", "Item", "Amount", "Count", "Notes"],
      [
        "Overview",
        "Range",
        rangeLabel,
        "",
        "",
      ],
      [
        "Overview",
        "Gross billed",
        (financeAnalytics.summary.grossBilledCents / 100).toFixed(2),
        "",
        "",
      ],
      [
        "Overview",
        "Net due",
        (financeAnalytics.summary.netDueCents / 100).toFixed(2),
        "",
        "",
      ],
      [
        "Overview",
        "Collected",
        (financeAnalytics.summary.collectedCents / 100).toFixed(2),
        "",
        "",
      ],
      [
        "Overview",
        "Expenses",
        (financeAnalytics.summary.expenseCents / 100).toFixed(2),
        "",
        "",
      ],
      [
        "Overview",
        "Net profit",
        (financeAnalytics.summary.netProfitCents / 100).toFixed(2),
        "",
        "",
      ],
      ...financeAnalytics.paymentMix.map((item) => [
        "Payment mix",
        item.method,
        (item.totalCents / 100).toFixed(2),
        String(item.count),
        "",
      ]),
      ...financeAnalytics.payerMix.map((item) => [
        "Payer mix",
        `${item.payerName} (${formatStatusLabel(item.payerType)})`,
        (item.coveredCents / 100).toFixed(2),
        String(item.invoicesCount),
        `Outstanding ${(item.outstandingCents / 100).toFixed(2)}`,
      ]),
      ...financeAnalytics.claimStatus.map((item) => [
        "Claim status",
        formatStatusLabel(item.claimStatus),
        (item.coveredCents / 100).toFixed(2),
        String(item.invoicesCount),
        `Outstanding ${(item.outstandingCents / 100).toFixed(2)}`,
      ]),
      ...financeAnalytics.topServices.map((service) => [
        "Top service",
        service.description,
        (service.revenueCents / 100).toFixed(2),
        String(service.quantity),
        `Invoices ${service.invoicesCount} / Unique patients ${service.distinctPatientsCount} / Completed ${service.completedCount} / Open ${service.openCount}`,
      ]),
      ...financeAnalytics.studyPerformance.flatMap((study) => [
        [
          "Study summary",
          `${study.description} (${study.department})`,
          (study.billedCents / 100).toFixed(2),
          String(study.quantity),
          `Collected ${(study.collectedCents / 100).toFixed(2)} / Outstanding ${(study.outstandingCents / 100).toFixed(2)} / Invoices ${study.invoicesCount} / Growth ${study.growthRatePercent.toFixed(2)}%`,
        ],
        ...study.trend.map((month) => [
          "Study trend",
          `${study.description} - ${month.label}`,
          (month.billedCents / 100).toFixed(2),
          String(month.quantity),
          `Collected ${(month.collectedCents / 100).toFixed(2)} / Outstanding ${(month.outstandingCents / 100).toFixed(2)} / Invoices ${month.invoicesCount}`,
        ]),
      ]),
      ...financeAnalytics.topReferrers.map((referrer) => [
        "Top referrer",
        referrer.doctorName,
        (referrer.referralDueCents / 100).toFixed(2),
        String(referrer.invoicesCount),
        (referrer.billedCents / 100).toFixed(2),
      ]),
      ...financeAnalytics.expenseCategories.map((category) => [
        "Expense category",
        category.category,
        (category.totalCents / 100).toFixed(2),
        String(category.count),
        "",
      ]),
      ...financeAnalytics.userPerformance.map((entry) => [
        "Staff performance",
        entry.actorName,
        (entry.netCents / 100).toFixed(2),
        String(entry.inventoryActions),
        `Collections ${(entry.generatedCents / 100).toFixed(2)} / Expenses ${(entry.lossCents / 100).toFixed(2)}`,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/gu, '""')}"`).join(","),
      )
      .join("\n");
    downloadTextFile(
      csv,
      `medilab-operations-report-${financeAnalytics.range.toLowerCase()}.csv`,
    );
    setStatusText("Operations report CSV downloaded");
  }

  async function handleExpenseSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const amountCents = Math.round(Number(expenseForm.amount || "0") * 100);
    const refundTests = selectedRefundPatient
      ? (patientTestsById.get(selectedRefundPatient.id) ?? [])
      : [];

    if (expenseEntryType === "REFUND" && !selectedRefundPatient) {
      setStatusText("Choose the patient receiving the returned funds first");
      return;
    }

    const payload: ExpenseInput =
      expenseEntryType === "REFUND" && selectedRefundPatient
        ? {
            category: "Patient Refund",
            description: `Refund for ${selectedRefundPatient.traceCode} · ${selectedRefundPatient.firstName} ${selectedRefundPatient.lastName}`,
            amountCents,
            incurredAt: new Date(expenseForm.incurredAt).toISOString(),
            recordedBy: expenseForm.recordedBy,
            notes: [
              expenseForm.description.trim(),
              refundTests.length > 0 ? `Tests: ${refundTests.join(", ")}` : "",
              expenseForm.notes.trim(),
            ]
              .filter(Boolean)
              .join(" · "),
          }
        : {
            category: expenseForm.category,
            description: expenseForm.description,
            amountCents,
            incurredAt: new Date(expenseForm.incurredAt).toISOString(),
            recordedBy: expenseForm.recordedBy,
            notes: expenseForm.notes,
          };

    if (!Number.isFinite(payload.amountCents) || payload.amountCents <= 0) {
      setStatusText("Enter a valid expense amount before saving");
      return;
    }

    try {
      await requestJson("/finance/expenses", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setExpenseForm((current) => ({
        ...current,
        category:
          expenseEntryType === "REFUND" ? "Patient Refund" : current.category,
        description: "",
        amount: "",
        notes: "",
      }));
      if (expenseEntryType === "REFUND") {
        setRefundPatientId("");
        setRefundPatientQuery("");
      }
      triggerWorkflowRefresh("system");
      await loadOperationalData();
      await loadExpenseWorkspace();
      setStatusText(
        expenseEntryType === "REFUND"
          ? "Patient refund recorded and analytics refreshed"
          : "Expense recorded and expenses refreshed",
      );
    } catch {
      setStatusText(
        expenseEntryType === "REFUND"
          ? "Patient refund could not be recorded right now"
          : "Expense could not be recorded right now",
      );
    }
  }

  async function handleDeleteExpense(expenseId: string, description: string) {
    if (!window.confirm(`Delete expense ${description}?`)) {
      return;
    }

    try {
      await requestJson(`/finance/expenses/${expenseId}`, {
        method: "DELETE",
      });
      triggerWorkflowRefresh("system");
      await loadOperationalData();
      await loadExpenseWorkspace();
      setStatusText(`Deleted expense ${description}`);
    } catch (error) {
      setStatusText(
        error instanceof Error
          ? error.message
          : "Expense could not be deleted right now",
      );
    }
  }

  async function handleFacilityLogoChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const normalized = await normalizeFacilityLogo(file);
      setFacilityForm((current) => ({
        ...current,
        logoDataUrl: normalized.dataUrl,
      }));
      setStatusText(
        `${file.name} optimized to ${normalized.width}x${normalized.height} for branded reports`,
      );
    } catch (error) {
      setStatusText(
        error instanceof Error
          ? error.message
          : "Logo upload failed. Try a PNG or JPEG file.",
      );
    } finally {
      event.target.value = "";
    }
  }

  async function handleFacilitySave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const confirmed = window.confirm(
      "Save these facility profile changes to receipts, reports, and other print surfaces?",
    );
    if (!confirmed) {
      setStatusText("Facility profile changes were not saved");
      return;
    }

    try {
      const updatedFacility = await requestJson<FacilityProfile>(
        "/admin/facility",
        {
          method: "PUT",
          body: JSON.stringify(facilityForm),
        },
      );
      setBootstrap((current) => ({
        ...current,
        facility: updatedFacility,
      }));
      setFacilityForm(updatedFacility);
      setStatusText("Facility profile saved");
    } catch {
      setStatusText("Facility profile could not be saved right now");
    }
  }

  async function handleServiceSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const turnaround = buildTurnaroundMinutes(serviceForm);
    if (turnaround.error) {
      setStatusText(turnaround.error);
      return;
    }

    const payload: ServiceInput = {
      code: serviceForm.code,
      name: serviceForm.name,
      kind: serviceForm.kind,
      specimenType: serviceForm.kind === "TEST" ? serviceForm.specimenType : "",
      modality: serviceForm.kind === "IMAGING" ? serviceForm.modality : "",
      priceCents: Number(serviceForm.priceCents),
      tatMinutes: turnaround.totalMinutes,
      isActive: serviceForm.isActive,
    };

    try {
      const path = selectedServiceId
        ? `/admin/services/${selectedServiceId}`
        : "/admin/services";
      const method = selectedServiceId ? "PUT" : "POST";
      await requestJson<CatalogSeedItem>(path, {
        method,
        body: JSON.stringify(payload),
      });
      resetServiceEditor();
      await loadOperationalData();
      setStatusText(
        selectedServiceId
          ? "Service updated and pricing refreshed"
          : "New service added and available for ordering",
      );
    } catch (error) {
      setStatusText(
        error instanceof Error
          ? error.message
          : "Service could not be saved right now",
      );
    }
  }

  function resetReferralDoctorEditor() {
    setSelectedReferralDoctorId("");
    setReferralDoctorForm({
      fullName: "",
      phone: "",
      email: "",
      referralAmount: "0.00",
      isActive: true,
    });
  }

  async function handleReferralDoctorSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const referralAmountCents = parseMoneyInputToCents(
      referralDoctorForm.referralAmount,
    );
    if (
      referralAmountCents === undefined ||
      !Number.isFinite(referralAmountCents) ||
      referralAmountCents < 0
    ) {
      setStatusText("Enter a valid referral amount for this doctor");
      return;
    }

    const payload: ReferralDoctorInput = {
      fullName: referralDoctorForm.fullName,
      phone: referralDoctorForm.phone,
      email: referralDoctorForm.email,
      referralAmountCents,
      isActive: referralDoctorForm.isActive,
    };

    try {
      const path = selectedReferralDoctorId
        ? `/admin/referral-doctors/${selectedReferralDoctorId}`
        : "/admin/referral-doctors";
      const method = selectedReferralDoctorId ? "PUT" : "POST";
      await requestJson<ReferralDoctorSummaryPayload>(path, {
        method,
        body: JSON.stringify(payload),
      });
      resetReferralDoctorEditor();
      await loadOperationalData();
      setStatusText(
        selectedReferralDoctorId
          ? "Referral doctor updated and intake options refreshed"
          : "Referral doctor added and ready for patient registration",
      );
    } catch {
      setStatusText("Referral doctor could not be saved right now");
    }
  }

  async function handleToggleReferralDoctorActive(
    doctor: ReferralDoctorSummaryPayload,
  ) {
    const nextActive = !doctor.isActive;
    const confirmed = window.confirm(
      nextActive
        ? `Reactivate ${doctor.fullName} for new patient referrals?`
        : `Archive ${doctor.fullName}? The doctor will stop appearing in patient registration.`,
    );
    if (!confirmed) {
      return;
    }

    try {
      await requestJson<ReferralDoctorSummaryPayload>(
        `/admin/referral-doctors/${doctor.id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            fullName: doctor.fullName,
            phone: doctor.phone ?? "",
            email: doctor.email ?? "",
            referralAmountCents: doctor.referralAmountCents,
            isActive: nextActive,
          } satisfies ReferralDoctorInput),
        },
      );
      if (selectedReferralDoctorId === doctor.id && !nextActive) {
        resetReferralDoctorEditor();
      }
      if (patientForm.referralDoctorId === doctor.id && !nextActive) {
        setPatientForm((current) => ({ ...current, referralDoctorId: "" }));
      }
      await loadOperationalData();
      setStatusText(
        nextActive
          ? `${doctor.fullName} restored for new referrals`
          : `${doctor.fullName} archived from patient registration`,
      );
    } catch {
      setStatusText("Referral doctor status could not be updated right now");
    }
  }

  async function handleBulkServiceSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!bulkServicePreview.services.length) {
      setStatusText("Paste at least one valid service row before bulk add");
      return;
    }
    const firstBulkError = bulkServicePreview.errors[0];
    if (firstBulkError) {
      setStatusText(firstBulkError);
      return;
    }

    try {
      const payload: BulkServiceInput = {
        services: bulkServicePreview.services.map((entry) => entry.service),
        mode: bulkImportMode,
      };
      const result = await requestJson<BulkServiceImportResponse>(
        "/admin/services/bulk",
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
      );
      if (result.skippedCount === 0) {
        setBulkServiceText("");
        setBulkImportFileName("");
      }
      setBulkImportHistory((current) =>
        [
          {
            importedAt: new Date().toISOString(),
            mode: bulkImportMode,
            sourceLabel: bulkImportFileName || "Pasted rows",
            createdCount: result.createdCount,
            updatedCount: result.updatedCount,
            skippedCount: result.skippedCount,
          },
          ...current,
        ].slice(0, 5),
      );
      await loadOperationalData();
      const summary = [
        result.createdCount > 0 ? `${result.createdCount} created` : null,
        result.updatedCount > 0 ? `${result.updatedCount} updated` : null,
        result.skippedCount > 0 ? `${result.skippedCount} skipped` : null,
      ]
        .filter(Boolean)
        .join(" · ");
      setStatusText(
        summary
          ? `Bulk import complete: ${summary}`
          : "No services were imported",
      );
    } catch {
      setStatusText("Bulk service import could not be completed right now");
    }
  }

  async function handleBulkServiceFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const lowerName = file.name.toLowerCase();
      if (!lowerName.endsWith(".csv") && !lowerName.endsWith(".txt")) {
        throw new Error("Use a .csv or .txt file for bulk service import");
      }

      const content = await file.text();
      setBulkServiceText(content);
      setBulkImportFileName(file.name);
      setStatusText(`Loaded ${file.name} for bulk service review`);
    } catch (error) {
      setStatusText(
        error instanceof Error
          ? error.message
          : "Bulk service file could not be read",
      );
    } finally {
      event.target.value = "";
    }
  }

  function handleBulkTemplateDownload() {
    downloadTextFile(
      [
        "code,name,kind,specimen_or_modality,price_cents,tat_minutes,is_active",
        "LAB-CRP,C-Reactive Protein,TEST,Serum,8500,120,true",
        "IMG-PELVIC,Pelvic Ultrasound,IMAGING,Ultrasound,35000,45,true",
      ].join("\n"),
      "medilab-services-template.csv",
    );
    setStatusText("Bulk services CSV template downloaded");
  }

  function resetServiceEditor() {
    setServiceEditorOpen(false);
    setSelectedServiceId("");
    setServiceForm({
      code: "",
      name: "",
      kind: "TEST",
      specimenType: "Whole Blood",
      modality: "Ultrasound",
      priceCents: "0",
      tatDays: "0",
      tatHours: "1",
      tatMinutes: "0",
      isActive: true,
    });
  }

  function startNewServiceEditor() {
    setServiceEditorOpen(true);
    setSelectedServiceId("");
    setServiceForm({
      code: "",
      name: "",
      kind: "TEST",
      specimenType: "Whole Blood",
      modality: "Ultrasound",
      priceCents: "0",
      tatDays: "0",
      tatHours: "1",
      tatMinutes: "0",
      isActive: true,
    });
  }

  function startEditServiceEditor(serviceId: string) {
    if (!services.some((service) => service.id === serviceId)) {
      setStatusText("This service does not have a database ID and cannot be edited.");
      return;
    }
    setServiceEditorOpen(true);
    setSelectedServiceId(serviceId);
  }

  async function handleToggleServiceActive(service: CatalogSeedItem) {
    if (!service.id) {
      return;
    }

    const nextActive = !(service.isActive ?? true);
    const confirmed = window.confirm(
      nextActive
        ? `Reactivate ${service.name} and make it available for ordering again?`
        : `Archive ${service.name}? It will stop appearing in Reception Intake and active workflow selections.`,
    );
    if (!confirmed) {
      return;
    }

    try {
      await requestJson<CatalogSeedItem>(`/admin/services/${service.id}`, {
        method: "PUT",
        body: JSON.stringify({
          code: service.code,
          name: service.name,
          kind: service.kind,
          specimenType: service.specimenType ?? "",
          modality: service.modality ?? "",
          priceCents: service.priceCents,
          tatMinutes: service.tatMinutes,
          isActive: nextActive,
        } satisfies ServiceInput),
      });
      if (selectedServiceId === service.id && !nextActive) {
        resetServiceEditor();
      }
      await loadOperationalData();
      setStatusText(
        nextActive
          ? `${service.name} reactivated for ordering`
          : `${service.name} archived from active ordering`,
      );
    } catch (error) {
      setStatusText(
        error instanceof Error
          ? error.message
          : "Service status could not be updated right now",
      );
    }
  }

  async function handleDeleteService(service: CatalogSeedItem) {
    if (!service.id) {
      setStatusText("This service cannot be deleted yet.");
      return;
    }

    if (
      !window.confirm(
        `Remove ${service.name} from the catalogue? If it has been used, it will be archived and all historical orders, reports, invoices, and payments will be preserved.`,
      )
    ) {
      return;
    }

    try {
      const result = await requestJson<
        | { action: "ARCHIVED"; linkedOrderItemCount: number }
        | undefined
      >(`/admin/services/${service.id}`, {
        method: "DELETE",
      });
      if (selectedServiceId === service.id) {
        resetServiceEditor();
      }
      await loadOperationalData();
      setStatusText(
        result?.action === "ARCHIVED"
          ? `${service.name} was archived and kept for ${result.linkedOrderItemCount} historical order item(s).`
          : `Unused service ${service.name} was deleted.`,
      );
    } catch (error) {
      setStatusText(
        error instanceof Error
          ? error.message
          : "Service could not be deleted right now",
      );
    }
  }

  function renderServiceTable(
    rows: CatalogSeedItem[],
    emptyMessage: string,
  ) {
    if (rows.length === 0) {
      return <div className="chart-empty audit-log-empty-state">{emptyMessage}</div>;
    }

    return (
      <div className="audit-log-table-shell compact-scroll admin-table-shell">
        <table className="audit-log-table admin-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Type</th>
              <th>Price</th>
              <th>TAT</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((service) => {
              const descriptor =
                service.kind === "IMAGING"
                  ? service.modality || "Imaging"
                  : service.specimenType || "General";

              return (
                <tr key={service.id ?? service.code}>
                  <td>
                    <strong>{service.name}</strong>
                    <div className="table-subtext">
                      {service.code} · {descriptor}
                    </div>
                  </td>
                  <td>{service.kind === "IMAGING" ? "Scan" : "Lab"}</td>
                  <td>{formatMoney(service.priceCents)}</td>
                  <td>{formatTurnaroundMinutes(service.tatMinutes)}</td>
                  <td>
                    <span
                      className={`status-pill${service.isActive === false ? " muted" : " success"}`}
                    >
                      {service.isActive === false ? "Archived" : "Active"}
                    </span>
                  </td>
                  <td>
                    {canManageServices ? (
                      <div className="table-actions compact">
                        <button
                          type="button"
                          className="ghost-action small"
                          onClick={() => startEditServiceEditor(service.id ?? "")}
                          disabled={!service.id}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="ghost-action small"
                          onClick={() => handleToggleServiceActive(service)}
                          disabled={!service.id}
                        >
                          {service.isActive === false ? "Restore" : "Archive"}
                        </button>
                        <button
                          type="button"
                          className="ghost-action small danger"
                          onClick={() => handleDeleteService(service)}
                          disabled={!service.id}
                        >
                          Delete
                        </button>
                      </div>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  async function handleDownloadPdf(reportId: string, title: string) {
    if (!authSession) {
      return;
    }

    try {
      const response = await fetch(`${apiBase}/reports/${reportId}/pdf`, {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("PDF download failed");
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${title.replace(/[^a-z0-9_-]+/giu, "-")}.pdf`;
      anchor.click();
      window.URL.revokeObjectURL(url);
      setStatusText(`Downloaded PDF for ${title}`);
    } catch {
      setStatusText("PDF download failed. Check API connectivity.");
    }
  }

  async function handleQcSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: QcEventInput = {
      module: qcForm.module,
      instrumentName: qcForm.instrumentName,
      analyte: qcForm.analyte,
      controlLevel: qcForm.controlLevel,
      lotNumber: qcForm.lotNumber,
      observedValue: Number(qcForm.observedValue),
      meanValue: Number(qcForm.meanValue),
      standardDeviation: Number(qcForm.standardDeviation),
      expectedRange: qcForm.expectedRange,
      performedBy: qcForm.performedBy,
      notes: qcForm.notes,
      traceCode: qcForm.traceCode,
    };

    try {
      await requestJson("/qc/events", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await loadOperationalData();
      setStatusText("QC event recorded with Westgard evaluation");
    } catch {
      setStatusText(
        "QC event could not be recorded. Retry when the server is available.",
      );
    }
  }

  async function handleInventorySubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    const payload = {
      ...inventoryForm,
      quantity: Number(inventoryForm.quantity),
    };

    try {
      await requestJson("/inventory/transactions", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await loadOperationalData();
      setStatusText("Inventory movement recorded");
      setInventoryForm((current) => ({
        ...current,
        quantity: "1",
        reason: "",
        expiryDate: "",
        preferredVendor: "",
        storageLocation: "",
      }));
    } catch {
      setStatusText(
        "Inventory movement failed. Retry when the server is available.",
      );
    }
  }

  function applyStudyNotificationTemplate(
    template: "ARRIVAL_REMINDER" | "REPORT_READY",
  ) {
    if (!selectedImagingStudy) {
      setStatusText("Choose a sonography study before preparing a patient notice");
      return;
    }

    const schedule =
      selectedImagingStudy.scheduledAt?.slice(0, 16) ??
      notificationForm.scheduledFor;
    const message =
      template === "ARRIVAL_REMINDER"
        ? `Reminder: ${selectedImagingStudy.serviceName} for ${selectedImagingStudy.patientTraceCode} is scheduled${selectedImagingStudy.scheduledAt ? ` on ${formatDate(selectedImagingStudy.scheduledAt)}` : " soon"}. Please arrive 15 minutes early.`
        : `Your ${selectedImagingStudy.serviceName} report for ${selectedImagingStudy.patientTraceCode} is ready for review or collection. Please contact MediLab Nexus if you need assistance.`;

    setNotificationForm((current) => ({
      ...current,
      patientId: selectedImagingStudy.patientId,
      traceCode: selectedImagingStudy.patientTraceCode,
      scheduledFor: template === "ARRIVAL_REMINDER" ? schedule : "",
      message,
    }));
    setStatusText("Notification template prepared");
  }

  async function handleClaimStatusUpdate(
    invoice: InvoiceRecord,
    claimStatus: InvoiceRecord["claimStatus"],
  ) {
    try {
      await requestJson(`/billing/invoices/${invoice.id}/claim`, {
        method: "PATCH",
        body: JSON.stringify({ claimStatus }),
      });
      await loadOperationalData();
      setStatusText(
        `${invoice.traceCode} claim moved to ${formatStatusLabel(claimStatus)}`,
      );
    } catch {
      setStatusText(
        "Claim status update failed. Retry when the server is available.",
      );
    }
  }

  async function handlePaymentSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      ...paymentForm,
      amountCents:
        paymentForm.method === "EMPLOYEE_DISCOUNT"
          ? 0
          : Number(paymentForm.amountCents),
    };
    try {
      const response = await requestJson<{
        payment: { id: string; traceCode: string | null };
        updatedInvoice: { id: string };
      }>("/billing/payments", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setLatestReceipt({
        paymentId: response.payment.id,
        traceCode: response.payment.traceCode ?? paymentForm.traceCode ?? "",
      });
      setLatestInvoiceId(response.updatedInvoice.id);
      await loadOperationalData();
      setStatusText(
        payload.method === "EMPLOYEE_DISCOUNT"
          ? "Employee discount applied"
          : payload.responsibility === "PAYER"
          ? "Payer remittance captured"
          : "Payment captured",
      );
      if (payload.method !== "EMPLOYEE_DISCOUNT") {
        await handlePreviewReceipt(response.payment.id);
      }
    } catch {
      setStatusText(
        "Payment could not be captured. Retry when the server is available.",
      );
    }
  }

  function handlePrepareInvoiceCollection(
    invoice: InvoiceRecord,
    amountCents = invoice.patientBalanceCents,
  ) {
    setPaymentForm((current) => ({
      ...current,
      invoiceId: invoice.id,
      amountCents,
      responsibility: "PATIENT",
      method:
        current.method === "EMPLOYEE_DISCOUNT" ? "CASH" : current.method,
      traceCode: invoice.traceCode,
    }));
    setLatestInvoiceId(invoice.id);
    setActiveNav("billing");
    setStatusText(
      `Prepared ${formatMoney(amountCents)} collection for ${invoice.traceCode}`,
    );
  }

  function handlePreparePayerRemittance(
    invoice: InvoiceRecord,
    amountCents = invoice.payerBalanceCents,
  ) {
    setPaymentForm((current) => ({
      ...current,
      invoiceId: invoice.id,
      amountCents,
      responsibility: "PAYER",
      method: "BANK_TRANSFER",
      reference: invoice.payerName ?? current.reference,
      traceCode: invoice.traceCode,
    }));
    setLatestInvoiceId(invoice.id);
    setActiveNav("billing");
    setStatusText(
      `Prepared ${formatMoney(amountCents)} payer remittance for ${invoice.traceCode}`,
    );
  }

  async function handleNotificationSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    try {
      await requestJson<{ id: string }>("/notifications", {
        method: "POST",
        body: JSON.stringify(notificationForm),
      });
      await loadOperationalData();
      setStatusText(`${notificationForm.channel} notification queued`);
    } catch {
      setStatusText(
        "Notification could not be queued. Retry when the server is available.",
      );
    }
  }

  async function handleBellSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await requestJson<{ id: string }>("/notifications/internal", {
        method: "POST",
        body: JSON.stringify(bellForm),
      });
      const recipient = bellRecipientOptions.find(
        (user) => user.username === bellForm.recipientUsername,
      );
      setBellForm({
        recipientUsername: "",
        message: `You are needed by ${actorName}.`,
      });
      setBellOpen(false);
      setStatusText(
        `Bell alert sent to ${recipient?.displayName ?? bellForm.recipientUsername}`,
      );
    } catch {
      setStatusText("Bell alert could not be sent right now.");
    }
  }

  function dismissIncomingAlert(alertId: string) {
    setIncomingAlerts((current) =>
      current.filter((alert) => alert.id !== alertId),
    );
  }

  async function handleBackupCreate() {
    try {
      const snapshot = await requestJson<BackupRecord>("/admin/backups", {
        method: "POST",
      });
      setBackups((current) => [snapshot, ...current]);
      setSelectedBackupId(snapshot.id);
      setStatusText("Encrypted backup created");
      await loadOperationalData();
    } catch {
      setStatusText(
        "Backup request failed. Retry when the server is available.",
      );
    }
  }

  async function handleBackupExport() {
    if (!selectedBackupId) {
      setStatusText("Select a backup snapshot first");
      return;
    }

    try {
      const response = await fetch(
        `/api/admin/backups/${selectedBackupId}/download`,
        {
          credentials: "include",
        },
      );

      if (!response.ok) {
        let message = `Request failed with status ${response.status}`;
        try {
          const payload = (await response.json()) as { message?: string };
          if (payload.message) {
            message = payload.message;
          }
        } catch {
          // Ignore non-JSON error bodies and use the status fallback.
        }
        throw new Error(message);
      }

      const blob = await response.blob();
      const disposition = response.headers.get("content-disposition") ?? "";
      const fileNameMatch = disposition.match(/filename="([^"]+)"/iu);
      const fileName = fileNameMatch?.[1] ?? "medilab-backup.enc";
      const downloadUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = downloadUrl;
      anchor.download = fileName;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(downloadUrl);

      setStatusText("Backup exported to file");
    } catch (error) {
      setStatusText(
        error instanceof Error ? error.message : "Backup export failed",
      );
    }
  }

  async function handleBackupVerify() {
    if (!selectedBackupId) {
      setStatusText("Select a backup snapshot first");
      return;
    }

    try {
      const verification = await requestJson<{
        label: string;
        collectionCounts: Record<string, number>;
      }>(`/admin/backups/${selectedBackupId}/verify`, { method: "POST" });
      const recordCount = Object.values(verification.collectionCounts).reduce(
        (total, count) => total + count,
        0,
      );
      setStatusText(
        `Backup verified: ${verification.label} (${recordCount} records checked)`,
      );
    } catch (error) {
      setStatusText(
        error instanceof Error ? error.message : "Backup verification failed",
      );
    }
  }

  function handleBackupImportPrompt() {
    backupImportInputRef.current?.click();
  }

  async function handleBackupImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    try {
      const snapshot = await requestJson<BackupRecord>("/admin/backups/import", {
        method: "POST",
        body: JSON.stringify({
          label: file.name.replace(/\.enc$/iu, ""),
          encryptedPayload: await file.text(),
        }),
      });
      setBackups((current) => [snapshot, ...current]);
      setSelectedBackupId(snapshot.id);
      setStatusText("Backup imported and ready to restore");
      await loadOperationalData();
    } catch (error) {
      setStatusText(
        error instanceof Error ? error.message : "Backup import failed",
      );
    }
  }

  async function handleRestoreLatest() {
    if (!selectedBackupId) {
      setStatusText("Select a backup snapshot first");
      return;
    }

    try {
      await requestJson("/admin/restore", {
        method: "POST",
        body: JSON.stringify({ snapshotId: selectedBackupId }),
      });
      await loadOperationalData();
      setStatusText("Backup restored");
    } catch {
      setStatusText(
        "Restore failed. Verify server availability and try again.",
      );
    }
  }

  async function handleUserCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await requestJson("/admin/users", {
        method: "POST",
        body: JSON.stringify(userForm),
      });
      const { username } = userForm;
      setUserForm({
        username: "",
        displayName: "",
        role: "RECEPTION",
        pin: "",
      });
      await loadOperationalData();
      setStatusText(`Account ${username} created`);
    } catch (error) {
      setStatusText(
        error instanceof Error
          ? error.message
          : "User creation failed. Check duplicates or API availability.",
      );
    }
  }

  async function handleRecoverPin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pinRecovery.userId) {
      setStatusText("Choose a user before recovering a PIN");
      return;
    }

    try {
      await requestJson(`/admin/users/${pinRecovery.userId}/rotate-pin`, {
        method: "POST",
        body: JSON.stringify({ newPin: pinRecovery.newPin }),
      });
      setPinRecovery({ userId: "", newPin: "" });
      await loadOperationalData();
      setStatusText("Recovery PIN updated and previous sessions revoked");
    } catch (error) {
      setStatusText(
        error instanceof Error ? error.message : "PIN recovery failed",
      );
    }
  }

  async function handleChangeOwnPin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await requestJson("/auth/change-pin", {
        method: "POST",
        body: JSON.stringify(selfPinChange satisfies ChangeOwnPinInput),
      });
      setSelfPinChange({ currentPin: "", newPin: "" });
      await fetch(`${apiBase}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      setAuthSession(null);
      setAuthReady(true);
      setBellOpen(false);
      setIncomingAlerts([]);
      setStatusText("PIN changed. Sign in with your new PIN.");
    } catch (error) {
      setStatusText(
        error instanceof Error ? error.message : "PIN change failed",
      );
    }
  }

  async function handleOwnProfileSave(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    try {
      const updated = await requestJson<OwnProfilePayload>("/auth/profile", {
        method: "PATCH",
        body: JSON.stringify(ownProfileForm satisfies OwnProfileInput),
      });
      setOwnProfile(updated);
      setOwnProfileForm({
        username: updated.username,
        displayName: updated.displayName,
      });
      setAuthSession((current) =>
        current
          ? {
              ...current,
              user: {
                ...current.user,
                username: updated.username,
                displayName: updated.displayName,
              },
            }
          : current,
      );
      setStatusText("Your account details were updated");
    } catch (error) {
      setStatusText(
        error instanceof Error ? error.message : "Account update failed",
      );
    }
  }

  async function handleToggleUser(userId: string, isActive: boolean) {
    try {
      await requestJson(`/admin/users/${userId}/status`, {
        method: "POST",
        body: JSON.stringify({ isActive }),
      });
      await loadOperationalData();
      setStatusText(isActive ? "User reactivated" : "User deactivated");
    } catch {
      setStatusText("User status update failed");
    }
  }

  async function handleUnlockUser(userId: string) {
    try {
      await requestJson(`/admin/users/${userId}/unlock`, {
        method: "POST",
        body: JSON.stringify({}),
      });
      await loadOperationalData();
      setStatusText("User lockout reset");
    } catch {
      setStatusText("Unlock failed");
    }
  }

  async function handleDeleteUser(userId: string) {
    const user = users.find((entry) => entry.id === userId);
    if (!user) {
      setStatusText("Choose a valid user to delete");
      return;
    }

    if (
      !window.confirm(
        `Delete user ${user.displayName} (${user.username})? This revokes active sessions for that account.`,
      )
    ) {
      return;
    }

    try {
      await requestJson(`/admin/users/${userId}`, {
        method: "DELETE",
      });
      if (pinRecovery.userId === userId) {
        setPinRecovery({ userId: "", newPin: "" });
      }
      await loadOperationalData();
      setStatusText(`Deleted user ${user.username}`);
    } catch (error) {
      setStatusText(
        error instanceof Error ? error.message : "User deletion failed",
      );
    }
  }

  async function handleRunIntegrationDispatch() {
    try {
      const result = await requestJson<IntegrationDispatchRunPayload>(
        "/admin/integrations/run",
        {
          method: "POST",
          body: JSON.stringify({}),
        },
      );
      setSyncStatus(result);
      await loadOperationalData();
      setStatusText(
        `Dispatch cycle processed ${result.processedEvents} outbound record(s) and sent ${result.sentNotifications} notification(s)`,
      );
    } catch {
      setStatusText("Integration dispatch could not be started");
    }
  }

  const dashboardSection = (
    <>
      <section className="dashboard-shell">
        <div className="dashboard-heading-row">
          <div>
            <p className="dashboard-kicker">Operations overview</p>
            <h1>Dashboard</h1>
            <p className="hero-copy">
              Welcome back, {actorName}. Here&apos;s your diagnostic centre overview.
            </p>
          </div>
          <div className="dashboard-status-row">
            <CalendarRangePicker
              value={dashboardDateRange}
              onChange={handleSelectedDateRangeChange}
              defaultMode="single"
              label="Dashboard date"
            />
            <span className={`sync-chip ${syncTone.tone}`}>
              {syncTone.label}
            </span>
            <button
              type="button"
              className="ghost-action small"
              onClick={() => void loadOperationalData()}
            >
              Refresh data
            </button>
          </div>
        </div>

        <section className="dashboard-summary-grid">
          {metrics.map((metric, index) => {
            const selectedValue = dashboardMetricValues[metric.label] ?? metric.value;
            return (
              <article
                key={metric.label}
                className={`dashboard-stat-card accent-${(index % 4) + 1}`}
              >
                <div className="dashboard-stat-top">
                  <div>
                    <span>{dashboardMetricLabels[metric.label] ?? metric.label}</span>
                    <strong>{selectedValue}</strong>
                  </div>
                  <div className="dashboard-stat-icon">
                    {metric.label.slice(0, 2).toUpperCase()}
                  </div>
                </div>
                <p>{metric.note}</p>
              </article>
            );
          })}
        </section>

        {(currentRole === "ADMIN" || currentRole === "MANAGER") && (
          <section className="dashboard-feature-grid">
            <article className="surface-card dashboard-revenue-card">
              <span>Revenue in selected period</span>
              <strong>
                {formatMoney(financeAnalytics.summary.grossBilledCents)}
              </strong>
              <p>
                Outstanding balances: {formatMoney(financeAnalytics.summary.outstandingCents)}
              </p>
            </article>
            <article className="surface-card dashboard-performance-card">
              <div className="section-head compact-head">
                <div>
                  <h3>Performance snapshot</h3>
                  <p>Collections and workflow movement for the selected period.</p>
                </div>
              </div>
              <div className="dashboard-performance-metrics">
                <div className="dashboard-performance-metric">
                  <span>Collections</span>
                  <strong>{formatMoney(dashboardCollectedCents)}</strong>
                </div>
                <div className="dashboard-performance-metric">
                  <span>Transactions</span>
                  <strong>{dashboardTransactionCount}</strong>
                </div>
                <div className="dashboard-performance-metric">
                  <span>Avg. payment</span>
                  <strong>{formatMoney(dashboardAveragePaymentCents)}</strong>
                </div>
                <div className="dashboard-performance-metric">
                  <span>Pending items</span>
                  <strong>{dashboardPendingItems}</strong>
                </div>
              </div>
            </article>
          </section>
        )}

        <section className="dashboard-workstream-grid">
          <article className="surface-card dashboard-workstream-card">
            <div className="dashboard-workstream-head">
              <div>
                <span className="dashboard-workstream-tag">Lab workflow</span>
                <h3>Bench queue</h3>
              </div>
              <span className="dashboard-workstream-total">
                {selectedDateWorkflow.samples.length}
              </span>
            </div>
            <div className="dashboard-workstream-stats">
              <div>
                <span>Awaiting collection</span>
                <strong>{dashboardLabPendingCount}</strong>
              </div>
              <div>
                <span>Active on bench</span>
                <strong>{dashboardLabBenchCount}</strong>
              </div>
            </div>
            <p>Specimen movement, bench load, and result turnaround stay visible here.</p>
            {visibleNavKeys.has("labReports") ? (
              <button
                type="button"
                className="ghost-action small"
                onClick={() => setActiveNav("labReports")}
              >
                Open lab reports
              </button>
            ) : null}
          </article>

          <article className="surface-card dashboard-workstream-card">
            <div className="dashboard-workstream-head">
              <div>
                <span className="dashboard-workstream-tag">Imaging workflow</span>
                <h3>Room flow</h3>
              </div>
              <span className="dashboard-workstream-total">
                {selectedDateWorkflow.imaging.length}
              </span>
            </div>
            <div className="dashboard-workstream-stats">
              <div>
                <span>Scheduled or arrived</span>
                <strong>{dashboardImagingScheduledCount}</strong>
              </div>
              <div>
                <span>Scanning or reported</span>
                <strong>{dashboardImagingActiveCount}</strong>
              </div>
            </div>
            <p>Track study arrivals, room throughput, and reporting handoff from one card.</p>
            {visibleNavKeys.has("sonography") ? (
              <button
                type="button"
                className="ghost-action small"
                onClick={() => setActiveNav("sonography")}
              >
                Open lab worklist
              </button>
            ) : null}
          </article>

          <article className="surface-card dashboard-workstream-card">
            <div className="dashboard-workstream-head">
              <div>
                <span className="dashboard-workstream-tag">Reporting queue</span>
                <h3>Result release</h3>
              </div>
              <span className="dashboard-workstream-total">
                {selectedDateWorkflow.reports.length}
              </span>
            </div>
            <div className="dashboard-workstream-stats">
              <div>
                <span>Draft reports</span>
                <strong>{dashboardReportsDraftCount}</strong>
              </div>
              <div>
                <span>In review</span>
                <strong>{dashboardReportsReviewCount}</strong>
              </div>
              <div>
                <span>Avg. turnaround</span>
                <strong>
                  {dashboardAverageTurnaroundMinutes === null
                    ? "—"
                    : formatTurnaroundMinutes(dashboardAverageTurnaroundMinutes)}
                </strong>
              </div>
              <div>
                <span>Overdue orders</span>
                <strong>{dashboardOverdueOrderCount}</strong>
              </div>
            </div>
            <p>Keep typed lab reports and scan interpretations moving toward final release.</p>
            <div className="dashboard-workstream-actions">
              {visibleNavKeys.has("labReports") ? (
                <button
                  type="button"
                  className="ghost-action small"
                  onClick={() => setActiveNav("labReports")}
                >
                  Lab reports
                </button>
              ) : null}
              {visibleNavKeys.has("scanReports") ? (
                <button
                  type="button"
                  className="ghost-action small"
                  onClick={() => setActiveNav("scanReports")}
                >
                  Scan reports
                </button>
              ) : null}
            </div>
          </article>
        </section>

        <section className="dashboard-lower-grid">
          <article className="surface-card dashboard-actions-card">
            <div className="section-head compact-head">
              <div>
                <h3>Quick actions</h3>
                <p>Jump to the most used pages in this portal.</p>
              </div>
            </div>
            <div className="dashboard-actions-grid">
              {dashboardActionItems.map((action, index) => (
                <button
                  key={action.target}
                  type="button"
                  className={index === 0 ? "primary-action" : "ghost-action"}
                  onClick={() => setActiveNav(action.target)}
                >
                  {action.label}
                </button>
              ))}
            </div>
          </article>

          <article className="surface-card dashboard-activity-card">
            <div className="section-head compact-head">
              <div>
                <h3>Recent activity</h3>
                <p>
                  Latest workflow movement across requests, billing, and
                  reports.
                </p>
              </div>
            </div>
            <div className="dashboard-activity-list">
              {dashboardActivityItems.length === 0 ? (
                <div className="list-row">
                  <span>No recent activity</span>
                  <small>Waiting for new events</small>
                </div>
              ) : null}
              {dashboardActivityItems.map((item) => (
                <article
                  key={item.id}
                  className={`dashboard-activity-item tone-${item.tone}`}
                >
                  <div className="dashboard-activity-badge">
                    {item.label.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <strong>{item.label}</strong>
                    <span>{item.meta}</span>
                    <small>{formatDate(item.occurredAt)}</small>
                  </div>
                </article>
              ))}
            </div>
          </article>
        </section>
      </section>
      {recentCritical.length > 0 ? (
        <section className="alert-banner">
          <strong>Critical values need attention.</strong>
          <span>{recentCritical.map((flag) => flag.title).join(" · ")}</span>
        </section>
      ) : null}

      <section className="content-grid two-wide">
        <article className="surface-card chart-card">
          <div className="section-head">
            <div>
              <h2>Operational flow</h2>
              <p>
                Sonography intake through scan reporting with clear scheduling
                and release checkpoints.
              </p>
            </div>
          </div>
          <div className="workflow-grid">
            {[
              {
                label: "Registrations",
                count: new Set(selectedDateWorkflow.orders.map((order) => order.patientId)).size,
                note: "Patients booked in this period",
              },
              {
                label: "Scheduled scans",
                count: selectedDateWorkflow.imaging.filter(
                  (study) => study.appointmentStatus === "SCHEDULED",
                ).length,
                note: "Waiting for arrival",
              },
              {
                label: "Scanning",
                count: selectedDateWorkflow.imaging.filter(
                  (study) => study.appointmentStatus === "SCANNING",
                ).length,
                note: "On the sonography bench",
              },
              {
                label: "Ready to report",
                count: selectedDateWorkflow.imaging.filter(
                  (study) =>
                    study.appointmentStatus === "REPORTED" ||
                    study.appointmentStatus === "COMPLETED",
                ).length,
                note: "Awaiting radiologist sign-off",
              },
            ].map((step) => (
              <div key={step.label} className="workflow-tile">
                <span>{step.label}</span>
                <strong>{step.count}</strong>
                <p>{step.note}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </>
  );

  const patientRecordsPanel = (
    <article className="surface-card workspace-feature-card">
      <div className="section-head">
        <div>
          <p className="eyebrow">Patient intelligence</p>
          <h2>Patient records</h2>
          <p>
            Review the full diagnostic journey for each patient, including
            ordered tests, imaging history, reports, and billing status.
          </p>
        </div>
        {canDeleteAllPatients ? (
          <div className="inline-actions">
            <button
              type="button"
              className="ghost-action small"
              onClick={() => void handleDeleteAllPatients()}
              disabled={patients.length === 0}
            >
              Delete all patients
            </button>
          </div>
        ) : null}
      </div>
      <div className="inline-form-grid two-up">
        <CalendarRangePicker
          value={patientRecordsDateRange}
          onChange={(range) => {
            setPatientRecordsDateRange(range);
            setPatientRecordsVisibleCount(100);
          }}
          label="Record date range"
        />
        <label>
          <span>Search patient records</span>
          <input
            value={patientRecordsQuery}
            onChange={(event) => {
              setPatientRecordsQuery(event.target.value);
              setPatientRecordsVisibleCount(100);
            }}
            placeholder="Search by trace code, patient name, phone, or ordered test"
          />
        </label>
      </div>
      <div className="workspace-mini-grid bordered-top">
        <div className="workspace-mini-card">
          <span>Total records</span>
          <strong>{patients.length}</strong>
          <p>All patient records in this facility.</p>
        </div>
        <div className="workspace-mini-card">
          <span>Filtered results</span>
          <strong>{filteredPatientRecords.length}</strong>
          <p>Matches for the selected date range and search.</p>
        </div>
        <div className="workspace-mini-card">
          <span>Active orders</span>
          <strong>{workflow.orders.length}</strong>
          <p>Diagnostic requests linked to patient records.</p>
        </div>
        <div className="workspace-mini-card">
          <span>Reports on file</span>
          <strong>{workflow.reports.length}</strong>
          <p>Lab and imaging result documents in the system.</p>
        </div>
      </div>
      <div className="list-stack compact-scroll bordered-top">
        {filteredPatientRecords.length === 0 ? (
          <div className="list-row">
            <span>No patient records match that search.</span>
            <small>Try a trace code, patient name, or test name</small>
          </div>
        ) : null}
        {visiblePatientRecords.map((patient) => {
          const patientTests = patientTestsById.get(patient.id) ?? [];

          return (
            <button
              key={patient.id}
              type="button"
              className="list-row button-row"
              onClick={() => openPatient(patient, "patientRecords")}
            >
              <div>
                <strong>{patient.traceCode}</strong>
                <span>
                  {patient.firstName} {patient.lastName}
                </span>
                <small>
                  {patientTests.length > 0
                    ? patientTests.join(", ")
                    : "No tests or scans ordered yet"}
                </small>
              </div>
              <small>View record</small>
            </button>
          );
        })}
      </div>
      {filteredPatientRecords.length > visiblePatientRecords.length ? (
        <div className="inline-actions bordered-top">
          <button
            type="button"
            className="ghost-action small"
            onClick={() =>
              setPatientRecordsVisibleCount((current) => current + 100)
            }
          >
            Show more patient records (
            {filteredPatientRecords.length - visiblePatientRecords.length}{" "}
            remaining)
          </button>
        </div>
      ) : null}
      {selectedPatient && patientRecordDetailOpen ? (
        <div
          className="patient-record-overlay"
          onClick={() => setPatientRecordDetailOpen(false)}
        >
          <section
            className="patient-record-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="patient-record-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="patient-record-sheet-header">
              <div>
                <h2 id="patient-record-title">Patient record</h2>
                <p>Details, tests, reports and billing</p>
              </div>
              <button
                type="button"
                className="ghost-action"
                onClick={() => setPatientRecordDetailOpen(false)}
              >
                Close
              </button>
            </header>
            <section className="patient-record-details">
              <div className="patient-record-name-row">
                <div>
                  <h3>{selectedPatient.firstName} {selectedPatient.middleName ? `${selectedPatient.middleName} ` : ""}{selectedPatient.lastName}</h3>
                  <span>Trace code {selectedPatient.traceCode}</span>
                </div>
                <span className={`status-pill ${selectedPatientHistorySummary?.outstandingBalanceCents ? "warning" : "success"}`}>
                  {selectedPatientHistorySummary?.outstandingBalanceCents ? "Balance due" : "Paid in full"}
                </span>
              </div>
              <div className="patient-record-detail-grid">
                <div><span>Gender / Age</span><strong>{selectedPatient.gender || "Not recorded"} / {formatPatientAge(selectedPatient.dateOfBirth)}</strong></div>
                <div><span>Date of birth</span><strong>{formatDateOnly(selectedPatient.dateOfBirth)}</strong></div>
                <div><span>Phone</span><strong>{selectedPatient.phone || "Not recorded"}</strong></div>
                <div><span>Location</span><strong>{selectedPatient.location || "Not recorded"}</strong></div>
                <div><span>NHIS no.</span><strong>{selectedPatient.nhisId || "-"}</strong></div>
                <div><span>Allergies / history</span><strong>{[selectedPatient.allergies, selectedPatient.medicalHistory].filter(Boolean).join(" · ") || "None recorded"}</strong></div>
              </div>
              <div className="patient-record-actions">
                {canEditPatientRecords ? (
                  <button
                    type="button"
                    className="ghost-action"
                    onClick={() => {
                      setPatientRecordDraft(buildPatientDraft(selectedPatient));
                      setPatientRecordDetailOpen(false);
                      setIsEditingPatientRecord(true);
                    }}
                  >Edit</button>
                ) : null}
                <button type="button" className="primary-action" onClick={handlePrintPatientRecord}>Print record</button>
                {canDeletePatients ? (
                  <button
                    type="button"
                    className="ghost-action danger"
                    onClick={openPatientDeleteDialog}
                    disabled={isDeletingPatient}
                  >
                    {isDeletingPatient ? "Deleting..." : "Delete"}
                  </button>
                ) : null}
              </div>
            </section>
            <nav className="patient-record-tabs" aria-label="Patient record sections">
              {([
                ["tests", "Tests and reports"],
                ...(canManageFinance ? [["billing", "Billing"] as const] : []),
                ["timeline", "Timeline"],
              ] as const).map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  className={patientRecordActiveTab === tab ? "active" : ""}
                  aria-current={patientRecordActiveTab === tab ? "page" : undefined}
                  onClick={() => setPatientRecordActiveTab(tab)}
                >{label}</button>
              ))}
            </nav>
            <div className="patient-record-tab-content">
              {patientRecordActiveTab === "tests" ? (
                <div className="patient-record-test-list">
                  {selectedPatientOrders.length === 0 ? (
                    <div className="chart-empty">No tests or scans ordered for this patient.</div>
                  ) : selectedPatientOrders.flatMap((order) => {
                    const report = selectedPatientReports.find((entry) => entry.orderId === order.id);
                    const orderItems = order.orderItems?.length
                      ? order.orderItems
                      : order.items.map((serviceName, index) => ({
                          id: `${order.id}-${index}`,
                          serviceName,
                          kind: orderIncludesSonography(order.items)
                            ? "IMAGING" as const
                            : "TEST" as const,
                          status: order.status,
                          createdAt: order.createdAt,
                        }));
                    return orderItems.map((item) => {
                      const reportHistory = report
                        ? reportHistoryById[report.id] ?? []
                        : [];
                      const hasSignedVersion = Boolean(
                        report?.signedAt ||
                          reportHistory.some((entry) => entry.signedAt),
                      );
                      const reportStatus = hasSignedVersion
                        ? "Report ready"
                        : report?.status === "IN_REVIEW"
                          ? "Awaiting sign-off"
                          : report
                            ? "In progress"
                            : ["IN_PROGRESS", "READY_FOR_REVIEW"].includes(item.status)
                              ? "In progress"
                              : "Ordered";
                      const canViewReport = Boolean(
                        report && (hasSignedVersion || canWriteReports),
                      );
                      return (
                      <article key={item.id} className="patient-record-test-card">
                        <div className="patient-record-test-head">
                          <div>
                            <strong>{item.serviceName}</strong>
                            <span>{item.kind === "IMAGING" ? "Scan" : "Lab"} · Ordered {formatDate(item.createdAt)}</span>
                          </div>
                          <span className={`status-pill ${reportStatus === "Report ready" ? "success" : reportStatus === "Awaiting sign-off" ? "warning" : "muted"}`}>{reportStatus}</span>
                        </div>
                        {report ? (
                          <div className="report-history">
                            <h4>Report history</h4>
                            {(reportHistoryById[report.id] ?? []).length ? (
                              (reportHistoryById[report.id] ?? []).map((entry) => {
                                const action = entry.action === "REPORT_UPDATED"
                                  ? "Edited"
                                  : ["REPORT_APPROVED", "REPORT_RELEASED"].includes(entry.action)
                                    ? "Signed off"
                                    : entry.action === "REPORT_AMENDED"
                                      ? "Edited"
                                    : entry.action === "REPORT_PRINTED"
                                      ? "Printed"
                                      : entry.action === "REPORT_SUBMITTED"
                                        ? "Submitted"
                                        : "Draft";
                                return <div className="report-history-entry" key={entry.id}><span><strong>{entry.actorName}</strong> · {formatStatusLabel(entry.actorRole)} · {action}</span><time>{formatDate(entry.createdAt)}</time></div>;
                              })
                            ) : (
                              <div className="report-history-entry"><span>{report.signedBy || "Report author"} · {report.signedAt ? "Signed off" : "Draft"}</span><time>{formatDate(report.signedAt ?? report.createdAt)}</time></div>
                            )}
                          </div>
                        ) : null}
                        <div className="patient-record-report-actions">
                          <button
                            type="button"
                            className="primary-action"
                            disabled={!hasSignedVersion}
                            onClick={() => report && hasSignedVersion && handlePreviewReport(report.id, true)}
                          >Print report</button>
                          <button
                            type="button"
                            className="ghost-action"
                            disabled={!canViewReport}
                            onClick={() => report && canViewReport && handlePreviewReport(report.id)}
                          >View</button>
                        </div>
                        {!hasSignedVersion ? <p className="patient-record-print-note">Print available after sign-off</p> : null}
                      </article>
                    );
                    });
                  })}
                </div>
              ) : null}
              {patientRecordActiveTab === "billing" ? (
                <div className="patient-record-billing-list">
                  {selectedPatientInvoices.length === 0 ? <div className="chart-empty">No invoices recorded for this patient.</div> : null}
                  {selectedPatientInvoices.map((invoice) => {
                    const latestPayment = selectedPatientPayments.find((payment) => payment.invoiceId === invoice.id);
                    return <article key={invoice.id} className="patient-record-invoice-card">
                      <div><strong>Invoice {invoice.id.slice(-8).toUpperCase()}</strong><span>{invoice.accessionNumber} · {formatDate(invoice.createdAt)}</span></div>
                      <div><span>Amount due</span><strong>{formatMoney(invoice.amountDueCents)}</strong></div>
                      <div><span>Amount paid</span><strong>{formatMoney(invoice.amountPaidCents)}</strong></div>
                      <div><span>Balance</span><strong>{formatMoney(invoice.balanceCents)}</strong></div>
                      {latestPayment && canManageFinance ? <button type="button" className="ghost-action" onClick={() => handlePreviewReceipt(latestPayment.id)}>Reprint receipt</button> : null}
                    </article>;
                  })}
                </div>
              ) : null}
              {patientRecordActiveTab === "timeline" ? (
                <div className="timeline-list">
                  {selectedPatientTimeline.length ? selectedPatientTimeline.map((entry) => (
                    <article key={entry.id} className={`timeline-item tone-${entry.tone}`}>
                      <div className="timeline-marker" aria-hidden="true" />
                      <div className="timeline-content"><div className="timeline-head"><strong>{entry.label}</strong><time>{formatDate(entry.occurredAt)}</time></div><span>{entry.detail}</span><small>{entry.meta}</small></div>
                    </article>
                  )) : <div className="chart-empty">No visit history yet.</div>}
                </div>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}
      {patientDeleteDialogOpen && selectedPatient ? (
        <div
          className="patient-delete-overlay"
          onClick={() => {
            if (!isDeletingPatient) {
              setPatientDeleteDialogOpen(false);
            }
          }}
        >
          <section
            className="patient-delete-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="patient-delete-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header>
              <h2 id="patient-delete-title">Delete patient record?</h2>
              <p>
                Patient {selectedPatient.traceCode} and linked orders, samples,
                reports, invoices, receipts, and queued notifications will be
                removed.
              </p>
            </header>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void handleDeletePatient(patientDeleteReason);
              }}
            >
              <label>
                <span>Reason for deletion</span>
                <textarea
                  autoFocus
                  value={patientDeleteReason}
                  onChange={(event) =>
                    setPatientDeleteReason(event.target.value)
                  }
                  placeholder="Enter the reason (3-500 characters)"
                  minLength={3}
                  maxLength={500}
                  rows={4}
                  required
                  disabled={isDeletingPatient}
                />
              </label>
              <small>
                {patientDeleteReason.trim().length}/500 characters (minimum 3)
              </small>
              <div className="patient-delete-actions">
                <button
                  type="button"
                  className="ghost-action"
                  onClick={() => setPatientDeleteDialogOpen(false)}
                  disabled={isDeletingPatient}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ghost-action danger"
                  disabled={
                    isDeletingPatient ||
                    patientDeleteReason.trim().length < 3
                  }
                >
                  {isDeletingPatient ? "Deleting..." : "Confirm deletion"}
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}
      <div className="bordered-top patient-history-panel">
        <div className="section-head">
          <div>
            <h3>Selected patient record</h3>
            <p>
              Review the patient's tests, billing summary, and visit timeline.
            </p>
          </div>
        </div>
        {selectedPatient && selectedPatientHistorySummary ? (
          <div className="list-stack">
            <div className="summary-panel full-width">
              <span>Patient details</span>
              <strong>
                {selectedPatient.firstName}{" "}
                {selectedPatient.middleName
                  ? `${selectedPatient.middleName} `
                  : ""}
                {selectedPatient.lastName}
              </strong>
              <p className="muted-copy">
                {selectedPatient.traceCode} ·{" "}
                {selectedPatient.gender || "Gender not recorded"}
                {selectedPatient.dateOfBirth
                  ? ` · DOB ${selectedPatient.dateOfBirth}`
                  : ""}
                {selectedPatient.location
                  ? ` · ${selectedPatient.location}`
                  : ""}
                {selectedPatient.nhisId
                  ? ` · NHIS ${selectedPatient.nhisId}`
                  : ""}
              </p>
              <p className="muted-copy">
                {selectedPatient.allergies || selectedPatient.medicalHistory
                  ? [selectedPatient.allergies, selectedPatient.medicalHistory]
                      .filter(Boolean)
                      .join(" · ")
                  : "No allergies or medical history recorded yet."}
              </p>
              <div className="inline-actions">
                {canEditPatientRecords ? (
                  <button
                    type="button"
                    className="ghost-action small"
                    onClick={() =>
                      setIsEditingPatientRecord((current) => !current)
                    }
                  >
                    {isEditingPatientRecord ? "Close editor" : "Edit record"}
                  </button>
                ) : null}
                {canDeletePatients ? (
                  <button
                    type="button"
                    className="ghost-action small"
                    onClick={openPatientDeleteDialog}
                    disabled={isDeletingPatient}
                  >
                    {isDeletingPatient ? "Deleting..." : "Delete patient"}
                  </button>
                ) : null}
                <button
                  type="button"
                  className="primary-action small"
                  onClick={handlePrintPatientRecord}
                >
                  Print record
                </button>
              </div>
            </div>
            {canEditPatientRecords && isEditingPatientRecord ? (
              <form
                className="form-grid bordered-top"
                onSubmit={handlePatientRecordUpdate}
              >
                <label>
                  <span>First name</span>
                  <input
                    value={patientRecordDraft.firstName}
                    onChange={(event) =>
                      setPatientRecordDraft((current) => ({
                        ...current,
                        firstName: event.target.value,
                      }))
                    }
                    required
                  />
                </label>
                <label>
                  <span>Middle name</span>
                  <input
                    value={patientRecordDraft.middleName ?? ""}
                    onChange={(event) =>
                      setPatientRecordDraft((current) => ({
                        ...current,
                        middleName: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  <span>Last name</span>
                  <input
                    value={patientRecordDraft.lastName}
                    onChange={(event) =>
                      setPatientRecordDraft((current) => ({
                        ...current,
                        lastName: event.target.value,
                      }))
                    }
                    required
                  />
                </label>
                <label>
                  <span>Trace code</span>
                  <input
                    value={patientRecordDraft.traceCode}
                    onChange={(event) =>
                      setPatientRecordDraft((current) => ({
                        ...current,
                        traceCode: event.target.value.toUpperCase(),
                      }))
                    }
                    required
                  />
                </label>
                <label>
                  <span>Gender</span>
                  <input
                    value={patientRecordDraft.gender ?? ""}
                    onChange={(event) =>
                      setPatientRecordDraft((current) => ({
                        ...current,
                        gender: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  <span>Date of birth</span>
                  <input
                    type="date"
                    value={patientRecordDraft.dateOfBirth ?? ""}
                    onChange={(event) =>
                      setPatientRecordDraft((current) => ({
                        ...current,
                        dateOfBirth: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  <span>Phone</span>
                  <input
                    value={patientRecordDraft.phone}
                    onChange={(event) =>
                      setPatientRecordDraft((current) => ({
                        ...current,
                        phone: event.target.value,
                      }))
                    }
                    required
                  />
                </label>
                <label>
                  <span>Location / Address</span>
                  <input
                    value={patientRecordDraft.location ?? ""}
                    onChange={(event) =>
                      setPatientRecordDraft((current) => ({
                        ...current,
                        location: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  <span>NHIS ID</span>
                  <input
                    value={patientRecordDraft.nhisId ?? ""}
                    onChange={(event) =>
                      setPatientRecordDraft((current) => ({
                        ...current,
                        nhisId: event.target.value,
                      }))
                    }
                  />
                </label>
                <label className="full-width">
                  <span>Allergies</span>
                  <textarea
                    rows={3}
                    value={patientRecordDraft.allergies ?? ""}
                    onChange={(event) =>
                      setPatientRecordDraft((current) => ({
                        ...current,
                        allergies: event.target.value,
                      }))
                    }
                  />
                </label>
                <label className="full-width">
                  <span>Medical history</span>
                  <textarea
                    rows={4}
                    value={patientRecordDraft.medicalHistory ?? ""}
                    onChange={(event) =>
                      setPatientRecordDraft((current) => ({
                        ...current,
                        medicalHistory: event.target.value,
                      }))
                    }
                  />
                </label>
                <div className="full-width inline-actions">
                  <button type="submit">Save patient record</button>
                  <button
                    type="button"
                    className="ghost-action"
                    onClick={() => {
                      setPatientRecordDraft(buildPatientDraft(selectedPatient));
                      setIsEditingPatientRecord(false);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}
            <div className="history-summary-grid">
              <div className="summary-panel">
                <span>Tests and scans</span>
                <strong>
                  {(patientTestsById.get(selectedPatient.id) ?? []).length}
                </strong>
                <p className="muted-copy">
                  {(patientTestsById.get(selectedPatient.id) ?? []).join(
                    ", ",
                  ) || "No tests or scans ordered yet."}
                </p>
              </div>
              <div className="summary-panel">
                <span>Orders</span>
                <strong>{selectedPatientHistorySummary.orderCount}</strong>
                <p className="muted-copy">
                  Requests linked to this patient record.
                </p>
              </div>
              <div className="summary-panel">
                <span>Reports</span>
                <strong>{selectedPatientHistorySummary.reportCount}</strong>
                <p className="muted-copy">
                  Drafted or approved result documents.
                </p>
              </div>
              <div className="summary-panel">
                <span>Outstanding</span>
                <strong>
                  {formatMoney(
                    selectedPatientHistorySummary.outstandingBalanceCents,
                  )}
                </strong>
                <p className="muted-copy">
                  Current unpaid balance across patient invoices.
                </p>
              </div>
            </div>
            <div className="surface-subsection">
              <div className="section-head">
                <div>
                  <h3>Saved reports</h3>
                  <p>Open, print, download, or edit any report already saved for this patient.</p>
                </div>
              </div>
              <div className="list-stack">
                {selectedPatientReports.length === 0 ? (
                  <div className="chart-empty audit-log-empty-state">
                    No saved reports are on file for this patient yet.
                  </div>
                ) : (
                  selectedPatientReports.map((report) => (
                    <div key={`patient-report-${report.id}`} className="report-card-row">
                      <div>
                        <strong>{report.title}</strong>
                        <span>
                          {report.patientTraceCode} · {formatDate(report.signedAt ?? report.createdAt)}
                        </span>
                      </div>
                      <div className="inline-actions">
                        <small className={`status-pill tone-${getOrderTone(report.status)}`}>
                          {formatStatusLabel(report.status)}
                        </small>
                        {canWriteReports ? (
                          <button
                            type="button"
                            className="ghost-action small"
                            onClick={() => void handleEditSavedReport(report.id)}
                          >
                            Edit
                          </button>
                        ) : null}
                        <button
                          type="button"
                          className="ghost-action small"
                          onClick={() => handlePreviewReport(report.id)}
                        >
                          Preview
                        </button>
                        <button
                          type="button"
                          className="primary-action small"
                          onClick={() => handleDownloadPdf(report.id, report.title)}
                        >
                          PDF
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="timeline-list compact-scroll">
              {selectedPatientTimeline.map((entry) => (
                <article
                  key={entry.id}
                  className={`timeline-item tone-${entry.tone}`}
                >
                  <div className="timeline-marker" aria-hidden="true" />
                  <div className="timeline-content">
                    <div className="timeline-head">
                      <strong>{entry.label}</strong>
                      <small>{formatDate(entry.occurredAt)}</small>
                    </div>
                    <span>{entry.detail}</span>
                    <small>{entry.meta}</small>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <p className="section-note">
            Search or open a patient first to review the patient record.
          </p>
        )}
      </div>
      {showPatientIntakeTools ? (
        <div className="bordered-top">
          <div className="section-head">
            <div>
              <h3>Selected patient referral</h3>
              <p>Correct or clear the linked referral doctor after intake.</p>
            </div>
          </div>
          {selectedPatient ? (
            <div className="form-grid">
              <div className="summary-panel full-width">
                <span>Active patient</span>
                <strong>
                  {selectedPatient.traceCode} · {selectedPatient.firstName}{" "}
                  {selectedPatient.lastName}
                </strong>
                <p className="muted-copy">
                  {selectedPatient.referralDoctorName
                    ? `Current referral: ${selectedPatient.referralDoctorName} · ${formatMoney(selectedPatient.referralAmountCents ?? 0)}`
                    : "No referral doctor linked yet."}
                </p>
              </div>
              <label className="full-width">
                <span>Referral doctor</span>
                <select
                  value={selectedPatientReferralDoctorId}
                  onChange={(event) =>
                    setSelectedPatientReferralDoctorId(event.target.value)
                  }
                >
                  <option value="">No referral doctor</option>
                  {availableReferralDoctors.map((doctor) => (
                    <option key={`selected-${doctor.id}`} value={doctor.id}>
                      {doctor.fullName} · {formatMoney(doctor.referralAmountCents)}
                    </option>
                  ))}
                </select>
              </label>
              <div className="full-width action-row">
                <button
                  type="button"
                  onClick={handleSelectedPatientReferralUpdate}
                >
                  Update referral doctor
                </button>
              </div>
            </div>
          ) : (
            <p className="section-note">
              Search or open a patient first to update the linked referral
              doctor.
            </p>
          )}
        </div>
      ) : null}
    </article>
  );

  const patientRecordsSection = (
    <section className="content-grid">
      {patientRecordsPanel}
    </section>
  );

  const patientSection = showPatientIntakeTools ? (
    <section className="patient-intake-screen">
      <article className="surface-card form-card workspace-feature-card">
        <div className="section-head patient-intake-heading">
          <div>
            <h2>New patient</h2>
          </div>
          <span>Patients today: <strong>{bootstrap.metrics.patientsToday}</strong></span>
        </div>
        <form className="form-grid patient-intake-form" onSubmit={handlePatientSubmit}>
          <section className="full-width intake-step-card intake-patient-card">
            <div className="section-head stacked-head">
              <div>
                <h3>Patient details</h3>
              </div>
            </div>
            <div className="intake-step-grid">
              <label>
                <span>First name</span>
                <input
                  value={patientForm.firstName}
                  onChange={(event) =>
                    setPatientForm((current) => ({
                      ...current,
                      firstName: event.target.value,
                    }))
                  }
                  required
                />
              </label>
              <label>
                <span>Last name</span>
                <input
                  value={patientForm.lastName}
                  onChange={(event) =>
                    setPatientForm((current) => ({
                      ...current,
                      lastName: event.target.value,
                    }))
                  }
                  required
                />
              </label>
              <label>
                <span>Phone</span>
                <input
                  type="tel"
                  value={patientForm.phone}
                  onChange={(event) =>
                    setPatientForm((current) => ({
                      ...current,
                      phone: event.target.value,
                    }))
                  }
                  required
                />
              </label>
              <label>
                <span>Gender</span>
                <select
                  value={patientForm.gender}
                  onChange={(event) =>
                    setPatientForm((current) => ({
                      ...current,
                      gender: event.target.value,
                    }))
                  }
                >
                  <option value="">Select</option>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                </select>
              </label>
              <label>
                <span>Date of birth</span>
                <input
                  type="date"
                  value={patientForm.dateOfBirth}
                  onChange={(event) =>
                    setPatientForm((current) => ({
                      ...current,
                      dateOfBirth: event.target.value,
                    }))
                  }
                />
              </label>
              <details className="patient-intake-more-details full-width">
                <summary>
                  More details (address, referral, allergies, trace code)
                </summary>
                <div className="intake-step-grid">
                  <label>
                    <span>Middle name</span>
                    <input
                      value={patientForm.middleName}
                      onChange={(event) =>
                        setPatientForm((current) => ({
                          ...current,
                          middleName: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    <span>Location / Address</span>
                    <input
                      value={patientForm.location}
                      onChange={(event) =>
                        setPatientForm((current) => ({
                          ...current,
                          location: event.target.value,
                        }))
                      }
                      placeholder="Town, district, or patient address"
                    />
                  </label>
                  <label>
                    <span>NHIS number</span>
                    <input
                      value={patientForm.nhisId ?? ""}
                      onChange={(event) =>
                        setPatientForm((current) => ({
                          ...current,
                          nhisId: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    <span>Trace code</span>
                    <input
                      value={patientForm.traceCode}
                      onChange={(event) =>
                        setPatientForm((current) => ({
                          ...current,
                          traceCode: event.target.value.toUpperCase(),
                        }))
                      }
                      placeholder="Leave blank to auto-generate"
                    />
                  </label>
                  <label>
                    <span>Referral</span>
                    <input
                      value={patientForm.referralName}
                      onChange={(event) =>
                        setPatientForm((current) => ({
                          ...current,
                          referralName: event.target.value,
                        }))
                      }
                      placeholder="Referring source or clinician"
                    />
                  </label>
                  <label>
                    <span>Referral amount</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={patientReferralAmount}
                      onChange={(event) =>
                        setPatientReferralAmount(event.target.value)
                      }
                      placeholder="Optional amount"
                    />
                  </label>
                  <label className="full-width">
                    <span>Allergies</span>
                    <textarea
                      rows={2}
                      value={patientForm.allergies}
                      onChange={(event) =>
                        setPatientForm((current) => ({
                          ...current,
                          allergies: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="full-width">
                    <span>Medical history</span>
                    <textarea
                      rows={2}
                      value={patientForm.medicalHistory}
                      onChange={(event) =>
                        setPatientForm((current) => ({
                          ...current,
                          medicalHistory: event.target.value,
                        }))
                      }
                    />
                  </label>
                </div>
              </details>
            </div>
          </section>

          <section className="full-width intake-step-card intake-services-card">
            <div className="section-head intake-card-heading">
              <h3>Services</h3>
              <span className="intake-service-count">
                {sonographyIntakeCatalog.length} available
              </span>
            </div>
            <div className="full-width service-search-panel">
              <label className="full-width">
                <span className="sr-only">Search registered services</span>
                <input
                  value={registrationServiceQuery}
                  onChange={(event) =>
                    setRegistrationServiceQuery(event.target.value)
                  }
                  placeholder="Search ultrasound, echo, pelvic, abdominal..."
                />
              </label>
              <div className="intake-service-filters" role="group" aria-label="Filter services">
                {([
                  { value: "ALL", label: "All" },
                  { value: "ULTRASOUND", label: "Ultrasound" },
                  { value: "ECHO", label: "Echo" },
                  { value: "LAB", label: "Lab" },
                ] as const).map((category) => (
                  <button
                    key={category.value}
                    type="button"
                    className={`pill-filter${registrationServiceCategory === category.value ? " active" : ""}`}
                    aria-pressed={registrationServiceCategory === category.value}
                    onClick={() =>
                      setRegistrationServiceCategory(category.value)
                    }
                  >
                    {category.label}
                  </button>
                ))}
              </div>
              <small className="section-note">
                {registrationServiceQuery.trim()
                  ? `${filteredRegistrationServices.length} registered service(s) match.`
                  : `${filteredRegistrationServices.length} registered service(s) available.`}
              </small>
            </div>
            <div className="service-selection-list full-width">
              {filteredRegistrationServices.map((item) => {
                const value = getCatalogSelectionValue(item);
                const checked = registrationItemIds.includes(value);
                return (
                  <label
                    key={`intake-${item.code}`}
                    className={`service-option-row intake-service-option ${checked ? "selected" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setRegistrationItemIds((current) =>
                          current.includes(value)
                            ? current.filter((entry) => entry !== value)
                            : [...current, value],
                        )
                      }
                    />
                    <div>
                      <strong>{item.name}</strong>
                    </div>
                    <div className="service-option-meta">
                      <strong>{formatMoney(item.priceCents)}</strong>
                    </div>
                  </label>
                );
              })}
            </div>
            {filteredRegistrationServices.length === 0 ? (
              <p className="section-note full-width">
                No registered services match that search yet.
              </p>
            ) : null}
          </section>

          <section className="full-width intake-step-card intake-payment-card">
            <div className="section-head stacked-head">
              <div>
                <h3>Summary</h3>
              </div>
            </div>
            <div className="intake-selected-services" aria-live="polite">
              {selectedRegistrationServices.length > 0 ? (
                selectedRegistrationServices.map((item) => (
                  <div key={`summary-${item.code}`}>
                    <span>{item.name}</span>
                    <span>{formatMoney(item.priceCents)}</span>
                  </div>
                ))
              ) : (
                <p>Select one or more services to see the intake total.</p>
              )}
            </div>
            <div className="intake-total-row">
              <span>Total</span>
              <strong>{formatMoney(registrationTotalCents)}</strong>
            </div>
            {registrationDueCents !== registrationTotalCents ? (
              <div className="intake-due-row">
                <span>Amount due</span>
                <strong>{formatMoney(registrationDueCents)}</strong>
              </div>
            ) : null}
            <div className="intake-step-grid intake-payment-fields">
              <label>
                <span>Payer</span>
                <select
                  value={intakeOrder.payerType}
                  onChange={(event) => {
                    const payerType = event.target.value as OrderInput["payerType"];
                    setIntakeOrder((current) => ({
                      ...current,
                      payerType,
                      insuranceAuthorized: payerType === "SELF_PAY" ? false : current.insuranceAuthorized,
                      insuranceProvider:
                        payerType === "SELF_PAY" ? "" : current.insuranceProvider,
                    }));
                  }}
                >
                  {payerTypes.map((type) => (
                    <option key={`intake-payer-${type}`} value={type}>
                      {formatStatusLabel(type)}
                    </option>
                  ))}
                </select>
              </label>
              {intakeOrder.payerType !== "SELF_PAY" ? (
                <>
                  <label>
                    <span>Payer name</span>
                    <input
                      value={intakeOrder.payerName}
                      onChange={(event) =>
                        setIntakeOrder((current) => ({
                          ...current,
                          payerName: event.target.value,
                          insuranceProvider: event.target.value,
                        }))
                      }
                      placeholder="NHIS, insurer, or corporate sponsor"
                    />
                  </label>
                  <label>
                    <span>Coverage %</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={intakeOrder.payerCoveragePercent}
                      onChange={(event) =>
                        setIntakeOrder((current) => ({
                          ...current,
                          payerCoveragePercent: Number(event.target.value),
                        }))
                      }
                    />
                  </label>
                  <label>
                    <span>Member ID</span>
                    <input
                      value={intakeOrder.payerMemberId}
                      onChange={(event) =>
                        setIntakeOrder((current) => ({
                          ...current,
                          payerMemberId: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    <span>Authorization code</span>
                    <input
                      value={intakeOrder.payerAuthorizationCode}
                      onChange={(event) =>
                        setIntakeOrder((current) => ({
                          ...current,
                          payerAuthorizationCode: event.target.value,
                        }))
                      }
                    />
                  </label>
                </>
              ) : null}
              <label>
                <span>Method</span>
                <select
                  value={intakePayment.method}
                  onChange={(event) => {
                    const method = event.target.value as PaymentInput["method"];
                    setIntakePayment((current) => ({
                      ...current,
                      method,
                      amountCents:
                        method === "EMPLOYEE_DISCOUNT"
                          ? "0"
                          : String(registrationDueCents),
                      reference:
                        method === "EMPLOYEE_DISCOUNT"
                          ? "Employee discount"
                          : current.reference === "Employee discount"
                            ? ""
                            : current.reference,
                    }));
                    setIntakePaymentAmountInput(
                      method === "EMPLOYEE_DISCOUNT"
                        ? "0.00"
                        : formatMoneyInput(registrationDueCents),
                    );
                  }}
                  disabled={!canManageFinance}
                >
                  {paymentMethods.map((method) => (
                    <option key={`intake-${method}`} value={method}>
                      {formatPaymentMethodLabel(method)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Amount received</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={intakePaymentAmountInput}
                  onChange={(event) => {
                    const inputValue = event.target.value;
                    const cents = parseMoneyInputToCents(inputValue);
                    setIntakePaymentAmountInput(inputValue);
                    setIntakePayment((current) => ({
                      ...current,
                      amountCents:
                        cents !== undefined && Number.isFinite(cents)
                          ? String(cents)
                          : "0",
                    }));
                  }}
                  disabled={
                    !canManageFinance ||
                    intakePayment.method === "EMPLOYEE_DISCOUNT"
                  }
                />
              </label>
              {intakePayment.method !== "CASH" ? (
                <label className="full-width">
                  <span>Payment reference</span>
                  <input
                    value={intakePayment.reference}
                    onChange={(event) =>
                      setIntakePayment((current) => ({
                        ...current,
                        reference: event.target.value,
                      }))
                    }
                    disabled={!canManageFinance}
                  />
                </label>
              ) : null}
            </div>
            <div className="intake-register-actions">
              <button
                type="submit"
                className="intake-primary-action"
                value={
                  intakePayment.method === "EMPLOYEE_DISCOUNT"
                    ? "apply-discount"
                    : "print-receipt"
                }
                disabled={
                  isSubmittingPatient ||
                  registrationItemIds.length === 0 ||
                  !canManageFinance ||
                  (intakePayment.method !== "EMPLOYEE_DISCOUNT" &&
                    Number(intakePayment.amountCents) <= 0)
                }
              >
                {intakePayment.method === "EMPLOYEE_DISCOUNT"
                  ? "Register and apply discount"
                  : "Register and print receipt"}
              </button>
              <button
                type="submit"
                className="intake-secondary-action"
                value="register-only"
                disabled={isSubmittingPatient}
              >
                {isSubmittingPatient ? "Saving..." : "Register only"}
              </button>
              {!canManageFinance ? (
                <p className="section-note">
                  Payment capture requires a finance-capable account. You can
                  still register the patient and selected services.
                </p>
              ) : null}
            </div>
          </section>
          {statusText !== "Ready to connect" && statusText !== "Signed out" ? (
            <div className="full-width inline-status-panel intake-status" role="status" aria-live="polite">
              {statusText}
            </div>
          ) : null}
        </form>
      </article>
    </section>
  ) : (
    <section className="content-grid">
      <article className="surface-card">
        <div className="section-head">
          <div>
            <h2>Patients</h2>
            <p>
              Intake tools are not available in this portal. Use Patient
              Records when you need the visit history, billing summary, or
              receipt reprints.
            </p>
          </div>
        </div>
      </article>
    </section>
  );

  const ordersSection = (
    <section className="content-grid admin-workspace-layout">
      <article className="surface-card form-card workspace-form-card">
        <div className="section-head">
          <div>
            <h2>Orders and requests</h2>
            <p>
              Ultrasound-first ordering with slot, sonographer, and prior-study
              context.
            </p>
          </div>
          <span className="patient-chip">
            {selectedPatient?.traceCode ?? "Select patient"}
          </span>
        </div>
        <form className="form-grid" onSubmit={handleOrderSubmit}>
          <label className="full-width">
            <span>Patient</span>
            <select
              value={selectedPatientId}
              onChange={(event) => setSelectedPatientId(event.target.value)}
            >
              <option value="">Choose patient</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.traceCode} · {patient.firstName} {patient.lastName}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Ordered by</span>
            <input
              value={orderForm.orderedBy}
              onChange={(event) =>
                setOrderForm((current) => ({
                  ...current,
                  orderedBy: event.target.value,
                }))
              }
              required
            />
          </label>
          <label>
            <span>Priority</span>
            <select
              value={orderForm.priority}
              onChange={(event) =>
                setOrderForm((current) => ({
                  ...current,
                  priority: event.target.value as OrderInput["priority"],
                }))
              }
            >
              <option value="ROUTINE">Routine</option>
              <option value="URGENT">Urgent</option>
              <option value="STAT">STAT</option>
            </select>
          </label>
          <label>
            <span>Payer type</span>
            <select
              value={orderForm.payerType}
              onChange={(event) =>
                setOrderForm((current) => ({
                  ...current,
                  payerType: event.target.value as OrderInput["payerType"],
                  insuranceAuthorized:
                    event.target.value === "SELF_PAY"
                      ? false
                      : current.insuranceAuthorized,
                  insuranceProvider:
                    event.target.value === "SELF_PAY"
                      ? ""
                      : current.insuranceProvider,
                }))
              }
            >
              {payerTypes.map((type) => (
                <option key={`order-payer-${type}`} value={type}>
                  {formatStatusLabel(type)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Payer name</span>
            <input
              value={orderForm.payerName}
              onChange={(event) =>
                setOrderForm((current) => ({
                  ...current,
                  payerName: event.target.value,
                  insuranceProvider: event.target.value,
                }))
              }
              disabled={orderForm.payerType === "SELF_PAY"}
            />
          </label>
          <label>
            <span>Coverage %</span>
            <input
              type="number"
              min={0}
              max={100}
              value={orderForm.payerCoveragePercent}
              onChange={(event) =>
                setOrderForm((current) => ({
                  ...current,
                  payerCoveragePercent: Number(event.target.value),
                }))
              }
              disabled={orderForm.payerType === "SELF_PAY"}
            />
          </label>
          <label>
            <span>Preferred time</span>
            <input
              type="datetime-local"
              value={orderForm.scheduledFor}
              onChange={(event) =>
                setOrderForm((current) => ({
                  ...current,
                  scheduledFor: event.target.value,
                }))
              }
            />
          </label>
          <label>
            <span>Member ID</span>
            <input
              value={orderForm.payerMemberId}
              onChange={(event) =>
                setOrderForm((current) => ({
                  ...current,
                  payerMemberId: event.target.value,
                }))
              }
              disabled={orderForm.payerType === "SELF_PAY"}
            />
          </label>
          <label>
            <span>Sonographer</span>
            <input
              value={orderForm.sonographerName}
              onChange={(event) =>
                setOrderForm((current) => ({
                  ...current,
                  sonographerName: event.target.value,
                }))
              }
            />
          </label>
          <label>
            <span>Reviewing radiologist</span>
            <input
              value={orderForm.radiologistName}
              onChange={(event) =>
                setOrderForm((current) => ({
                  ...current,
                  radiologistName: event.target.value,
                }))
              }
            />
          </label>
          <label className="full-width">
            <span>Authorization code</span>
            <input
              value={orderForm.payerAuthorizationCode}
              onChange={(event) =>
                setOrderForm((current) => ({
                  ...current,
                  payerAuthorizationCode: event.target.value,
                }))
              }
              disabled={orderForm.payerType === "SELF_PAY"}
            />
          </label>
          <label className="full-width">
            <span>Prior study reference</span>
            <input
              value={orderForm.priorStudyReference}
              onChange={(event) =>
                setOrderForm((current) => ({
                  ...current,
                  priorStudyReference: event.target.value,
                }))
              }
              placeholder="Previous scan date, accession, or external reference"
            />
          </label>
          <label className="full-width inline-toggle">
            <input
              type="checkbox"
              checked={orderForm.insuranceAuthorized}
              onChange={(event) =>
                setOrderForm((current) => ({
                  ...current,
                  insuranceAuthorized: event.target.checked,
                }))
              }
            />
            <span>Pre-authorized insurance</span>
          </label>
          <div className="full-width service-search-panel">
            <label className="full-width">
              <span>Search registered services</span>
              <input
                value={orderServiceQuery}
                onChange={(event) => setOrderServiceQuery(event.target.value)}
                placeholder="Search ultrasound, echo, pelvic, abdominal..."
              />
            </label>
            <small className="section-note">
              {filteredOrderServices.length} registered service(s) match.
            </small>
          </div>
          <div className="service-selection-list full-width">
            {filteredOrderServices.map((item) => {
              const value = getCatalogSelectionValue(item);
              const checked = selectedItemIds.includes(value);
              return (
                <label
                  key={item.code}
                  className={`service-option-row ${checked ? "selected" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setSelectedItemIds((current) =>
                        current.includes(value)
                          ? current.filter((entry) => entry !== value)
                          : [...current, value],
                      )
                    }
                  />
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      {item.department} ·{" "}
                      {item.modality ?? item.specimenType ?? "General"}
                    </span>
                    <small>{item.code}</small>
                  </div>
                  <div className="service-option-meta">
                    <small>{formatMoney(item.priceCents)}</small>
                    <small>{formatTurnaroundMinutes(item.tatMinutes)} TAT</small>
                  </div>
                </label>
              );
            })}
          </div>
          {filteredOrderServices.length === 0 ? (
            <p className="section-note full-width">
              No registered services match that search yet.
            </p>
          ) : null}
          <aside className="summary-panel full-width">
            <div>
              <span>Total cost</span>
              <strong>{formatMoney(totalCents)}</strong>
            </div>
            <button type="submit">Place order</button>
          </aside>
        </form>
      </article>

      <article className="surface-card workspace-table-card">
        <div className="section-head compact-head">
          <div>
            <h2>Request workspace</h2>
            <p>Search, filter, and review the live request stream from one table.</p>
          </div>
        </div>
        <div className="audit-log-toolbar">
          <label className="audit-log-search">
            <span>Search requests</span>
            <input
              value={orderSearchQuery}
              onChange={(event) => setOrderSearchQuery(event.target.value)}
              placeholder="Search trace code, patient, accession, or service"
            />
          </label>
          <div className="study-filter-row audit-log-filter-row">
            <div className="pill-filter-group">
              <button
                type="button"
                className={`pill-filter${selectedOrderStatus === "ALL" ? " active" : ""}`}
                onClick={() => setSelectedOrderStatus("ALL")}
              >
                All statuses
              </button>
              {orderStatusOptions.map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`pill-filter${selectedOrderStatus === status ? " active" : ""}`}
                  onClick={() => setSelectedOrderStatus(status)}
                >
                  {formatStatusLabel(status)}
                </button>
              ))}
            </div>
          </div>
          <div className="audit-log-metrics">
            <div className="metric-mini audit-log-metric">
              <span>Visible requests</span>
              <strong>{filteredOrders.length}</strong>
            </div>
            <div className="metric-mini audit-log-metric">
              <span>Open requests</span>
              <strong>{openOrderCount}</strong>
            </div>
            <div className="metric-mini audit-log-metric">
              <span>Completed</span>
              <strong>{completedOrderCount}</strong>
            </div>
          </div>
        </div>
        {filteredOrders.length === 0 ? (
          <div className="chart-empty audit-log-empty-state">
            No requests match the current filters.
          </div>
        ) : (
          <div className="audit-log-table-shell compact-scroll admin-table-shell">
            <table className="audit-log-table admin-table">
              <thead>
                <tr>
                  <th>Trace Code</th>
                  <th>Patient</th>
                  <th>Accession</th>
                  <th>Services</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.patientTraceCode}</strong>
                    </td>
                    <td>{order.patientName}</td>
                    <td>
                      <span className="admin-table-subcopy">{order.accessionNumber}</span>
                    </td>
                    <td>{order.items.join(", ")}</td>
                    <td>
                      <small
                        className={`status-pill tone-${getOrderTone(order.status)}`}
                      >
                        {formatStatusLabel(order.status)}
                      </small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </section>
  );

  const trackingSection = (
    <section className="content-grid admin-workspace-layout">
      <article className="surface-card form-card workspace-form-card">
        <div className="section-head">
          <div>
            <h2>Specimen handoff</h2>
            <p>Update collection state, capture rejection reasons, and keep a short custody trail.</p>
          </div>
        </div>
        {selectedSample ? (
          <>
            <div className="summary-panel full-width">
              <div>
                <span>Selected specimen</span>
                <strong>
                  {selectedSample.patientTraceCode} · {selectedSample.specimenType}
                </strong>
                <p className="muted-copy">{selectedSample.traceLabel}</p>
                <button
                  type="button"
                  className="ghost-action small"
                  onClick={() => void handlePrintSpecimenLabel()}
                >
                  Print barcode label
                </button>
              </div>
              <small className={`status-pill tone-${getSampleTone(selectedSample.status)}`}>
                {formatStatusLabel(selectedSample.status)}
              </small>
            </div>
            <form className="form-grid" onSubmit={handleSampleSubmit}>
              <label>
                <span>Specimen status</span>
                <select
                  value={sampleForm.status}
                  onChange={(event) =>
                    setSampleForm((current) => ({
                      ...current,
                      status: event.target.value as SampleUpdateInput["status"],
                    }))
                  }
                >
                  {sampleStatuses.map((status) => (
                    <option key={status} value={status}>
                      {formatStatusLabel(status)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Handled by</span>
                <input
                  value={sampleForm.collectedBy}
                  onChange={(event) =>
                    setSampleForm((current) => ({
                      ...current,
                      collectedBy: event.target.value,
                    }))
                  }
                  placeholder="Collector or bench operator"
                />
              </label>
              <label className="full-width">
                <span>Rejection reason</span>
                <input
                  value={sampleForm.rejectionReason}
                  onChange={(event) =>
                    setSampleForm((current) => ({
                      ...current,
                      rejectionReason: event.target.value,
                    }))
                  }
                  placeholder="Required when the specimen is rejected"
                />
              </label>
              <label className="full-width">
                <span>Custody note</span>
                <textarea
                  rows={3}
                  value={sampleForm.note}
                  onChange={(event) =>
                    setSampleForm((current) => ({
                      ...current,
                      note: event.target.value,
                    }))
                  }
                  placeholder="Collector note, storage note, or recollection instruction"
                />
              </label>
              <div className="full-width action-row">
                <button type="submit">Update specimen</button>
              </div>
            </form>
            <div className="bordered-top">
              <div className="section-head compact-head">
                <div>
                  <h3>Custody trail</h3>
                  <p>Most recent handoff events for this specimen.</p>
                </div>
              </div>
              <div className="list-stack compact-scroll">
                {selectedSample.chainOfCustody.length > 0 ? (
                  selectedSample.chainOfCustody.map((entry) => (
                    <div key={`${entry.at}-${entry.action}`} className="list-row">
                      <div>
                        <strong>{formatStatusLabel(entry.action)}</strong>
                        <span>{entry.actor}</span>
                        <small>{entry.note || "No note recorded"}</small>
                      </div>
                      <small>{formatDate(entry.at)}</small>
                    </div>
                  ))
                ) : (
                  <p className="section-note">No custody updates recorded yet.</p>
                )}
              </div>
            </div>
          </>
        ) : (
          <p className="section-note">No specimens are in the workflow yet.</p>
        )}
      </article>

      <article className="surface-card workspace-table-card">
        <div className="section-head compact-head">
          <div>
            <h2>Sample tracking</h2>
            <p>Specimen lifecycle board with rejection, custody, and bench visibility.</p>
          </div>
        </div>
        <div className="audit-log-toolbar">
          <form className="inline-actions" onSubmit={handleSampleBarcodeSubmit}>
            <label className="audit-log-search">
              <span>Scan specimen barcode</span>
              <input
                autoComplete="off"
                value={sampleScanValue}
                onChange={(event) => setSampleScanValue(event.target.value)}
                placeholder="Scan or enter specimen label"
              />
            </label>
            <button type="submit" className="primary-action small">
              Find specimen
            </button>
            <button
              type="button"
              className="ghost-action small"
              onClick={() => setSampleCameraOpen(true)}
            >
              Use camera
            </button>
          </form>
          <label className="audit-log-search">
            <span>Search specimens</span>
            <input
              value={sampleSearchQuery}
              onChange={(event) => setSampleSearchQuery(event.target.value)}
              placeholder="Search trace code, specimen, label, or handler"
            />
          </label>
          <div className="study-filter-row audit-log-filter-row">
            <div className="pill-filter-group">
              <button
                type="button"
                className={`pill-filter${selectedSampleStatus === "ALL" ? " active" : ""}`}
                onClick={() => setSelectedSampleStatus("ALL")}
              >
                All statuses
              </button>
              {sampleStatuses.map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`pill-filter${selectedSampleStatus === status ? " active" : ""}`}
                  onClick={() => setSelectedSampleStatus(status)}
                >
                  {formatStatusLabel(status)}
                </button>
              ))}
            </div>
          </div>
          <div className="audit-log-metrics">
            <div className="metric-mini audit-log-metric">
              <span>Visible specimens</span>
              <strong>{filteredSamples.length}</strong>
            </div>
            <div className="metric-mini audit-log-metric">
              <span>Pending or rejected</span>
              <strong>{pendingSampleCount}</strong>
            </div>
            <div className="metric-mini audit-log-metric">
              <span>Active on bench</span>
              <strong>{activeBenchSampleCount}</strong>
            </div>
          </div>
        </div>
        <div className="admin-split-panels">
          <div className="surface-subpanel">
            <div className="section-head compact-head">
              <div>
                <h3>Lifecycle board</h3>
                <p>Keep the lane view while focusing on the filtered specimens.</p>
              </div>
            </div>
            <div className="workflow-board">
              {specimenBoard.map((lane) => {
                const laneSamples = filteredSamples.filter((sample) =>
                  lane.statuses.includes(sample.status),
                );

                return (
                  <div key={lane.label} className="board-column">
                    <h3>{lane.label}</h3>
                    {laneSamples.length === 0 ? (
                      <p className="section-note">No specimens in this lane.</p>
                    ) : (
                      laneSamples.map((sample) => (
                        <button
                          key={sample.id}
                          type="button"
                          className={`board-card button-row ${
                            selectedSample?.id === sample.id ? "selected-study" : ""
                          }`}
                          onClick={() => setSelectedSampleId(sample.id)}
                        >
                          <div>
                            <strong>{sample.patientTraceCode}</strong>
                            <span>{sample.specimenType}</span>
                            <small>{sample.traceLabel}</small>
                          </div>
                          <small
                            className={`status-pill tone-${getSampleTone(sample.status)}`}
                          >
                            {formatStatusLabel(sample.status)}
                          </small>
                        </button>
                      ))
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="surface-subpanel">
            <div className="section-head compact-head">
              <div>
                <h3>Specimen directory</h3>
                <p>Open any specimen directly into the handoff form.</p>
              </div>
            </div>
            {filteredSamples.length === 0 ? (
              <div className="chart-empty audit-log-empty-state">
                No specimens match the current filters.
              </div>
            ) : (
              <div className="audit-log-table-shell compact-scroll admin-table-shell">
                <table className="audit-log-table admin-table">
                  <thead>
                    <tr>
                      <th>Trace Code</th>
                      <th>Specimen</th>
                      <th>Label</th>
                      <th>Status</th>
                      <th>Handled By</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSamples.map((sample) => (
                      <tr key={sample.id}>
                        <td>
                          <strong>{sample.patientTraceCode}</strong>
                        </td>
                        <td>{sample.specimenType}</td>
                        <td>{sample.traceLabel}</td>
                        <td>
                          <small className={`status-pill tone-${getSampleTone(sample.status)}`}>
                            {formatStatusLabel(sample.status)}
                          </small>
                        </td>
                        <td>{sample.collectedBy || "Unassigned"}</td>
                        <td>
                          <div className="inline-actions admin-table-actions">
                            <button
                              type="button"
                              className="ghost-action small"
                              onClick={() => setSelectedSampleId(sample.id)}
                            >
                              {selectedSample?.id === sample.id ? "Open" : "Select"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </article>
      <SpecimenBarcodeScanner
        open={sampleCameraOpen}
        onClose={() => setSampleCameraOpen(false)}
        onDetected={selectSampleByBarcode}
      />
    </section>
  );

  const sonographySection = (
    <section className="content-grid two-wide">
      <article className="surface-card workspace-feature-card">
        <div className="section-head">
          <div>
            <p className="eyebrow">Diagnostic results</p>
            <h2>Lab Worklist</h2>
            <p>
              Patients with orders in the selected date window remain here until their report is printed.
            </p>
          </div>
          <CalendarRangePicker
            value={dashboardDateRange}
            onChange={handleSelectedDateRangeChange}
            label="Worklist date range"
          />
        </div>
        <div className="history-summary-grid sonography-summary-grid">
          <div className="summary-panel">
            <span>Waiting for report</span>
            <strong>{waitingResultOrders.filter(({ report }) => !report).length}</strong>
            <p className="muted-copy">Orders without a saved report.</p>
          </div>
          <div className="summary-panel">
            <span>Saved, awaiting print</span>
            <strong>{waitingResultOrders.filter(({ report }) => Boolean(report)).length}</strong>
            <p className="muted-copy">Reports remain until printing is confirmed.</p>
          </div>
          <div className="summary-panel">
            <span>Orders in period</span>
            <strong>{selectedDateWorkflow.orders.length}</strong>
            <p className="muted-copy">All diagnostic services in the selected window.</p>
          </div>
        </div>
        <div className="list-stack">
          {waitingResultOrders.length === 0 ? (
            <div className="chart-empty audit-log-empty-state">
              No patients are waiting for results in the selected date range.
            </div>
          ) : null}
          {waitingResultOrders.map(({ order, report }) => (
            <div key={order.id} className="report-card-row">
              <div>
                <strong>{order.patientTraceCode} · {order.patientName}</strong>
                <span>{order.accessionNumber} · {order.items.join(", ")}</span>
                <small>
                  {report ? `${report.title} · ${formatStatusLabel(report.status)}` : "Awaiting report"}
                  {` · ${formatDate(order.createdAt)}`}
                </small>
              </div>
              <div className="inline-actions">
                <small className={`status-pill tone-${getOrderTone(report?.status ?? "REGISTERED")}`}>
                  {report ? formatStatusLabel(report.status) : "Waiting"}
                </small>
                {report ? (
                  <>
                    <button type="button" className="ghost-action small" onClick={() => handlePreviewReport(report.id)}>
                      Preview
                    </button>
                    {canWriteReports ? (
                      <button type="button" className="ghost-action small" onClick={() => void handleEditSavedReport(report.id)}>
                        Edit
                      </button>
                    ) : null}
                    <button type="button" className="primary-action small" onClick={() => handlePreviewReport(report.id, true)}>
                      Print
                    </button>
                  </>
                ) : canWriteReports ? (
                  <button type="button" className="primary-action small" onClick={() => openReportDraftForOrder(order.id)}>
                    Prepare report
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </article>

      <article className="surface-card form-card workspace-feature-card">
        <div className="section-head">
          <div>
            <p className="eyebrow">Study handoff</p>
            <h2>Imaging desk</h2>
            <p>
              Assign staff, confirm the appointment slot, and hand the study off
              to the reporting queue.
            </p>
          </div>
        </div>
        {selectedImagingStudy ? (
          <form className="form-grid" onSubmit={handleSonographyDeskSubmit}>
            <div className="summary-panel full-width">
              <span>Active study</span>
              <strong>
                {selectedImagingStudy.patientTraceCode} ·{" "}
                {selectedImagingStudy.serviceName}
              </strong>
              <p className="muted-copy">
                {selectedImagingStudy.patientName}
                {selectedImagingStudy.sonographerName
                  ? ` · ${selectedImagingStudy.sonographerName}`
                  : " · Sonographer not assigned yet"}
              </p>
            </div>
            <label>
              <span>Appointment status</span>
              <select
                value={sonographyDeskForm.appointmentStatus}
                onChange={(event) =>
                  setSonographyDeskForm((current) => ({
                    ...current,
                    appointmentStatus: event.target
                      .value as ImagingStudyUpdateInput["appointmentStatus"],
                  }))
                }
              >
                {appointmentStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Scan slot</span>
              <input
                type="datetime-local"
                value={sonographyDeskForm.scheduledAt}
                onChange={(event) =>
                  setSonographyDeskForm((current) => ({
                    ...current,
                    scheduledAt: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              <span>Sonographer</span>
              <input
                value={sonographyDeskForm.sonographerName}
                onChange={(event) =>
                  setSonographyDeskForm((current) => ({
                    ...current,
                    sonographerName: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              <span>Radiologist</span>
              <input
                value={sonographyDeskForm.radiologistName}
                onChange={(event) =>
                  setSonographyDeskForm((current) => ({
                    ...current,
                    radiologistName: event.target.value,
                  }))
                }
              />
            </label>
            <label className="full-width">
              <span>Prior study reference</span>
              <input
                value={sonographyDeskForm.priorStudyReference}
                onChange={(event) =>
                  setSonographyDeskForm((current) => ({
                    ...current,
                    priorStudyReference: event.target.value,
                  }))
                }
                placeholder="Last scan accession, external PACS id, or comparison note"
              />
            </label>
            <label className="full-width inline-toggle">
              <input
                type="checkbox"
                checked={sonographyDeskForm.criticalFlag}
                onChange={(event) =>
                  setSonographyDeskForm((current) => ({
                    ...current,
                    criticalFlag: event.target.checked,
                  }))
                }
              />
              <span>Flag this study for urgent scan report follow-up</span>
            </label>
            <div className="full-width action-row">
              <button type="submit">Save scan desk update</button>
              <button
                type="button"
                className="ghost-action"
                onClick={openUltrasoundReportDraft}
              >
                Open imaging report draft
              </button>
            </div>
          </form>
        ) : (
          <p className="section-note">
            Select an imaging study from the worklist to assign staff and
            slot time.
          </p>
        )}
        <div className="bordered-top">
          <div className="section-head">
            <div>
              <h3>Patient notice</h3>
              <p>
                Queue WhatsApp, SMS, or email updates straight from the imaging
                desk.
              </p>
            </div>
          </div>
          <div className="inline-actions template-action-row">
            <button
              type="button"
              className="ghost-action small"
              onClick={() => applyStudyNotificationTemplate("ARRIVAL_REMINDER")}
            >
              Arrival reminder
            </button>
            <button
              type="button"
              className="ghost-action small"
              onClick={() => applyStudyNotificationTemplate("REPORT_READY")}
            >
              Report ready notice
            </button>
          </div>
          <form className="form-grid" onSubmit={handleNotificationSubmit}>
            <label>
              <span>Recipient</span>
              <input
                value={notificationForm.recipient}
                onChange={(event) =>
                  setNotificationForm((current) => ({
                    ...current,
                    recipient: event.target.value,
                  }))
                }
                disabled={!canQueueNotifications}
              />
            </label>
            <label>
              <span>Channel</span>
              <select
                value={notificationForm.channel}
                onChange={(event) =>
                  setNotificationForm((current) => ({
                    ...current,
                    channel: event.target.value as NotificationInput["channel"],
                  }))
                }
                disabled={!canQueueNotifications}
              >
                {externalNotificationChannels.map((channel) => (
                  <option key={channel} value={channel}>
                    {channel}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Trace Code</span>
              <input
                value={notificationForm.traceCode}
                onChange={(event) =>
                  setNotificationForm((current) => ({
                    ...current,
                    traceCode: event.target.value,
                  }))
                }
                disabled={!canQueueNotifications}
              />
            </label>
            <label>
              <span>Schedule</span>
              <input
                type="datetime-local"
                value={notificationForm.scheduledFor}
                onChange={(event) =>
                  setNotificationForm((current) => ({
                    ...current,
                    scheduledFor: event.target.value,
                  }))
                }
                disabled={!canQueueNotifications}
              />
            </label>
            <label className="full-width">
              <span>Message</span>
              <textarea
                rows={4}
                value={notificationForm.message}
                onChange={(event) =>
                  setNotificationForm((current) => ({
                    ...current,
                    message: event.target.value,
                  }))
                }
                disabled={!canQueueNotifications}
              />
            </label>
            <div className="full-width action-row">
              <button type="submit" disabled={!canQueueNotifications}>
                Queue notification
              </button>
            </div>
          </form>
        </div>
      </article>
    </section>
  );

  const scanReportsSection =
    reportWorkspaceRedesignEnabled &&
    canWriteReports &&
    !isLabReportWorkspace ? (
    <section className="report-workspace-shell" aria-label="Scan report workspace">
      <aside className="report-workspace-queue surface-card">
        <label>
          <span>Search waiting scan reports</span>
          <input
            type="search"
            value={reportQueueQuery}
            onChange={(event) => setReportQueueQuery(event.target.value)}
            placeholder="Name, trace code, or service"
          />
        </label>
        <p className="report-workspace-queue-count">
          Waiting for a report ({reportWorkspaceQueueOrders.length})
        </p>
        <div
          className="report-workspace-queue-list"
          role="group"
          aria-label="Waiting scan reports"
        >
          {reportWorkspaceQueueOrders
            .filter((order) => {
              const patient = patients.find(
                (entry) => entry.id === order.patientId,
              );
              const searchText = [
                order.patientName,
                order.patientTraceCode,
                ...order.items,
              ]
                .join(" ")
                .toLowerCase();
              const query = reportQueueQuery.trim().toLowerCase();
              return (
                patient &&
                (!query || searchText.includes(query))
              );
            })
            .map((order) => {
              const patient = patients.find(
                (entry) => entry.id === order.patientId,
              );
              if (!patient) {
                return null;
              }
              const serviceName = order.items.join(", ") || "Scan";
              const isSelected = order.id === reportForm.orderId;
              return (
                <button
                  key={order.id}
                  type="button"
                  className={`report-workspace-queue-item${isSelected ? " is-selected" : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    const existingReport = workflow.reports.find(
                      (report) => report.orderId === order.id,
                    );
                    if (existingReport) {
                      void handleEditSavedReport(existingReport.id);
                      return;
                    }
                    setSelectedPatientId(patient.id);
                    setReportForm((current) => ({
                      ...current,
                      patientId: patient.id,
                      orderId: order.id,
                      title: `${serviceName} Report`,
                      summary: serviceName,
                      medicalHistory: "",
                      findings: "",
                      impression: "",
                      signedBy: actorName,
                      status: "DRAFT",
                      templateKind: resolveUltrasoundTemplate(serviceName),
                      criticalFlag: false,
                      imagePaths: [],
                    }));
                    setReportImagePathsText("");
                    setReportTemplateName("");
                    setShowReportTemplateName(false);
                    setSelectedReportTemplateId("");
                    setEditingReportId("");
                  }}
                >
                  <strong>{order.patientName}</strong>
                  <span>{order.patientTraceCode} · {serviceName}</span>
                </button>
              );
            })}
          {reportWorkspaceQueueOrders.length === 0 ? (
            <p className="report-workspace-empty">No scan reports are waiting.</p>
          ) : null}
        </div>
      </aside>

      <article className="report-workspace-editor surface-card">
        {selectedReportOrder && selectedReportPatient ? (
          <form
            className="report-workspace-form"
            onSubmit={handleReportSubmit}
          >
            <header className="report-workspace-header">
              <div>
                <h2>
                  {selectedReportPatient.firstName}{" "}
                  {selectedReportPatient.middleName ?? ""}{" "}
                  {selectedReportPatient.lastName}
                </h2>
                <p>
                  {selectedReportPatient.traceCode} ·{" "}
                  {selectedReportPatient.gender || "Sex not recorded"} ·{" "}
                  {formatPatientAge(selectedReportPatient.dateOfBirth)} ·{" "}
                  {selectedReportOrder.items.join(", ") || "Scan"}
                </p>
              </div>
              <ol
                className="report-workflow-steps"
                aria-label="Report workflow status"
              >
                {reportStatuses.map((status) => (
                  <li
                    key={status}
                    className={
                      reportForm.status === status ? "is-current" : undefined
                    }
                    aria-current={
                      reportForm.status === status ? "step" : undefined
                    }
                  >
                    {formatStatusLabel(status)}
                  </li>
                ))}
              </ol>
            </header>

            <div className="report-workspace-template-row">
              <label>
                <span>Template</span>
                <select
                  value={selectedReportTemplateId}
                  onChange={(event) => {
                    const templateId = event.target.value;
                    setSelectedReportTemplateId(templateId);
                    const template = visibleSavedReportTemplates.find(
                      (entry) => entry.id === templateId,
                    );
                    if (template) {
                      applyReportTemplate(template);
                    }
                  }}
                  disabled={!canWriteReports}
                >
                  <option value="">Choose a saved template</option>
                  {visibleSavedReportTemplates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </label>
              <details className="report-template-options">
                <summary>Template options</summary>
                <div className="report-template-options-menu">
                  <button
                    type="button"
                    onClick={() => setShowReportTemplateName(true)}
                    disabled={!canWriteReports}
                  >
                    Save as template
                  </button>
                  <button
                    type="button"
                    onClick={() => reportTemplateFileInputRef.current?.click()}
                    disabled={!canWriteReports}
                  >
                    Import Word or PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleExportCurrentTemplateDocument()}
                    disabled={!canWriteReports}
                  >
                    Export DOCX
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteReportTemplate()}
                    disabled={!canWriteReports || !selectedSavedReportTemplate}
                  >
                    Delete template
                  </button>
                </div>
              </details>
              <input
                ref={reportTemplateFileInputRef}
                type="file"
                accept=".pdf,.docx,.html,.htm,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/html,text/plain"
                className="sr-only"
                onChange={(event) => void handleImportReportTemplateFile(event)}
                disabled={!canWriteReports}
              />
            </div>

            {showReportTemplateName ? (
              <div className="report-template-name-row">
                <label>
                  <span>Template name</span>
                  <input
                    value={reportTemplateName}
                    onChange={(event) =>
                      setReportTemplateName(event.target.value)
                    }
                    autoFocus
                    disabled={!canWriteReports}
                  />
                </label>
                <button
                  type="button"
                  className="primary-action"
                  onClick={() => void handleSaveReportTemplate()}
                  disabled={!canWriteReports}
                >
                  Save template
                </button>
              </div>
            ) : null}

            <Suspense fallback={<RichTextEditorFallback label="Report findings" />}>
              <RichTextEditor
                label="Report findings"
                value={reportForm.findings}
                onChange={(value) =>
                  setReportForm((current) => ({
                    ...current,
                    findings: value,
                  }))
                }
                placeholder="Enter scan findings and impression."
                disabled={!canWriteReports}
                documentMode
                toolbarMode="scan-report"
              />
            </Suspense>

            <footer className="report-workspace-footer">
              <div className="report-workspace-footer-meta">
                <label className="inline-toggle">
                  <input
                    type="checkbox"
                    checked={reportForm.criticalFlag}
                    onChange={(event) =>
                      setReportForm((current) => ({
                        ...current,
                        criticalFlag: event.target.checked,
                      }))
                    }
                    disabled={!canWriteReports}
                  />
                  <span>Critical result, notify clinician</span>
                </label>
                <span className="report-signed-by">
                  Signed by <strong>{actorName}</strong>
                </span>
              </div>
              <div className="report-workspace-actions">
                <button
                  type="button"
                  className="ghost-action"
                  onClick={() => void handlePreviewDraftReport()}
                  disabled={!canWriteReports}
                >
                  Preview
                </button>
                <button
                  type="submit"
                  value="DRAFT"
                  className="ghost-action"
                  disabled={!canWriteReports}
                >
                  Save draft
                </button>
                <button
                  type="submit"
                  value="IN_REVIEW"
                  className="primary-action"
                  disabled={!canWriteReports}
                >
                  Send for review
                </button>
              </div>
            </footer>
          </form>
        ) : (
          <div className="report-workspace-empty-state">
            <h2>Select a patient</h2>
            <p>Choose a waiting scan report to load its order and start reporting.</p>
          </div>
        )}
      </article>
    </section>
  ) : (
    <section className="content-grid">
      {canWriteReports ? (
        <article className="surface-card form-card report-compose-card workspace-feature-card">
          <div className="section-head">
            <div>
              <p className="eyebrow">Reporting workspace</p>
              <h2>{isLabReportWorkspace ? "Lab Reports" : "Scan Reports"}</h2>
              <p>
                {isLabReportWorkspace
                  ? "Type patient lab reports, preview them, and release a clean printable result."
                  : "Single-sheet scan reporting with a dedicated worksheet for echocardiography and printable previews."}
              </p>
            </div>
          </div>
          <div className="workspace-mini-grid bordered-top report-workspace-grid">
            <div className="workspace-mini-card">
              <span>Patients in queue</span>
              <strong>{filteredReportPatients.length}</strong>
              <p>Patients available for report preparation from this workspace.</p>
            </div>
            <div className="workspace-mini-card">
              <span>Reports on file</span>
              <strong>{workflow.reports.length}</strong>
              <p>Existing result documents already saved in the system.</p>
            </div>
            <div className="workspace-mini-card">
              <span>Saved templates</span>
              <strong>{visibleSavedReportTemplates.length}</strong>
              <p>Reusable report layouts for faster diagnostic reporting.</p>
            </div>
          </div>
          <form className="form-grid" onSubmit={handleReportSubmit}>
            {editingReportId ? (
              <div className="summary-panel full-width">
                <span>Editing saved report</span>
                <strong>{reportForm.title}</strong>
                <p className="muted-copy">
                  This saved report will be updated in the patient record and remain printable whenever the patient returns.
                </p>
              </div>
            ) : null}
            <label className="full-width">
              <span>Search patient or trace code</span>
              <div className="report-patient-search">
                <input
                  value={reportPatientQuery}
                  onChange={(event) => {
                    setReportPatientQuery(event.target.value);
                    if (!event.target.value.trim()) {
                      setReportForm((current) => ({
                        ...current,
                        patientId: "",
                        orderId: "",
                      }));
                    }
                  }}
                  placeholder="Search by patient name or trace code"
                  disabled={!canWriteReports}
                  aria-controls="report-patient-results"
                  aria-expanded={Boolean(reportPatientQuery.trim())}
                />
                {reportPatientQuery.trim() ? (
                  <div
                    id="report-patient-results"
                    className="report-patient-results"
                    role="listbox"
                  >
                    {filteredReportPatients.length > 0 ? (
                      filteredReportPatients.map((patient) => (
                        <button
                          key={`report-patient-${patient.id}`}
                          type="button"
                          className="report-patient-result"
                          onClick={() => {
                            setSelectedPatientId(patient.id);
                            setReportForm((current) => ({
                              ...current,
                              patientId: patient.id,
                              orderId: "",
                            }));
                            setReportPatientQuery(
                              `${patient.traceCode} · ${[
                                patient.firstName,
                                patient.middleName ?? "",
                                patient.lastName,
                              ]
                                .filter(Boolean)
                                .join(" ")}`,
                            );
                          }}
                        >
                          <strong>
                            {[
                              patient.firstName,
                              patient.middleName ?? "",
                              patient.lastName,
                            ]
                              .filter(Boolean)
                              .join(" ")}
                          </strong>
                          <span>{patient.traceCode}</span>
                        </button>
                      ))
                    ) : (
                      <div className="report-patient-empty">
                        No reportable patient matches found.
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            </label>
            <label>
              <span>Patient</span>
              <select
                value={reportForm.patientId}
                onChange={(event) => {
                  const nextPatient = patients.find(
                    (patient) => patient.id === event.target.value,
                  );

                  setReportForm((current) => ({
                    ...current,
                    patientId: event.target.value,
                  }));
                  setReportPatientQuery(
                    nextPatient
                      ? `${nextPatient.traceCode} · ${nextPatient.firstName} ${nextPatient.lastName}`
                      : "",
                  );
                }}
                disabled={!canWriteReports}
              >
                <option value="">Select patient</option>
                {filteredReportPatients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.traceCode} · {patient.firstName} {patient.lastName}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Order</span>
              <select
                value={reportForm.orderId}
                onChange={(event) =>
                  setReportForm((current) => ({
                    ...current,
                    orderId: event.target.value,
                  }))
                }
                disabled={!canWriteReports}
              >
                <option value="">Select order</option>
                {reportOrdersForSelectedPatient.map((order) => (
                  <option key={order.id} value={order.id}>
                    {order.patientTraceCode} · {order.accessionNumber} ·{" "}
                    {order.items.join(", ")}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Template</span>
              <select
                value={reportForm.templateKind}
                onChange={(event) =>
                  setReportForm((current) => ({
                    ...current,
                    templateKind: event.target
                      .value as ReportInput["templateKind"],
                  }))
                }
                disabled={!canWriteReports}
              >
                {visibleReportTemplateKinds.map((templateKind) => (
                  <option key={templateKind} value={templateKind}>
                    {reportTemplateLabels[templateKind]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Saved template</span>
              <select
                value={selectedReportTemplateId}
                onChange={(event) =>
                  setSelectedReportTemplateId(event.target.value)
                }
                disabled={!canWriteReports}
              >
                <option value="">Choose saved template</option>
                {visibleSavedReportTemplates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name} · {reportTemplateLabels[template.templateKind]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Template name</span>
              <input
                value={reportTemplateName}
                onChange={(event) => setReportTemplateName(event.target.value)}
                placeholder="Abdominal normal study"
                disabled={!canWriteReports}
              />
            </label>
            <div className="summary-panel full-width template-library-panel">
              <div className="template-library-copy">
                <span className="eyebrow">Reusable templates</span>
                <strong>
                  {isLabReportWorkspace
                    ? "Save a lab report document template and load it any time"
                    : "Save a scan report document template and load it any time"}
                </strong>
                <p>
                  Load a saved template, import a Word or PDF template from your device, or save the current report document for reuse.
                </p>
              </div>
              <input
                ref={reportTemplateFileInputRef}
                type="file"
                accept=".pdf,.docx,.html,.htm,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/html,text/plain"
                className="sr-only"
                onChange={(event) => void handleImportReportTemplateFile(event)}
                disabled={!canWriteReports}
              />
              <div className="template-library-actions">
                <button
                  type="button"
                  className="ghost-action small"
                  onClick={() =>
                    selectedSavedReportTemplate
                      ? applyReportTemplate(selectedSavedReportTemplate)
                      : setStatusText("Choose a saved template first.")
                  }
                  disabled={!canWriteReports}
                >
                  Load template
                </button>
                <button
                  type="button"
                  className="ghost-action small"
                  onClick={() => reportTemplateFileInputRef.current?.click()}
                  disabled={!canWriteReports}
                >
                  Load from drive
                </button>
                <button
                  type="button"
                  className="ghost-action small"
                  onClick={() => void handleSaveReportTemplate()}
                  disabled={!canWriteReports}
                >
                  Save current as template
                </button>
                <button
                  type="button"
                  className="ghost-action small"
                  onClick={handleExportCurrentTemplateDocument}
                  disabled={!canWriteReports}
                >
                  Export DOCX file
                </button>
                <button
                  type="button"
                  className="ghost-action small"
                  onClick={() => void handleDeleteReportTemplate()}
                  disabled={!canWriteReports || !selectedSavedReportTemplate}
                >
                  Delete template
                </button>
              </div>
            </div>
            <label>
              <span>Report title</span>
              <input
                value={reportForm.title}
                onChange={(event) =>
                  setReportForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                disabled={!canWriteReports}
              />
            </label>
            <label>
              <span>Workflow status</span>
              <select
                value={reportForm.status}
                onChange={(event) =>
                  setReportForm((current) => ({
                    ...current,
                    status: event.target.value as ReportInput["status"],
                  }))
                }
                disabled={!canWriteReports}
              >
                {reportStatuses.map((status) => (
                  <option key={status} value={status}>
                    {formatStatusLabel(status)}
                  </option>
                ))}
              </select>
            </label>
            {isUltrasoundTemplate(reportForm.templateKind) &&
            selectedReportImagingStudy ? (
              <div className="summary-panel full-width">
                <span>
                  {reportTemplateLabels[reportForm.templateKind]} study context
                </span>
                <strong>
                  {selectedReportImagingStudy.patientTraceCode} ·{" "}
                  {selectedReportImagingStudy.serviceName}
                </strong>
                <p className="muted-copy">
                  {selectedReportImagingStudy.patientName}
                  {selectedReportImagingStudy.sonographerName
                    ? ` · Sonographer ${selectedReportImagingStudy.sonographerName}`
                    : " · Sonographer not captured yet"}
                </p>
              </div>
            ) : null}
            {isEchoWorksheetTemplate ? (
              <div className="full-width echo-worksheet-shell">
                <div className="echo-worksheet-intro">
                  <div>
                    <span className="eyebrow">Adult echocardiography</span>
                    <h3>Single worksheet layout</h3>
                    <p>
                      Reception enters the header details here, then the study
                      findings are completed directly on the worksheet.
                    </p>
                  </div>
                </div>
                <div className="echo-worksheet-paper">
                  <div className="echo-worksheet-title">
                    Adult Echocardiography Worksheet
                  </div>
                  <div className="echo-info-grid echo-info-grid--top">
                    <label className="echo-line-field echo-line-field--wide">
                      <span>Name</span>
                      <input
                        className="echo-line-input"
                        value={
                          selectedReportPatient
                            ? `${selectedReportPatient.firstName} ${selectedReportPatient.middleName ?? ""} ${selectedReportPatient.lastName}`
                                .replace(/\s+/gu, " ")
                                .trim()
                            : ""
                        }
                        readOnly
                      />
                    </label>
                    <label className="echo-line-field">
                      <span>Date</span>
                      <input
                        className="echo-line-input"
                        type="date"
                        value={echoWorksheet.studyDate}
                        onChange={(event) =>
                          updateEchoWorksheetField("studyDate", event.target.value)
                        }
                        disabled={!canWriteReports}
                      />
                    </label>
                    <label className="echo-line-field">
                      <span>ID</span>
                      <input
                        className="echo-line-input"
                        value={
                          selectedReportPatient?.traceCode ||
                          selectedReportOrder?.patientTraceCode ||
                          ""
                        }
                        readOnly
                      />
                    </label>
                  </div>
                  <div className="echo-info-grid echo-info-grid--meta">
                    <label className="echo-line-field">
                      <span>DOB</span>
                      <input
                        className="echo-line-input"
                        value={formatDateOnly(selectedReportPatient?.dateOfBirth)}
                        readOnly
                      />
                    </label>
                    <label className="echo-line-field">
                      <span>Age</span>
                      <input
                        className="echo-line-input"
                        value={formatPatientAge(selectedReportPatient?.dateOfBirth)}
                        readOnly
                      />
                    </label>
                    <label className="echo-line-field">
                      <span>Sex</span>
                      <input
                        className="echo-line-input"
                        value={selectedReportPatient?.gender ?? ""}
                        readOnly
                      />
                    </label>
                    <label className="echo-line-field echo-line-field--double">
                      <span>Referring Physician</span>
                      <input
                        className="echo-line-input"
                        value={echoWorksheet.referringPhysician}
                        onChange={(event) =>
                          updateEchoWorksheetField(
                            "referringPhysician",
                            event.target.value,
                          )
                        }
                        disabled={!canWriteReports}
                      />
                    </label>
                  </div>
                  <div className="echo-info-grid echo-info-grid--indications">
                    <label className="echo-line-field echo-line-field--wide">
                      <span>Indications</span>
                      <textarea
                        className="echo-line-textarea"
                        rows={2}
                        value={echoWorksheet.indications}
                        onChange={(event) =>
                          updateEchoWorksheetField("indications", event.target.value)
                        }
                        disabled={!canWriteReports}
                      />
                    </label>
                    <label className="echo-line-field">
                      <span>Tech</span>
                      <input
                        className="echo-line-input"
                        value={ultrasoundReportAssist.sonographerName}
                        onChange={(event) =>
                          updateUltrasoundAssistField(
                            "sonographerName",
                            event.target.value,
                          )
                        }
                        disabled={!canWriteReports}
                      />
                    </label>
                  </div>
                  <div className="echo-info-grid echo-info-grid--vitals">
                    <label className="echo-line-field">
                      <span>Height</span>
                      <input
                        className="echo-line-input"
                        value={echoWorksheet.height}
                        onChange={(event) =>
                          updateEchoWorksheetField("height", event.target.value)
                        }
                        disabled={!canWriteReports}
                      />
                    </label>
                    <label className="echo-line-field">
                      <span>Weight</span>
                      <input
                        className="echo-line-input"
                        value={echoWorksheet.weight}
                        onChange={(event) =>
                          updateEchoWorksheetField("weight", event.target.value)
                        }
                        disabled={!canWriteReports}
                      />
                    </label>
                    <label className="echo-line-field">
                      <span>BSA</span>
                      <input
                        className="echo-line-input"
                        value={echoWorksheet.bodySurfaceArea}
                        onChange={(event) =>
                          updateEchoWorksheetField(
                            "bodySurfaceArea",
                            event.target.value,
                          )
                        }
                        disabled={!canWriteReports}
                      />
                    </label>
                    <div className="echo-line-field echo-line-field--bp">
                      <span>BP</span>
                      <div className="echo-bp-row">
                        <input
                          className="echo-line-input"
                          value={echoWorksheet.bloodPressureSystolic}
                          onChange={(event) =>
                            updateEchoWorksheetField(
                              "bloodPressureSystolic",
                              event.target.value,
                            )
                          }
                          disabled={!canWriteReports}
                        />
                        <span>/</span>
                        <input
                          className="echo-line-input"
                          value={echoWorksheet.bloodPressureDiastolic}
                          onChange={(event) =>
                            updateEchoWorksheetField(
                              "bloodPressureDiastolic",
                              event.target.value,
                            )
                          }
                          disabled={!canWriteReports}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="echo-worksheet-slab">
                    <section className="echo-worksheet-block echo-worksheet-block--measurements">
                      <h4>M-Mode/2D Measurements</h4>
                      <div className="echo-measurement-grid">
                        {echoMeasurementPairs.flatMap(({ left, right }) =>
                          [left, right].map((field) => (
                            <label key={field.key} className="echo-measurement-field">
                              <span>{field.label}</span>
                              <input
                                className="echo-line-input"
                                value={echoWorksheet[field.key]}
                                onChange={(event) =>
                                  updateEchoWorksheetField(
                                    field.key,
                                    event.target.value,
                                  )
                                }
                                disabled={!canWriteReports}
                              />
                            </label>
                          )),
                        )}
                      </div>
                    </section>
                    <section className="echo-worksheet-block echo-worksheet-block--other">
                      <h4>Other</h4>
                      <div className="echo-other-grid">
                        {echoOtherFieldRows.map((field) => (
                          <label key={field.key} className="echo-measurement-field">
                            <span>{field.label}</span>
                            <div className="echo-inline-field">
                              <input
                                className="echo-line-input"
                                value={echoWorksheet[field.key]}
                                onChange={(event) =>
                                  updateEchoWorksheetField(
                                    field.key,
                                    event.target.value,
                                  )
                                }
                                disabled={!canWriteReports}
                              />
                              {field.suffix ? (
                                <small>{field.suffix}</small>
                              ) : null}
                            </div>
                          </label>
                        ))}
                      </div>
                    </section>
                  </div>
                  <section className="echo-doppler-panel">
                    <h4>Doppler Measurements</h4>
                    <div className="echo-doppler-table-shell">
                      <table className="echo-doppler-table">
                        <thead>
                          <tr>
                            <th>&nbsp;</th>
                            <th>Aortic</th>
                            <th>Pulmonic</th>
                            <th>Tricuspid</th>
                            <th>Mitral</th>
                          </tr>
                        </thead>
                        <tbody>
                          {echoDopplerRows.map((row) => (
                            <tr key={row.label}>
                              <th>{row.label}</th>
                              {[row.aortic, row.pulmonic, row.tricuspid, row.mitral].map(
                                (fieldKey) => (
                                  <td key={fieldKey}>
                                    <input
                                      className="echo-table-input"
                                      value={echoWorksheet[fieldKey]}
                                      onChange={(event) =>
                                        updateEchoWorksheetField(
                                          fieldKey,
                                          event.target.value,
                                        )
                                      }
                                      disabled={!canWriteReports}
                                    />
                                    {row.unit ? <small>{row.unit}</small> : null}
                                  </td>
                                ),
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                  <label className="echo-comments-block">
                    <span>Comments</span>
                    <textarea
                      rows={4}
                      value={echoWorksheet.comments}
                      onChange={(event) =>
                        updateEchoWorksheetField("comments", event.target.value)
                      }
                      disabled={!canWriteReports}
                    />
                  </label>
                </div>
                <label className="full-width">
                  <span>Conclusion / impression</span>
                  <textarea
                    rows={3}
                    value={echoWorksheet.conclusion}
                    onChange={(event) =>
                      updateEchoWorksheetField("conclusion", event.target.value)
                    }
                    placeholder="Summarize the adult echocardiography conclusion"
                    disabled={!canWriteReports}
                  />
                </label>
              </div>
            ) : isUltrasoundTemplate(reportForm.templateKind) ? (
              <>
                <label>
                  <span>Sonographer</span>
                  <input
                    value={ultrasoundReportAssist.sonographerName}
                    onChange={(event) =>
                      updateUltrasoundAssistField(
                        "sonographerName",
                        event.target.value,
                      )
                    }
                    disabled={!canWriteReports}
                  />
                </label>
                <label className="full-width">
                  <span>Technique</span>
                  <textarea
                    rows={2}
                    value={ultrasoundReportAssist.technique}
                    onChange={(event) =>
                      updateUltrasoundAssistField(
                        "technique",
                        event.target.value,
                      )
                    }
                    placeholder={
                      selectedUltrasoundTemplatePreset?.techniquePlaceholder
                    }
                    disabled={!canWriteReports}
                  />
                </label>
              </>
            ) : null}
            {!isEchoWorksheetTemplate ? (
              <>
                <Suspense fallback={<RichTextEditorFallback label="Report Document" />}>
                  <RichTextEditor
                    label="Report Document"
                    value={ensureRichTextHtml(narrativeReportDocumentHtml)}
                    onChange={(value) =>
                      setReportForm((current) => ({
                        ...current,
                        medicalHistory: "",
                        findings: value,
                        impression: "",
                      }))
                    }
                    placeholder={
                      isLabReportWorkspace
                        ? "Type or paste the full laboratory report here, including results, comments, and impression in one document"
                        : "Type or paste the full scan report here, or load any Word-style template and edit it directly"
                    }
                    disabled={!canWriteReports}
                    documentMode
                  />
                </Suspense>
              </>
            ) : null}
            <label>
              <span>Signed by</span>
              <input
                value={reportForm.signedBy}
                onChange={(event) =>
                  setReportForm((current) => ({
                    ...current,
                    signedBy: event.target.value,
                  }))
                }
                disabled={!canWriteReports}
              />
            </label>
            <label>
              <span>Image references</span>
              <input
                value={reportImagePathsText}
                onChange={(event) =>
                  setReportImagePathsText(event.target.value)
                }
                placeholder="abdomen-01.png, scan-02.dcm"
                disabled={!canWriteReports}
              />
            </label>
            <label className="full-width inline-toggle">
              <input
                type="checkbox"
                checked={reportForm.criticalFlag}
                onChange={(event) =>
                  setReportForm((current) => ({
                    ...current,
                    criticalFlag: event.target.checked,
                  }))
                }
                disabled={!canWriteReports}
              />
              <span>Highlight critical value and notify clinician</span>
            </label>
            <div className="full-width action-row">
              <button
                type="button"
                className="ghost-action"
                onClick={() => void handlePreviewDraftReport(false)}
                disabled={!canWriteReports}
              >
                Preview draft
              </button>
              <button
                type="button"
                className="primary-action"
                onClick={() => void handlePreviewDraftReport(true)}
                disabled={!canWriteReports}
              >
                Print draft
              </button>
              <button
                type="submit"
                value="DRAFT"
                className="ghost-action"
                disabled={!canWriteReports}
              >
                Save Draft
              </button>
              <button type="submit" disabled={!canWriteReports}>
                Save report
              </button>
            </div>
          </form>
        </article>
      ) : (
        <article className="surface-card report-pickup-card">
          <div className="section-head">
            <div>
              <h2>{isLabReportWorkspace ? "Lab report pickup" : "Scan report pickup"}</h2>
              <p>
                {isLabReportWorkspace
                  ? "Saved lab drafts and completed reports appear here as soon as they are saved. Preview or print the report for the patient."
                  : "Saved scan drafts and completed reports appear here as soon as they are saved. Preview or print the report for the patient."}
              </p>
            </div>
          </div>
          <div className="summary-panel full-width">
            <span>Reception access</span>
            <strong>Preview and print only</strong>
            <p className="muted-copy">
              Reception can print saved drafts immediately. Only clinical staff can edit or approve report content.
            </p>
          </div>
          <div className="list-stack">
            {pickupReports.length === 0 ? (
              <div className="chart-empty audit-log-empty-state">
                {isLabReportWorkspace
                  ? "No saved lab drafts or completed reports are ready for reception pickup yet."
                  : "No saved scan drafts or completed reports are ready for reception pickup yet."}
              </div>
            ) : (
              pickupReports.map((report) => (
                <div key={report.id} className="report-card-row">
                  <div>
                    <strong>{report.title}</strong>
                    <span>
                      {report.patientTraceCode} · {formatDate(report.createdAt)}
                    </span>
                  </div>
                  <div className="inline-actions">
                    <small className={`status-pill tone-${getOrderTone(report.status)}`}>
                      {formatStatusLabel(report.status)}
                    </small>
                    <button
                      type="button"
                      className="ghost-action small"
                      onClick={() => handlePreviewReport(report.id)}
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      className="primary-action small"
                      onClick={() => handlePreviewReport(report.id, true)}
                    >
                      Print
                    </button>
                    <button
                      type="button"
                      className="primary-action small"
                      onClick={() => handleDownloadPdf(report.id, report.title)}
                    >
                      PDF
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </article>
      )}
    </section>
  );

  const inventorySection = (
    <section className="content-grid two-wide">
      <article className="surface-card">
        <div className="section-head">
          <div>
            <h2>Inventory watchlist</h2>
            <p>Low stock, expiry pressure, and reorder guidance in one view.</p>
          </div>
        </div>
        <div className="split-card-grid">
          <div className="mini-panel">
            <h3>Low stock</h3>
            <div className="list-stack tight">
              {adminOverview.inventory.lowStock.map((item) => (
                <div key={item.id} className="list-row">
                  <span>{item.name}</span>
                  <small>
                    {item.quantityOnHand} {item.unit}
                  </small>
                </div>
              ))}
            </div>
          </div>
          <div className="mini-panel">
            <h3>Expiry soon</h3>
            <div className="list-stack tight">
              {adminOverview.inventory.expiringSoon.map((item) => (
                <div key={item.id} className="list-row">
                  <span>{item.name}</span>
                  <small>
                    {new Date(item.expiryDate).toLocaleDateString()}
                  </small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </article>

      <article className="surface-card form-card">
        <div className="section-head">
          <div>
            <h2>Stock movement</h2>
            <p>Touch-friendly receipts, issues, returns, and adjustments.</p>
          </div>
        </div>
        <form className="form-grid" onSubmit={handleInventorySubmit}>
          <label>
            <span>Item</span>
            <select
              value={inventoryForm.itemId}
              onChange={(event) =>
                setInventoryForm((current) => ({
                  ...current,
                  itemId: event.target.value,
                }))
              }
              disabled={!canManageInventory}
            >
              <option value="">Select item</option>
              {adminOverview.inventory.lowStock.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Movement</span>
            <select
              value={inventoryForm.type}
              onChange={(event) =>
                setInventoryForm((current) => ({
                  ...current,
                  type: event.target.value,
                }))
              }
              disabled={!canManageInventory}
            >
              <option value="RECEIPT">Receipt</option>
              <option value="ISSUE">Issue</option>
              <option value="ADJUSTMENT">Adjustment</option>
              <option value="EXPIRY">Expiry</option>
              <option value="RETURN">Return</option>
            </select>
          </label>
          <label>
            <span>Quantity</span>
            <input
              value={inventoryForm.quantity}
              onChange={(event) =>
                setInventoryForm((current) => ({
                  ...current,
                  quantity: event.target.value,
                }))
              }
              disabled={!canManageInventory}
            />
          </label>
          <label className="full-width">
            <span>Reason</span>
            <input
              value={inventoryForm.reason}
              onChange={(event) =>
                setInventoryForm((current) => ({
                  ...current,
                  reason: event.target.value,
                }))
              }
              disabled={!canManageInventory}
            />
          </label>
          <label>
            <span>Expiry date</span>
            <input
              type="date"
              value={inventoryForm.expiryDate}
              onChange={(event) =>
                setInventoryForm((current) => ({
                  ...current,
                  expiryDate: event.target.value,
                }))
              }
              disabled={!canManageInventory}
            />
          </label>
          <label>
            <span>Preferred vendor</span>
            <input
              value={inventoryForm.preferredVendor}
              onChange={(event) =>
                setInventoryForm((current) => ({
                  ...current,
                  preferredVendor: event.target.value,
                }))
              }
              disabled={!canManageInventory}
            />
          </label>
          <label className="full-width">
            <span>Storage location</span>
            <input
              value={inventoryForm.storageLocation}
              onChange={(event) =>
                setInventoryForm((current) => ({
                  ...current,
                  storageLocation: event.target.value,
                }))
              }
              placeholder="Cold room, shelf, cabinet, or bench location"
              disabled={!canManageInventory}
            />
          </label>
          <div className="full-width action-row">
            <button type="submit" disabled={!canManageInventory}>
              Record movement
            </button>
          </div>
        </form>
      </article>
    </section>
  );

  const billingSection = (
    (currentRole === "ADMIN" || currentRole === "MANAGER") && (
      <section className="content-grid two-wide">
        <article className="surface-card">
          <div className="section-head">
            <div>
              <h2>Finance overview</h2>
              <p>Payments, outstanding balances, and payer mix.</p>
            </div>
          </div>
          <div className="metric-cluster">
            <div className="metric-mini">
              <span>Revenue today</span>
              <strong>
                {formatMoney(adminOverview.finance.revenueTodayCents)}
              </strong>
            </div>
            <div className="metric-mini">
              <span>Outstanding</span>
              <strong>
                {formatMoney(adminOverview.finance.outstandingCents)}
              </strong>
            </div>
            <div className="metric-mini">
              <span>Invoices open</span>
              <strong>{adminOverview.finance.invoicesOpen}</strong>
            </div>
            <div className="metric-mini">
              <span>Referral earned</span>
              <strong>
                {formatMoney(adminOverview.finance.referralAmountEarnedCents)}
              </strong>
            </div>
            <div className="metric-mini">
              <span>Referral outstanding</span>
              <strong>
                {formatMoney(
                  adminOverview.finance.referralAmountOutstandingCents,
                )}
              </strong>
            </div>
          </div>
          <div className="list-stack">
            {adminOverview.finance.paymentMix.map((item) => (
              <div key={item.method} className="list-row">
                <div>
                  <strong>{item.method}</strong>
                  <span>{item.count} payment(s)</span>
                </div>
                <small>{formatMoney(item.totalCents)}</small>
              </div>
            ))}
          </div>
          <div className="bordered-top">
            <div className="section-head">
              <div>
                <h3>Top referrers</h3>
                <p>Referral exposure by referring doctor.</p>
              </div>
            </div>
            <div className="list-stack compact-scroll">
              {adminOverview.finance.referralLeaders.length === 0 ? (
                <div className="list-row">
                  <span>No referral data yet.</span>
                  <small>Awaiting linked invoices</small>
                </div>
              ) : null}
              {adminOverview.finance.referralLeaders.map((leader) => (
                <div key={leader.doctorName} className="list-row">
                  <div>
                    <strong>{leader.doctorName}</strong>
                    <span>
                      Default {formatMoney(leader.defaultReferralAmountCents)} ·{" "}
                      {leader.invoicesCount} invoice(s)
                    </span>
                    <small>
                      Paid base {formatMoney(leader.revenueCents)} · Outstanding
                      referral {formatMoney(leader.referralOutstandingCents)}
                    </small>
                  </div>
                  <small>{formatMoney(leader.referralDueCents)}</small>
                </div>
              ))}
            </div>
          </div>
          <div className="bordered-top">
            <div className="section-head">
              <div>
                <h3>Recent invoices</h3>
                <p>Open branded invoice statements before or after payment.</p>
              </div>
            </div>
            <div className="list-stack compact-scroll">
              {workflow.invoices.map((invoice) => {
                const balanceTone =
                  invoice.balanceCents > 0 ? "tag-warn" : "tag-good";
                return (
                  <div key={invoice.id} className="list-row user-admin-row">
                    <div>
                      <strong>{invoice.traceCode}</strong>
                      <span>
                        {invoice.accessionNumber} · {invoice.status}
                      </span>
                      {invoice.referralDoctorName ? (
                        <small>
                          {invoice.referralDoctorName} ·{" "}
                          Referral {formatMoney(invoice.referralAmountCents ?? 0)} ·
                          Due {formatMoney(invoice.referralDueCents)}
                        </small>
                      ) : null}
                      <small>
                        {formatStatusLabel(invoice.payerType)}
                        {invoice.payerName ? ` · ${invoice.payerName}` : ""}
                        {invoice.payerType !== "SELF_PAY"
                          ? ` · Claim ${formatStatusLabel(invoice.claimStatus)}`
                          : ""}
                      </small>
                      <small>
                        Patient {formatMoney(invoice.patientPaidCents)} of {formatMoney(invoice.patientResponsibilityCents)} · Payer {formatMoney(invoice.payerPaidCents)} of {formatMoney(invoice.payerResponsibilityCents)}
                      </small>
                    </div>
                    <div className="inline-actions">
                    <span className={`tag ${balanceTone}`}>
                      {formatMoney(invoice.balanceCents)}
                    </span>
                    <button
                      type="button"
                      className="ghost-action small"
                      onClick={() => handlePreviewInvoice(invoice.id)}
                      disabled={!canManageFinance}
                    >
                      Print invoice
                    </button>
                    {invoice.payerType !== "SELF_PAY" ? (
                      <select
                        value={invoice.claimStatus}
                        onChange={(event) =>
                          void handleClaimStatusUpdate(
                            invoice,
                            event.target.value as InvoiceRecord["claimStatus"],
                          )
                        }
                        disabled={!canManageFinance}
                      >
                        {claimStatuses.map((status) => (
                          <option key={`${invoice.id}-${status}`} value={status}>
                            {formatStatusLabel(status)}
                          </option>
                        ))}
                      </select>
                    ) : null}
                    {invoice.patientBalanceCents > 0 ? (
                      <button
                        type="button"
                        className="primary-action small"
                        onClick={() => handlePrepareInvoiceCollection(invoice)}
                        disabled={!canManageFinance}
                      >
                        Collect balance
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bordered-top">
          <div className="section-head">
            <div>
              <h3>Collections worklist</h3>
              <p>
                Prepare follow-up and balance settlement from open invoices.
              </p>
            </div>
          </div>
          <div className="list-stack compact-scroll">
            {outstandingInvoices.length === 0 ? (
              <div className="list-row">
                <span>All invoice balances are cleared.</span>
                <small>Up to date</small>
              </div>
            ) : null}
            {outstandingInvoices.slice(0, 8).map((invoice) => {
              const ageDays = Math.max(
                0,
                Math.floor(
                  (Date.now() - new Date(invoice.createdAt).getTime()) /
                    (1000 * 60 * 60 * 24),
                ),
              );
              return (
                <div
                  key={`collection-${invoice.id}`}
                  className="list-row user-admin-row"
                >
                  <div>
                    <strong>{invoice.traceCode}</strong>
                    <span>
                      {invoice.accessionNumber} · {invoice.status} · {ageDays}{" "}
                      day(s)
                    </span>
                    {invoice.referralDoctorName ? (
                      <small>
                        {invoice.referralDoctorName} · Referral outstanding{" "}
                        {formatMoney(invoice.referralOutstandingCents)}
                      </small>
                    ) : null}
                    <small>
                      {formatStatusLabel(invoice.payerType)}
                      {invoice.payerName ? ` · ${invoice.payerName}` : ""}
                      {invoice.payerType !== "SELF_PAY"
                        ? ` · Claim ${formatStatusLabel(invoice.claimStatus)}`
                        : ""}
                    </small>
                    <small>
                      Patient outstanding {formatMoney(invoice.patientBalanceCents)} of{" "}
                      {formatMoney(invoice.patientResponsibilityCents)}
                    </small>
                  </div>
                  <div className="inline-actions">
                    <button
                      type="button"
                      className="ghost-action small"
                      onClick={() =>
                        handlePrepareInvoiceCollection(
                          invoice,
                          invoice.patientBalanceCents,
                        )
                      }
                      disabled={!canManageFinance}
                    >
                      Full due
                    </button>
                    <button
                      type="button"
                      className="primary-action small"
                      onClick={() => handlePrepareInvoiceCollection(invoice)}
                      disabled={!canManageFinance}
                    >
                      Settle now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bordered-top">
          <div className="section-head">
            <div>
              <h3>Claims worklist</h3>
              <p>Filter third-party invoices by payer type and current claim state.</p>
            </div>
          </div>
          <div className="metric-cluster">
            <div className="metric-mini">
              <span>Claims in view</span>
              <strong>{filteredClaimSummary.invoicesCount}</strong>
            </div>
            <div className="metric-mini">
              <span>Covered value</span>
              <strong>{formatMoney(filteredClaimSummary.coveredCents)}</strong>
            </div>
            <div className="metric-mini">
              <span>Pending action</span>
              <strong>{filteredClaimSummary.pendingCount}</strong>
            </div>
            <div className="metric-mini">
              <span>Settled claims</span>
              <strong>{filteredClaimSummary.settledCount}</strong>
            </div>
          </div>
          <div className="form-grid bordered-top">
            <label>
              <span>Payer type</span>
              <select
                value={billingPayerTypeFilter}
                onChange={(event) =>
                  setBillingPayerTypeFilter(
                    event.target.value as "ALL" | InvoiceRecord["payerType"],
                  )
                }
              >
                <option value="ALL">All third-party payers</option>
                {payerTypes
                  .filter((type) => type !== "SELF_PAY")
                  .map((type) => (
                    <option key={`billing-payer-${type}`} value={type}>
                      {formatStatusLabel(type)}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              <span>Claim status</span>
              <select
                value={billingClaimStatusFilter}
                onChange={(event) =>
                  setBillingClaimStatusFilter(
                    event.target.value as "ALL" | InvoiceRecord["claimStatus"],
                  )
                }
              >
                <option value="ALL">All claim states</option>
                {claimStatuses
                  .filter((status) => status !== "NOT_APPLICABLE")
                  .map((status) => (
                    <option key={`billing-claim-${status}`} value={status}>
                      {formatStatusLabel(status)}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          <div className="list-stack compact-scroll">
            {filteredClaimInvoices.length === 0 ? (
              <div className="list-row user-admin-row">
                <div>
                  <strong>No claims match the current filters</strong>
                  <span>Try a broader payer type or claim status selection.</span>
                </div>
              </div>
            ) : null}
            {filteredClaimInvoices.slice(0, 8).map((invoice) => (
              <div key={`claim-${invoice.id}`} className="list-row user-admin-row">
                <div>
                  <strong>{invoice.traceCode}</strong>
                  <span>
                    {invoice.payerName || formatStatusLabel(invoice.payerType)} · {formatStatusLabel(invoice.claimStatus)}
                  </span>
                  <small>
                    Covered {formatMoney(invoice.payerResponsibilityCents)} · Remittance outstanding {formatMoney(invoice.payerBalanceCents)}
                  </small>
                </div>
                <div className="inline-actions">
                  <small>{invoice.accessionNumber}</small>
                  {invoice.payerBalanceCents > 0 ? (
                    <button
                      type="button"
                      className="primary-action small"
                      onClick={() => handlePreparePayerRemittance(invoice)}
                      disabled={!canManageFinance}
                    >
                      Prepare remittance
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="ghost-action small"
                    onClick={() => handlePreviewInvoice(invoice.id)}
                    disabled={!canManageFinance}
                  >
                    Print invoice
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </article>

      <article className="surface-card form-card">
        <div className="section-head">
          <div>
            <h2>Record payment</h2>
            <p>
              Cash, mobile money, card, and NHIS capture with instant receipt
              preview.
            </p>
          </div>
          {latestReceipt ? (
            <button
              type="button"
              className="ghost-action small"
              onClick={() => handlePreviewReceipt(latestReceipt.paymentId)}
              disabled={!canManageFinance}
            >
              Preview last receipt
            </button>
          ) : null}
        </div>
        <form className="form-grid" onSubmit={handlePaymentSubmit}>
          <label>
            <span>Invoice ID</span>
            <input
              value={paymentForm.invoiceId}
              onChange={(event) =>
                setPaymentForm((current) => ({
                  ...current,
                  invoiceId: event.target.value,
                }))
              }
              disabled={!canManageFinance}
            />
          </label>
          <label>
            <span>Amount</span>
            <input
              type="number"
              value={paymentForm.amountCents}
              onChange={(event) =>
                setPaymentForm((current) => ({
                  ...current,
                  amountCents: Number(event.target.value),
                }))
              }
              disabled={
                !canManageFinance || paymentForm.method === "EMPLOYEE_DISCOUNT"
              }
            />
          </label>
          <label>
            <span>Method</span>
            <select
              value={paymentForm.method}
              onChange={(event) =>
                setPaymentForm((current) => ({
                  ...current,
                  method: event.target.value as PaymentInput["method"],
                  responsibility:
                    event.target.value === "EMPLOYEE_DISCOUNT"
                      ? "PATIENT"
                      : current.responsibility,
                  amountCents:
                    event.target.value === "EMPLOYEE_DISCOUNT"
                      ? 0
                      : current.amountCents,
                  reference:
                    event.target.value === "EMPLOYEE_DISCOUNT"
                      ? "Employee discount"
                      : current.reference === "Employee discount"
                        ? ""
                        : current.reference,
                }))
              }
              disabled={!canManageFinance}
            >
              {paymentMethods.map((method) => (
                <option key={method} value={method}>
                  {formatPaymentMethodLabel(method)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Applied to</span>
            <select
              value={paymentForm.responsibility}
              onChange={(event) =>
                setPaymentForm((current) => ({
                  ...current,
                  responsibility:
                    event.target.value as PaymentInput["responsibility"],
                  method:
                    event.target.value === "PAYER"
                      ? "BANK_TRANSFER"
                      : current.method === "EMPLOYEE_DISCOUNT"
                        ? "CASH"
                      : current.method === "BANK_TRANSFER"
                        ? "CASH"
                        : current.method,
                }))
              }
              disabled={!canManageFinance}
            >
              {paymentResponsibilities.map((responsibility) => (
                <option key={responsibility} value={responsibility}>
                  {formatStatusLabel(responsibility)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Reference</span>
            <input
              value={paymentForm.reference}
              onChange={(event) =>
                setPaymentForm((current) => ({
                  ...current,
                  reference: event.target.value,
                }))
              }
              disabled={!canManageFinance}
            />
          </label>
          <label>
            <span>Trace Code</span>
            <input
              value={paymentForm.traceCode}
              onChange={(event) =>
                setPaymentForm((current) => ({
                  ...current,
                  traceCode: event.target.value,
                }))
              }
              disabled={!canManageFinance}
            />
          </label>
          <div className="full-width action-row">
            <button type="submit" disabled={!canManageFinance}>
              Record payment
            </button>
          </div>
        </form>
        {latestReceipt ? (
          <p className="section-note">
            Last receipt ready for{" "}
            {latestReceipt.traceCode || "the recent payment"}.
          </p>
        ) : null}
        {latestInvoiceId ? (
          <p className="section-note">
            Invoice preview is ready for reuse from the recent invoice list.
          </p>
        ) : null}
      </article>
    </section>
    )
  );

  const analyticsRangeSummaryLabel =
    financeAnalytics.range === "CUSTOM"
      ? `${analyticsCustomDateRange.startDate || "Start"} to ${analyticsCustomDateRange.endDate || "End"}`
      : analyticsRangeLabels[financeAnalytics.range];
  const analyticsFacilityName =
    bootstrap.facility.name.trim() || "Facility";

  const analyticsSection = (
    <section className="content-grid">
      <article className="surface-card">
        <div className="section-head">
          <div>
            <h2>{analyticsFacilityName} financial overview</h2>
            <p>
              Six core figures for revenue, profit, expenses, collections,
              payer cover, and referral obligations.
            </p>
          </div>
          <div className="inline-actions">
            <CalendarRangePicker
              value={dashboardDateRange}
              onChange={handleSelectedDateRangeChange}
              label="Operations report date"
            />
            <button type="button" onClick={handleDownloadAnalyticsCsv}>
              Export CSV
            </button>
            <button type="button" onClick={handlePreviewAnalytics}>
              Printable view
            </button>
          </div>
        </div>
        <p className="section-note">
          Range: {analyticsRangeSummaryLabel} · Generated{" "}
          {new Date(financeAnalytics.generatedAt).toLocaleString()}
        </p>
        <div className="metric-cluster">
          <div className="metric-mini">
            <span>Revenue</span>
            <strong>
              {formatMoney(financeAnalytics.summary.grossBilledCents)}
            </strong>
          </div>
          <div className="metric-mini">
            <span>Profit</span>
            <strong>
              {formatMoney(financeAnalytics.summary.netProfitCents)}
            </strong>
          </div>
          <div className="metric-mini">
            <span>Expenses</span>
            <strong>
              {formatMoney(financeAnalytics.summary.expenseCents)}
            </strong>
          </div>
          <div className="metric-mini">
            <span>Collected</span>
            <strong>
              {formatMoney(financeAnalytics.summary.collectedCents)}
            </strong>
          </div>
          <div className="metric-mini">
            <span>Payer cover</span>
            <strong>
              {formatMoney(financeAnalytics.summary.insuranceCoveredCents)}
            </strong>
          </div>
          <div className="metric-mini">
            <span>Referral payments</span>
            <strong>
              {formatMoney(financeAnalytics.summary.referralAmountDueCents)}
            </strong>
          </div>
        </div>
      </article>

      <article className="surface-card">
        <div className="section-head">
          <div>
            <h2>Billed services</h2>
            <p>
              Invoice-line and unique-patient counts are separate from
              completed-study totals. Completion uses imaging status or
              verified/released lab orders; open counts exclude cancelled or
              rejected orders.
            </p>
          </div>
        </div>
        <p className="section-note">Range: {analyticsRangeSummaryLabel}</p>
        <div className="list-stack compact-scroll">
          {financeAnalytics.topServices.length === 0 ? (
            <div className="list-row user-admin-row">
              <div>
                <strong>No services billed in range</strong>
                <span>
                  Revenue by test or service will appear after invoices are
                  posted in this period.
                </span>
              </div>
            </div>
          ) : null}
          {financeAnalytics.topServices.map((service) => (
            <button
              key={service.description}
              type="button"
              className="list-row button-row user-admin-row"
              onClick={() => setSelectedAnalyticsStudy(service.description)}
            >
              <div>
                <strong>{service.description}</strong>
                <span>
                  {service.quantity} billed item(s) · {service.distinctPatientsCount} unique patient(s) · {service.completedCount} completed · {service.openCount} open
                </span>
              </div>
              <small>{formatMoney(service.revenueCents)}</small>
            </button>
          ))}
        </div>
      </article>

      {selectedAnalyticsStudyEntry ? (
        <div
          className="overlay"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.48)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
          }}
          onClick={() => setSelectedAnalyticsStudy("")}
        >
          <div
            className="surface-card"
            style={{
              width: "min(900px, 92vw)",
              maxHeight: "88vh",
              overflowY: "auto",
              padding: "1.25rem",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="section-head">
              <div>
                <h3>{selectedAnalyticsStudyEntry.description}</h3>
                <p>
                  {selectedAnalyticsStudyEntry.department} · {analyticsRangeSummaryLabel}
                </p>
              </div>
              <div className="action-row">
                <button
                  type="button"
                  className="ghost-action small"
                  disabled={selectedAnalyticsStudyInvoices.length === 0}
                  onClick={handlePrintSelectedAnalyticsStudy}
                >
                  Print patient list
                </button>
                <button
                  type="button"
                  className="ghost-action small"
                  onClick={() => setSelectedAnalyticsStudy("")}
                >
                  Close
                </button>
              </div>
            </div>
            <div className="metric-cluster">
              <div className="metric-mini">
                <span>Amount billed</span>
                <strong>{formatMoney(selectedAnalyticsStudyEntry.billedCents)}</strong>
              </div>
              <div className="metric-mini">
                <span>Amount paid</span>
                <strong>{formatMoney(selectedAnalyticsStudyEntry.collectedCents)}</strong>
              </div>
              <div className="metric-mini">
                <span>Outstanding</span>
                <strong>{formatMoney(selectedAnalyticsStudyEntry.outstandingCents)}</strong>
              </div>
              <div className="metric-mini">
                <span>Referral amount due</span>
                <strong>{formatMoney(
                  selectedAnalyticsStudyInvoices.reduce(
                    (total, invoice) => total + invoice.referralDueCents,
                    0,
                  ),
                )}</strong>
              </div>
            </div>
            <div className="list-stack bordered-top">
              {selectedAnalyticsStudyInvoices.length === 0 ? (
                <div className="list-row">
                  <span>No invoice detail is available for this filtered study.</span>
                </div>
              ) : (
                selectedAnalyticsStudyInvoices.map((invoice) => (
                  <div key={invoice.id} className="list-row user-admin-row">
                    <div>
                      <strong>{invoice.patientName || "Name not recorded"}</strong>
                      <span>{invoice.traceCode} · {invoice.accessionNumber}</span>
                      <span>Amount paid {formatMoney(invoice.amountPaidCents)}</span>
                      <small>
                        Referral {formatMoney(invoice.referralDueCents)} · {invoice.referralDoctorName || "No referral doctor or place recorded"}
                      </small>
                    </div>
                    <small>{formatDate(invoice.createdAt)}</small>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}

      <article className="surface-card">
        <div className="section-head">
          <div>
            <h2>User performance</h2>
            <p>
              Amount generated by each user in the same reporting range,
              alongside expense and activity impact.
            </p>
          </div>
        </div>
        <p className="section-note">Range: {analyticsRangeSummaryLabel}</p>
        <div className="list-stack compact-scroll">
          {financeAnalytics.userPerformance.length === 0 ? (
            <div className="list-row user-admin-row">
              <div>
                <strong>No user activity in range</strong>
                <span>
                  User performance will appear after collections, expenses, or
                  inventory actions are recorded.
                </span>
              </div>
            </div>
          ) : null}
          {financeAnalytics.userPerformance.map((entry) => (
            <div key={entry.actorName} className="list-row user-admin-row">
              <div>
                <strong>{entry.actorName}</strong>
                <span>
                  Generated {formatMoney(entry.generatedCents)} · Net{" "}
                  {formatMoney(entry.netCents)}
                </span>
                <small>
                  {entry.paymentsCount} payment(s) · {entry.expensesCount} expense entry(ies) · {entry.inventoryActions} inventory action(s)
                </small>
              </div>
              <small>{formatMoney(entry.generatedCents)}</small>
            </div>
          ))}
        </div>
      </article>
    </section>
  );

  const expensesSection = (
    <section className="content-grid two-wide">
      <article className="surface-card">
        <div className="section-head">
          <div>
            <h2>Operating expenses</h2>
            <p>
              Record day-to-day expenses like utilities, transport, consumables,
              or maintenance from one front-desk page.
            </p>
          </div>
          <div className="inline-actions">
            <button type="button" onClick={() => setActiveNav("analytics")}>
              Open operations report
            </button>
          </div>
        </div>
        <div className="metric-cluster">
          <div className="metric-mini">
            <span>Total expenses</span>
            <strong>
              {formatMoney(financeAnalytics.summary.expenseCents)}
            </strong>
          </div>
          <div className="metric-mini">
            <span>Net profit</span>
            <strong>
              {formatMoney(financeAnalytics.summary.netProfitCents)}
            </strong>
          </div>
          <div className="metric-mini">
            <span>Range</span>
            <strong>{analyticsRangeSummaryLabel}</strong>
          </div>
          <div className="metric-mini">
            <span>Visible entries</span>
            <strong>{expenseWorkspace.summary.entryCount}</strong>
          </div>
          <div className="metric-mini">
            <span>Visible spend</span>
            <strong>{formatMoney(expenseWorkspace.summary.totalCents)}</strong>
          </div>
        </div>
        <p className="section-note">
          Generated {new Date(expenseWorkspace.generatedAt).toLocaleString()}
        </p>
      </article>

      <article className="surface-card form-card">
        <div className="section-head">
          <div>
            <h2>Filter expenses</h2>
            <p>
              Narrow the expense list by category and date before reviewing the
              entries below.
            </p>
          </div>
        </div>
        <form
          className="form-grid"
          onSubmit={(event) => event.preventDefault()}
        >
          <label>
            <span>Category</span>
            <select
              value={expenseFilters.category}
              onChange={(event) =>
                setExpenseFilters((current) => ({
                  ...current,
                  category: event.target.value,
                }))
              }
            >
              {expenseFilterCategories.map((category) => (
                <option key={`expense-filter-${category}`} value={category}>
                  {category === "ALL" ? "All categories" : category}
                </option>
              ))}
            </select>
          </label>
          <CalendarRangePicker
            value={dashboardDateRange}
            onChange={handleSelectedDateRangeChange}
            label="Expense date range"
          />
          <div className="inline-actions">
            <button
              type="button"
              onClick={() =>
                setExpenseFilters({
                  category: "ALL",
                  startDate: dashboardDateRange.startDate,
                  endDate: dashboardDateRange.endDate,
                })
              }
            >
              Clear filters
            </button>
          </div>
        </form>
        <p className="section-note">
          The filters update the full expense list for the selected date range.
        </p>
      </article>

      <article className="surface-card form-card">
        <div className="section-head">
          <div>
            <h2>Record operating expense</h2>
            <p>
              Enter the expense details here so they appear in the operations
              report automatically.
            </p>
          </div>
        </div>
        <form className="form-grid" onSubmit={handleExpenseSubmit}>
          <label>
            <span>Entry type</span>
            <select
              value={expenseEntryType}
              onChange={(event) =>
                setExpenseEntryType(event.target.value as "EXPENSE" | "REFUND")
              }
            >
              <option value="EXPENSE">Expense</option>
              <option value="REFUND">Patient refund</option>
            </select>
          </label>
          <label>
            <span>Category</span>
            <input
              value={expenseForm.category}
              onChange={(event) =>
                setExpenseForm((current) => ({
                  ...current,
                  category: event.target.value,
                }))
              }
              placeholder="Utilities"
              disabled={expenseEntryType === "REFUND"}
              required
            />
          </label>
          {expenseEntryType === "REFUND" ? (
            <>
              <label className="full-width">
                <span>Search patient or trace code</span>
                <input
                  value={refundPatientQuery}
                  onChange={(event) =>
                    setRefundPatientQuery(event.target.value)
                  }
                  placeholder="Search by patient name or trace code"
                  required
                />
              </label>
              <label className="full-width">
                <span>Patient receiving funds</span>
                <select
                  value={refundPatientId}
                  onChange={(event) => setRefundPatientId(event.target.value)}
                  required
                >
                  <option value="">Select patient</option>
                  {refundPatientMatches.map((patient) => (
                    <option key={`refund-${patient.id}`} value={patient.id}>
                      {patient.traceCode} · {patient.firstName}{" "}
                      {patient.lastName}
                    </option>
                  ))}
                </select>
              </label>
              {selectedRefundPatient ? (
                <div className="summary-panel full-width">
                  <span>Patient refund context</span>
                  <strong>
                    {selectedRefundPatient.traceCode} ·{" "}
                    {selectedRefundPatient.firstName}{" "}
                    {selectedRefundPatient.lastName}
                  </strong>
                  <p className="muted-copy">
                    {(
                      patientTestsById.get(selectedRefundPatient.id) ?? []
                    ).join(", ") || "No tests or scans ordered yet."}
                  </p>
                </div>
              ) : null}
            </>
          ) : null}
          <label>
            <span>
              {expenseEntryType === "REFUND" ? "Refund reason" : "Description"}
            </span>
            <input
              value={expenseForm.description}
              onChange={(event) =>
                setExpenseForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              placeholder={
                expenseEntryType === "REFUND"
                  ? "Reason for returning funds"
                  : "Generator fuel top-up"
              }
              required
            />
          </label>
          <label>
            <span>Amount (GHc)</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={expenseForm.amount}
              onChange={(event) =>
                setExpenseForm((current) => ({
                  ...current,
                  amount: event.target.value,
                }))
              }
              required
            />
          </label>
          <label>
            <span>Incurred on</span>
            <input
              type="date"
              value={expenseForm.incurredAt}
              onChange={(event) =>
                setExpenseForm((current) => ({
                  ...current,
                  incurredAt: event.target.value,
                }))
              }
              required
            />
          </label>
          <label>
            <span>Recorded by</span>
            <input
              value={expenseForm.recordedBy}
              onChange={(event) =>
                setExpenseForm((current) => ({
                  ...current,
                  recordedBy: event.target.value,
                }))
              }
              required
            />
          </label>
          <label>
            <span>Notes</span>
            <input
              value={expenseForm.notes}
              onChange={(event) =>
                setExpenseForm((current) => ({
                  ...current,
                  notes: event.target.value,
                }))
              }
              placeholder="Optional reference or scan note"
            />
          </label>
          <div className="inline-actions">
            <button type="submit">Record expense</button>
          </div>
        </form>
      </article>

      <article className="surface-card">
        <div className="section-head">
          <div>
            <h2>Expense categories</h2>
            <p>Category totals for the expenses currently on screen.</p>
          </div>
        </div>
        <div className="list-stack compact-scroll">
          {expenseWorkspace.categories.length === 0 ? (
            <div className="list-row">
              <span>No expense categories match these filters.</span>
              <small>Clear filters or record a matching expense</small>
            </div>
          ) : null}
          {expenseWorkspace.categories.map((item) => (
            <div key={item.category} className="list-row user-admin-row">
              <div>
                <strong>{item.category}</strong>
                <span>{item.count} expense item(s)</span>
              </div>
              <small>{formatMoney(item.totalCents)}</small>
            </div>
          ))}
        </div>
      </article>

      <article className="surface-card">
        <div className="section-head">
          <div>
            <h2>Recent expenses</h2>
            <p>The latest expense entries that match the current filters.</p>
          </div>
        </div>
        <div className="list-stack compact-scroll">
          {expenseWorkspace.expenses.length === 0 ? (
            <div className="list-row">
              <span>No expense entries match the current filters.</span>
              <small>Clear filters or record a matching expense</small>
            </div>
          ) : null}
          {expenseWorkspace.expenses.map((expense) => (
            <div key={expense.id} className="list-row user-admin-row">
              <div>
                <strong>{expense.description}</strong>
                <span>
                  {expense.category} · {formatDate(expense.incurredAt)}
                </span>
                <small>
                  Recorded by {expense.recordedBy}
                  {expense.notes ? ` · ${expense.notes}` : ""}
                </small>
              </div>
              <div className="inline-actions">
                <small>{formatMoney(expense.amountCents)}</small>
                <button
                  type="button"
                  className="ghost-action small"
                  onClick={() =>
                    void handleDeleteExpense(expense.id, expense.description)
                  }
                  disabled={!canManageFinance}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </article>
    </section>
  );

  const servicesSection = (
    <section className="content-grid">
      <article className="surface-card workspace-table-card">
        <div className="section-head compact-head">
          <div>
            <h2>Services and tests</h2>
            <p>
              Review the catalog, filter services or tests, and open the editor only when you need to add or update one.
            </p>
          </div>
          {canManageServices ? (
            <div className="inline-actions">
              <button type="button" onClick={startNewServiceEditor}>
                Add new service or test
              </button>
            </div>
          ) : null}
        </div>
        {serviceEditorOpen ? (
          <div
            className="service-editor-overlay"
            role="presentation"
            onClick={resetServiceEditor}
          >
          <section
            className="service-editor-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-editor-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="section-head stacked-head">
              <div>
                <h3 id="service-editor-title">{selectedServiceId ? "Edit service or test" : "Add service or test"}</h3>
                <p>
                  Enter the code, type, pricing, and turnaround time, then save it to the live catalog.
                </p>
              </div>
              <button
                type="button"
                className="ghost-action small"
                onClick={resetServiceEditor}
                aria-label="Close service editor"
              >
                Close
              </button>
            </div>
            <form className="form-grid" onSubmit={handleServiceSubmit}>
              <label>
                <span>Service code</span>
                <input
                  value={serviceForm.code}
                  onChange={(event) =>
                    setServiceForm((current) => ({
                      ...current,
                      code: event.target.value,
                    }))
                  }
                  disabled={!canManageServices}
                  required
                />
              </label>
              <label>
                <span>Service name</span>
                <input
                  value={serviceForm.name}
                  onChange={(event) =>
                    setServiceForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  disabled={!canManageServices}
                  required
                />
              </label>
              <label>
                <span>Category</span>
                <select
                  value={serviceForm.kind}
                  onChange={(event) =>
                    setServiceForm((current) => ({
                      ...current,
                      kind: event.target.value as ServiceInput["kind"],
                    }))
                  }
                  disabled={!canManageServices}
                >
                  <option value="TEST">Lab</option>
                  <option value="IMAGING">Scan</option>
                </select>
              </label>
              <label>
                <span>
                  {serviceForm.kind === "IMAGING" ? "Modality" : "Specimen type"}
                </span>
                <input
                  value={
                    serviceForm.kind === "IMAGING"
                      ? serviceForm.modality
                      : serviceForm.specimenType
                  }
                  onChange={(event) =>
                    setServiceForm((current) =>
                      current.kind === "IMAGING"
                        ? { ...current, modality: event.target.value }
                        : { ...current, specimenType: event.target.value },
                    )
                  }
                  disabled={!canManageServices}
                />
              </label>
              <label>
                <span>Price</span>
                <input
                  type="number"
                  value={serviceForm.priceCents}
                  onChange={(event) =>
                    setServiceForm((current) => ({
                      ...current,
                      priceCents: event.target.value,
                    }))
                  }
                  disabled={!canManageServices}
                  required
                />
              </label>
              <label>
                <span>Turnaround time</span>
                <div className="inline-split-fields">
                  <input
                    type="number"
                    min={0}
                    value={serviceForm.tatDays}
                    onChange={(event) =>
                      setServiceForm((current) => ({
                        ...current,
                        tatDays: event.target.value,
                      }))
                    }
                    disabled={!canManageServices}
                    aria-label="Turnaround days"
                    placeholder="Days"
                    required
                  />
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={serviceForm.tatHours}
                    onChange={(event) =>
                      setServiceForm((current) => ({
                        ...current,
                        tatHours: event.target.value,
                      }))
                    }
                    disabled={!canManageServices}
                    aria-label="Turnaround hours"
                    placeholder="Hours"
                    required
                  />
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={serviceForm.tatMinutes}
                    onChange={(event) =>
                      setServiceForm((current) => ({
                        ...current,
                        tatMinutes: event.target.value,
                      }))
                    }
                    disabled={!canManageServices}
                    aria-label="Turnaround minutes"
                    placeholder="Minutes"
                    required
                  />
                </div>
              </label>
              <label className="full-width inline-toggle">
                <input
                  type="checkbox"
                  checked={serviceForm.isActive}
                  onChange={(event) =>
                    setServiceForm((current) => ({
                      ...current,
                      isActive: event.target.checked,
                    }))
                  }
                  disabled={!canManageServices}
                />
                <span>Active and available for ordering</span>
              </label>
              <div className="full-width action-row">
                <button type="submit" disabled={!canManageServices}>
                  {selectedServiceId ? "Update service" : "Save new service"}
                </button>
                <button
                  type="button"
                  className="ghost-action"
                  onClick={resetServiceEditor}
                  disabled={!canManageServices}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
          </div>
        ) : null}
        <div className="audit-log-toolbar">
          <label className="audit-log-search">
            <span>Search services</span>
            <input
              value={serviceSearchQuery}
              onChange={(event) => setServiceSearchQuery(event.target.value)}
              placeholder="Search code, service name, modality, or specimen"
            />
          </label>
          <div className="study-filter-row audit-log-filter-row">
            <div className="pill-filter-group">
              {([
                { key: "ALL", label: "All types" },
                { key: "TEST", label: "Lab tests" },
                { key: "IMAGING", label: "Imaging" },
              ] as const).map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className={`pill-filter${selectedServiceKind === option.key ? " active" : ""}`}
                  onClick={() => setSelectedServiceKind(option.key)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="pill-filter-group">
              {([
                { key: "ALL", label: "All states" },
                { key: "ACTIVE", label: "Active" },
                { key: "ARCHIVED", label: "Archived" },
              ] as const).map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className={`pill-filter${selectedServiceState === option.key ? " active" : ""}`}
                  onClick={() => setSelectedServiceState(option.key)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div className="audit-log-metrics">
            <div className="metric-mini audit-log-metric">
              <span>Lab services</span>
              <strong>{filteredLabServiceRows.length}</strong>
            </div>
            <div className="metric-mini audit-log-metric">
              <span>Scan services</span>
              <strong>{filteredImagingServiceRows.length}</strong>
            </div>
            <div className="metric-mini audit-log-metric">
              <span>Active services</span>
              <strong>{activeServiceCount}</strong>
            </div>
          </div>
        </div>
        <div className="bordered-top">
          <div className="section-head compact-head">
            <div>
              <h3>Lab services</h3>
              <p>Hematology, chemistry, serology, and other laboratory tests.</p>
            </div>
          </div>
          {renderServiceTable(
            filteredLabServiceRows,
            "No lab services match the current filters.",
          )}
        </div>
        <div className="bordered-top">
          <div className="section-head compact-head">
            <div>
              <h3>Scan services</h3>
              <p>Ultrasound, echo, and other imaging studies.</p>
            </div>
          </div>
          {renderServiceTable(
            filteredImagingServiceRows,
            "No scan services match the current filters.",
          )}
        </div>
        <div className="form-divider" />
        <form className="form-grid" onSubmit={handleBulkServiceSubmit}>
          <div className="section-head stacked-head full-width">
            <div>
              <h3>Bulk add services</h3>
              <p>
                Upload a CSV or paste one service per line using pipe, comma, or
                tab columns: code, name, kind, specimen or modality, price in
                price, TAT minutes, and optional active flag.
              </p>
            </div>
            <button
              type="button"
              className="ghost-action small"
              onClick={handleBulkTemplateDownload}
              disabled={!canManageServices}
            >
              Download CSV template
            </button>
          </div>
          <label className="full-width">
            <span>Import CSV or text file</span>
            <input
              type="file"
              accept=".csv,.txt,text/csv,text/plain"
              onChange={handleBulkServiceFileChange}
              disabled={!canManageServices}
            />
          </label>
          <label>
            <span>Import mode</span>
            <select
              value={bulkImportMode}
              onChange={(event) =>
                setBulkImportMode(event.target.value as BulkServiceImportMode)
              }
              disabled={!canManageServices}
            >
              <option value="SKIP_EXISTING">Skip existing service codes</option>
              <option value="OVERWRITE_EXISTING">
                Overwrite existing service codes
              </option>
            </select>
          </label>
          {bulkImportFileName ? (
            <p className="section-note full-width">
              Loaded file: {bulkImportFileName}
            </p>
          ) : null}
          <label className="full-width">
            <span>Bulk rows</span>
            <textarea
              rows={8}
              value={bulkServiceText}
              onChange={(event) => setBulkServiceText(event.target.value)}
              placeholder={[
                "LAB-CRP | C-Reactive Protein | TEST | Serum | 8500 | 120",
                "IMG-PELVIC | Pelvic Ultrasound | IMAGING | Ultrasound | 35000 | 45",
              ].join("\n")}
              disabled={!canManageServices}
            />
          </label>
          <aside className="summary-panel full-width bulk-import-summary">
            <div>
              <span>Bulk import readiness</span>
              <strong>{bulkServicePreview.services.length} valid row(s)</strong>
              <p className="muted-copy">
                {bulkServicePreview.errors.length > 0
                  ? `${bulkServicePreview.errors.length} row issue(s) must be fixed before import.`
                  : bulkImportMode === "OVERWRITE_EXISTING"
                    ? "Matching service codes will be updated in place with the imported prices and TAT values."
                    : "Existing codes will be skipped instead of overwriting current prices."}
              </p>
            </div>
            <button
              type="submit"
              disabled={
                !canManageServices || !bulkServicePreview.services.length
              }
            >
              Bulk add services
            </button>
          </aside>
          {bulkPreviewEntries.length > 0 ? (
            <div className="full-width list-stack tight bulk-feedback-list">
              {bulkPreviewEntries.slice(0, 6).map((entry) => (
                <div
                  key={`${entry.lineNumber}-${entry.service.code}`}
                  className="list-row bulk-feedback-row"
                >
                  <div className="bulk-feedback-main">
                    <div className="bulk-feedback-head">
                      <strong>{entry.service.name}</strong>
                      <span className={`tag ${entry.statusTone}`}>
                        {entry.statusLabel}
                      </span>
                    </div>
                    <span>
                      {entry.service.code} ·{" "}
                      {entry.service.kind === "IMAGING"
                        ? entry.service.modality || "Imaging"
                        : entry.service.specimenType || "General"}
                    </span>
                    <small>{entry.note}</small>
                  </div>
                  <small>
                    {formatMoney(entry.service.priceCents)} ·{" "}
                    {formatTurnaroundMinutes(entry.service.tatMinutes)}
                  </small>
                </div>
              ))}
              {bulkPreviewEntries.length > 6 ? (
                <p className="section-note">
                  {bulkPreviewEntries.length - 6} more row(s) ready to review.
                </p>
              ) : null}
            </div>
          ) : null}
          {bulkServicePreview.errors.length > 0 ? (
            <div className="full-width list-stack tight bulk-feedback-list">
              {bulkServicePreview.errors.slice(0, 6).map((error) => (
                <div
                  key={error}
                  className="list-row bulk-feedback-row bulk-feedback-error"
                >
                  <strong>Check row</strong>
                  <span>{error}</span>
                </div>
              ))}
            </div>
          ) : null}
          {bulkImportHistory.length > 0 ? (
            <div className="full-width bordered-top">
              <div className="section-head stacked-head">
                <div>
                  <h3>Recent imports</h3>
                  <p>Latest bulk import results from this session.</p>
                </div>
              </div>
              <div className="list-stack tight bulk-history-list">
                {bulkImportHistory.map((entry) => (
                  <div
                    key={`${entry.importedAt}-${entry.sourceLabel}`}
                    className="list-row bulk-feedback-row"
                  >
                    <div className="bulk-feedback-main">
                      <div className="bulk-feedback-head">
                        <strong>{entry.sourceLabel}</strong>
                        <span
                          className={`tag ${entry.mode === "OVERWRITE_EXISTING" ? "tag-warn" : "tag-good"}`}
                        >
                          {entry.mode === "OVERWRITE_EXISTING"
                            ? "Overwrite mode"
                            : "Skip mode"}
                        </span>
                      </div>
                      <span>{new Date(entry.importedAt).toLocaleString()}</span>
                      <small>
                        {entry.createdCount} created · {entry.updatedCount}{" "}
                        updated · {entry.skippedCount} skipped
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </form>
      </article>
    </section>
  );

  const referralDoctorsSection = (
    <section className="content-grid two-wide">
      <article className="surface-card form-card">
        <div className="section-head">
          <div>
            <h2>Referral doctors</h2>
            <p>
              Keep referring doctors and their commission percentages visible
              for patient registration and downstream finance review.
            </p>
          </div>
        </div>
        <form className="form-grid" onSubmit={handleReferralDoctorSubmit}>
          <label>
            <span>Doctor name</span>
            <input
              value={referralDoctorForm.fullName}
              onChange={(event) =>
                setReferralDoctorForm((current) => ({
                  ...current,
                  fullName: event.target.value,
                }))
              }
              disabled={!canManageServices}
              required
            />
          </label>
          <label>
            <span>Phone</span>
            <input
              value={referralDoctorForm.phone}
              onChange={(event) =>
                setReferralDoctorForm((current) => ({
                  ...current,
                  phone: event.target.value,
                }))
              }
              disabled={!canManageServices}
            />
          </label>
          <label>
            <span>Email</span>
            <input
              type="email"
              value={referralDoctorForm.email}
              onChange={(event) =>
                setReferralDoctorForm((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }
              disabled={!canManageServices}
            />
          </label>
          <label>
            <span>Default referral amount</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={referralDoctorForm.referralAmount}
              onChange={(event) =>
                setReferralDoctorForm((current) => ({
                  ...current,
                  referralAmount: event.target.value,
                }))
              }
              disabled={!canManageServices}
              required
            />
          </label>
          <label className="full-width inline-toggle">
            <input
              type="checkbox"
              checked={referralDoctorForm.isActive}
              onChange={(event) =>
                setReferralDoctorForm((current) => ({
                  ...current,
                  isActive: event.target.checked,
                }))
              }
              disabled={!canManageServices}
            />
            <span>Active and available in patient registration</span>
          </label>
          <div className="full-width action-row">
            <button type="submit" disabled={!canManageServices}>
              {selectedReferralDoctorId
                ? "Update referral doctor"
                : "Add referral doctor"}
            </button>
            {selectedReferralDoctorId ? (
              <button
                type="button"
                className="ghost-action"
                onClick={resetReferralDoctorEditor}
                disabled={!canManageServices}
              >
                New referral doctor
              </button>
            ) : null}
          </div>
        </form>
      </article>

      <article className="surface-card">
        <div className="section-head">
          <div>
            <h2>Doctor list</h2>
            <p>
              Archived doctors stay visible here for history, but only active
              ones appear during reception intake.
            </p>
          </div>
        </div>
        <div className="list-stack compact-scroll">
          {referralDoctors.map((doctor) => (
            <div key={doctor.id} className="list-row service-row">
              <button
                type="button"
                className="button-row service-row-main"
                onClick={() => setSelectedReferralDoctorId(doctor.id)}
              >
                <div>
                  <strong>{doctor.fullName}</strong>
                  <span>
                    {formatMoney(doctor.referralAmountCents)} referral amount
                    {doctor.phone ? ` · ${doctor.phone}` : ""}
                  </span>
                  <small>{doctor.email || "No email saved"}</small>
                </div>
                <small>{doctor.isActive ? "Active" : "Archived"}</small>
              </button>
              <div className="inline-actions">
                <span
                  className={`tag ${doctor.isActive ? "tag-good" : "tag-critical"}`}
                >
                  {doctor.isActive ? "Active" : "Archived"}
                </span>
                <button
                  type="button"
                  className="ghost-action small"
                  onClick={() => handleToggleReferralDoctorActive(doctor)}
                  disabled={!canManageServices}
                >
                  {doctor.isActive ? "Archive" : "Reactivate"}
                </button>
              </div>
            </div>
          ))}
          {referralDoctors.length === 0 ? (
            <p className="section-note">
              No referral doctors have been added yet.
            </p>
          ) : null}
        </div>
      </article>
    </section>
  );

  const qualitySection = (
    <section className="content-grid two-wide">
      <article className="surface-card">
        <div className="section-head">
          <div>
            <h2>QC dashboard</h2>
            <p>
              Breaches, maintenance deadlines, and shift-ready trend review.
            </p>
          </div>
        </div>
        <LeveyJenningsChart points={adminOverview.qc.leveyJennings} />
        <div className="list-stack">
          {adminOverview.qc.breaches.map((breach) => (
            <div
              key={`${breach.instrumentName}-${breach.occurredAt}`}
              className="list-row"
            >
              <div>
                <strong>{breach.analyte}</strong>
                <span>
                  {breach.instrumentName} · {breach.rules.join(", ")}
                </span>
              </div>
              <small className="tag tag-critical">
                {breach.observedValue.toFixed(2)}
              </small>
            </div>
          ))}
        </div>
      </article>

      <article className="surface-card form-card">
        <div className="section-head">
          <div>
            <h2>Record QC run</h2>
            <p>Fast data entry with structured analyte capture.</p>
          </div>
        </div>
        <form className="form-grid" onSubmit={handleQcSubmit}>
          <label>
            <span>Instrument</span>
            <input
              value={qcForm.instrumentName}
              onChange={(event) =>
                setQcForm((current) => ({
                  ...current,
                  instrumentName: event.target.value,
                }))
              }
              disabled={!canManageQc}
            />
          </label>
          <label>
            <span>Analyte</span>
            <input
              value={qcForm.analyte}
              onChange={(event) =>
                setQcForm((current) => ({
                  ...current,
                  analyte: event.target.value,
                }))
              }
              disabled={!canManageQc}
            />
          </label>
          <label>
            <span>Observed</span>
            <input
              value={qcForm.observedValue}
              onChange={(event) =>
                setQcForm((current) => ({
                  ...current,
                  observedValue: event.target.value,
                }))
              }
              disabled={!canManageQc}
            />
          </label>
          <label>
            <span>Mean</span>
            <input
              value={qcForm.meanValue}
              onChange={(event) =>
                setQcForm((current) => ({
                  ...current,
                  meanValue: event.target.value,
                }))
              }
              disabled={!canManageQc}
            />
          </label>
          <label>
            <span>SD</span>
            <input
              value={qcForm.standardDeviation}
              onChange={(event) =>
                setQcForm((current) => ({
                  ...current,
                  standardDeviation: event.target.value,
                }))
              }
              disabled={!canManageQc}
            />
          </label>
          <label>
            <span>Expected range</span>
            <input
              value={qcForm.expectedRange}
              onChange={(event) =>
                setQcForm((current) => ({
                  ...current,
                  expectedRange: event.target.value,
                }))
              }
              disabled={!canManageQc}
            />
          </label>
          <div className="full-width action-row">
            <button type="submit" disabled={!canManageQc}>
              Record QC run
            </button>
          </div>
        </form>
      </article>
    </section>
  );

  const userManagementSection = (
    <SystemUserManagementSection
      canManageUsers={canManageUsers}
      statusText={statusText}
      currentUsername={authSession?.user.username ?? ""}
      userForm={userForm}
      setUserForm={setUserForm}
      passwordVisibility={passwordVisibility}
      togglePasswordVisibility={togglePasswordVisibility}
      handleUserCreate={handleUserCreate}
      pinRecovery={pinRecovery}
      setPinRecovery={setPinRecovery}
      handleRecoverPin={handleRecoverPin}
      selfPinChange={selfPinChange}
      setSelfPinChange={setSelfPinChange}
      handleChangeOwnPin={handleChangeOwnPin}
      users={users}
      formatDate={formatDate}
      handleToggleUser={handleToggleUser}
      handleUnlockUser={handleUnlockUser}
      handleDeleteUser={handleDeleteUser}
    />
  );

  const attendanceSection = (
    <SystemAttendanceSection
      attendance={attendanceWorkspace}
      attendanceDate={attendanceDate}
      attendanceCalendar={
        <CalendarRangePicker
          value={{ startDate: attendanceDate, endDate: attendanceDate }}
          onChange={({ startDate }) => setAttendanceDate(startDate)}
          defaultMode="single"
          label="Attendance date"
        />
      }
      attendanceSettingsForm={attendanceSettingsForm}
      setAttendanceSettingsForm={setAttendanceSettingsForm}
      handleAttendanceSettingsSave={handleAttendanceSettingsSave}
      canManageAttendanceSettings={canManageAttendanceSettings}
      formatDate={formatDate}
    />
  );

  const alertsSection = (
    <SystemAlertsSection
      bellForm={bellForm}
      setBellForm={setBellForm}
      bellRecipientOptions={bellRecipientOptions}
      handleBellSubmit={handleBellSubmit}
      incomingAlerts={incomingAlerts}
      dismissIncomingAlert={dismissIncomingAlert}
      notificationItems={adminOverview.notifications.items}
      formatDate={formatDate}
    />
  );

  const auditLogsSection = (
    <SystemAuditLogsSection
      auditTrail={auditLogEntries}
      dateRange={auditLogRange}
      setDateRange={setAuditLogRange}
      isLoading={auditLogsLoading}
      error={auditLogsError}
      formatDate={formatDate}
    />
  );

  const settingsSection = (
    <SystemSettingsSection
      statusText={statusText}
      ownProfileForm={ownProfileForm}
      setOwnProfileForm={setOwnProfileForm}
      currentUserRole={ownProfile?.role ?? authSession?.user.role ?? currentRole}
      currentUsername={ownProfile?.username ?? authSession?.user.username ?? ""}
      currentDisplayName={ownProfile?.displayName ?? authSession?.user.displayName ?? ""}
      currentPinChangedAt={ownProfile?.pinChangedAt ?? null}
      currentLastLoginAt={ownProfile?.lastLoginAt ?? null}
      handleOwnProfileSave={handleOwnProfileSave}
      selfPinChange={selfPinChange}
      setSelfPinChange={setSelfPinChange}
      handleChangeOwnPin={handleChangeOwnPin}
      passwordVisibility={passwordVisibility}
      togglePasswordVisibility={togglePasswordVisibility}
      formatDate={formatDate}
      facilityForm={facilityForm}
      setFacilityForm={setFacilityForm}
      handleFacilitySave={handleFacilitySave}
      handleFacilityLogoChange={handleFacilityLogoChange}
      canManageUsers={canManageUsers}
      canEditPrintSettings={canEditPrintSettings}
      logoSrc={logoSrc}
      fallbackFacilityName={bootstrap.facility.name}
      canManageBackups={canManageBackups}
      canManageIntegrations={canManageIntegrations}
      handleBackupCreate={handleBackupCreate}
      handleBackupVerify={handleBackupVerify}
      handleBackupExport={handleBackupExport}
      handleBackupImport={handleBackupImport}
      handleBackupImportPrompt={handleBackupImportPrompt}
      backupImportInputRef={backupImportInputRef}
      handleRestoreLatest={handleRestoreLatest}
      handleRunIntegrationDispatch={handleRunIntegrationDispatch}
      selectedBackupId={selectedBackupId}
      setSelectedBackupId={setSelectedBackupId}
      backups={backups}
      syncStatus={syncStatus}
    />
  );

  const labReportsSection =
    reportWorkspaceRedesignEnabled &&
    canWriteReports &&
    isLabReportWorkspace ? (
      <section
        className="report-workspace-shell lab-report-workspace-shell"
        aria-label="Lab report workspace"
      >
        <aside className="report-workspace-queue surface-card">
          <label>
            <span>Search waiting lab reports</span>
            <input
              type="search"
              value={labQueueQuery}
              onChange={(event) => setLabQueueQuery(event.target.value)}
              placeholder="Name, trace code, or test"
            />
          </label>
          <p className="report-workspace-queue-count">
            Waiting for a report ({labReportQueueOrders.length})
          </p>
          <div
            className="report-workspace-queue-list"
            role="group"
            aria-label="Waiting lab reports"
          >
            {labReportQueueOrders
              .filter((order) => {
                const searchText = [
                  order.patientName,
                  order.patientTraceCode,
                  ...order.items,
                ]
                  .join(" ")
                  .toLowerCase();
                const query = labQueueQuery.trim().toLowerCase();
                return !query || searchText.includes(query);
              })
              .map((order) => {
                const patient = patients.find(
                  (entry) => entry.id === order.patientId,
                );
                if (!patient) {
                  return null;
                }
                const serviceName = order.items.join(", ") || "Lab tests";
                const isSelected = order.id === reportForm.orderId;
                return (
                  <button
                    key={order.id}
                    type="button"
                    className={`report-workspace-queue-item${isSelected ? " is-selected" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      const existingReport = workflow.reports.find(
                        (report) => report.orderId === order.id,
                      );
                      if (existingReport) {
                        void handleEditSavedReport(existingReport.id);
                        return;
                      }

                      const sections = createLabReportSections(order.items);
                      setSelectedPatientId(patient.id);
                      setReportPatientQuery(
                        `${patient.traceCode} · ${patient.firstName} ${patient.lastName}`,
                      );
                      setEditingReportId("");
                      setSelectedReportTemplateId("");
                      setReportTemplateName("");
                      setShowReportTemplateName(false);
                      setReportImagePathsText("");
                      setUltrasoundReportAssist(
                        defaultUltrasoundReportAssistState,
                      );
                      setLabReportSections(sections);
                      setLabReportNarrative("");
                      setReportForm((current) => ({
                        ...current,
                        patientId: patient.id,
                        orderId: order.id,
                        title: `${serviceName} Lab Report`,
                        medicalHistory: "",
                        summary: serviceName,
                        findings: serializeLabReportFindings(sections, ""),
                        impression: "",
                        signedBy: actorName,
                        status: "DRAFT",
                        templateKind: "LAB_STANDARD",
                        criticalFlag: false,
                        imagePaths: [],
                      }));
                    }}
                  >
                    <strong>{order.patientName}</strong>
                    <span>{order.patientTraceCode} · {serviceName}</span>
                  </button>
                );
              })}
            {labReportQueueOrders.length === 0 ? (
              <p className="report-workspace-empty">
                No lab reports are waiting.
              </p>
            ) : null}
          </div>
        </aside>

        <article className="report-workspace-editor surface-card">
          {selectedReportOrder && selectedReportPatient ? (
            <form
              className="report-workspace-form"
              onSubmit={handleReportSubmit}
            >
              <header className="report-workspace-header">
                <div>
                  <h2>
                    {selectedReportPatient.firstName}{" "}
                    {selectedReportPatient.middleName ?? ""}{" "}
                    {selectedReportPatient.lastName}
                  </h2>
                  <p>
                    {selectedReportPatient.traceCode} ·{" "}
                    {selectedReportPatient.gender || "Sex not recorded"} ·{" "}
                    {formatPatientAge(selectedReportPatient.dateOfBirth)} ·{" "}
                    {selectedReportOrder.items.join(", ") || "Lab tests"}
                  </p>
                </div>
                <ol
                  className="report-workflow-steps"
                  aria-label="Report workflow status"
                >
                  {reportStatuses.map((status) => (
                    <li
                      key={status}
                      className={
                        reportForm.status === status ? "is-current" : undefined
                      }
                      aria-current={
                        reportForm.status === status ? "step" : undefined
                      }
                    >
                      {formatStatusLabel(status)}
                    </li>
                  ))}
                </ol>
              </header>

              <div className="report-workspace-template-row">
                <label>
                  <span>Template</span>
                  <select
                    value={selectedReportTemplateId}
                    onChange={(event) => {
                      const templateId = event.target.value;
                      setSelectedReportTemplateId(templateId);
                      const template = visibleSavedReportTemplates.find(
                        (entry) => entry.id === templateId,
                      );
                      if (template) {
                        const draft = parseLabReportFindings(
                          template.findings,
                          selectedReportOrder.items,
                        );
                        applyReportTemplate(template);
                        syncLabReportDraft(draft.sections, draft.narrative);
                      }
                    }}
                    disabled={!canWriteReports}
                  >
                    <option value="">Choose a saved template</option>
                    {visibleSavedReportTemplates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name}
                      </option>
                    ))}
                  </select>
                </label>
                <details className="report-template-options">
                  <summary>Template options</summary>
                  <div className="report-template-options-menu">
                    <button
                      type="button"
                      onClick={() => setShowReportTemplateName(true)}
                      disabled={!canWriteReports}
                    >
                      Save as template
                    </button>
                    <button
                      type="button"
                      onClick={() => reportTemplateFileInputRef.current?.click()}
                      disabled={!canWriteReports}
                    >
                      Import Word or PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleExportCurrentTemplateDocument()}
                      disabled={!canWriteReports}
                    >
                      Export DOCX
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteReportTemplate()}
                      disabled={
                        !canWriteReports || !selectedSavedReportTemplate
                      }
                    >
                      Delete template
                    </button>
                  </div>
                </details>
                <input
                  ref={reportTemplateFileInputRef}
                  type="file"
                  accept=".pdf,.docx,.html,.htm,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/html,text/plain"
                  className="sr-only"
                  onChange={(event) =>
                    void handleImportReportTemplateFile(event)
                  }
                  disabled={!canWriteReports}
                />
              </div>

              {showReportTemplateName ? (
                <div className="report-template-name-row">
                  <label>
                    <span>Template name</span>
                    <input
                      value={reportTemplateName}
                      onChange={(event) =>
                        setReportTemplateName(event.target.value)
                      }
                      autoFocus
                      disabled={!canWriteReports}
                    />
                  </label>
                  <button
                    type="button"
                    className="primary-action"
                    onClick={() => void handleSaveReportTemplate()}
                    disabled={!canWriteReports}
                  >
                    Save template
                  </button>
                </div>
              ) : null}

              <div className="lab-report-review-notice" role="note">
                <strong>Clinician review required</strong>
                <span>
                  These are TODO placeholders. Use the lab's approved analyte
                  fields and reference ranges before clinical release. No
                  patient reference ranges are configured in the system.
                </span>
              </div>

              <div className="lab-report-test-sections">
                {labReportSections.map((section, sectionIndex) => (
                  <article
                    className="lab-report-section-card"
                    key={`${section.testName}-${sectionIndex}`}
                  >
                    <header className="lab-report-section-header">
                      <div>
                        <p className="eyebrow">
                          Ordered test {sectionIndex + 1}
                        </p>
                        <h3>{section.testName}</h3>
                      </div>
                      <div className="lab-report-section-controls">
                        <label>
                          <span>Template type</span>
                          <select
                            value={section.templateType}
                            onChange={(event) =>
                              updateLabReportSection(
                                sectionIndex,
                                (current) => ({
                                  ...current,
                                  templateType: event.target
                                    .value as LabResultTemplateType | "",
                                }),
                              )
                            }
                            disabled={!canWriteReports}
                          >
                            <option value="">Choose type</option>
                            {labResultTemplateTypes.map((templateType) => (
                              <option key={templateType} value={templateType}>
                                {labResultTemplateTypeLabels[templateType]}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          <span>Section status</span>
                          <select
                            value={section.status}
                            onChange={(event) =>
                              updateLabReportSection(
                                sectionIndex,
                                (current) => ({
                                  ...current,
                                  status: event.target.value as
                                    | "Pending"
                                    | "Done",
                                }),
                              )
                            }
                            disabled={!canWriteReports}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Done">Done</option>
                          </select>
                        </label>
                      </div>
                    </header>

                    {!section.templateType ? (
                      <p className="lab-report-placeholder">
                        TODO clinician review: choose the correct test layout
                        and supply its approved field definitions.
                      </p>
                    ) : null}

                    {section.templateType === "NUMERIC_PANEL" ? (
                      <div className="lab-report-table-wrap">
                        <table className="lab-report-results-table">
                          <thead>
                            <tr>
                              <th>Analyte (TODO)</th>
                              <th>Result (TODO)</th>
                              <th>Unit (TODO)</th>
                              <th>Reference range (TODO)</th>
                              <th>Flag (TODO)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {section.analyteRows.map((row, rowIndex) => (
                              <tr key={`${sectionIndex}-analyte-${rowIndex}`}>
                                <td>
                                  <input
                                    aria-label={`Analyte for ${section.testName}, row ${rowIndex + 1}`}
                                    value={row.analyte}
                                    onChange={(event) =>
                                      updateLabAnalyteRow(
                                        sectionIndex,
                                        rowIndex,
                                        "analyte",
                                        event.target.value,
                                      )
                                    }
                                    placeholder="Clinician-defined analyte"
                                    disabled={!canWriteReports}
                                  />
                                </td>
                                <td>
                                  <input
                                    type="number"
                                    step="any"
                                    aria-label={`Numeric result for ${section.testName}, row ${rowIndex + 1}`}
                                    value={row.result}
                                    onChange={(event) =>
                                      updateLabAnalyteRow(
                                        sectionIndex,
                                        rowIndex,
                                        "result",
                                        event.target.value,
                                      )
                                    }
                                    placeholder="TODO"
                                    disabled={!canWriteReports}
                                  />
                                </td>
                                <td>
                                  <input
                                    aria-label={`Unit for ${section.testName}, row ${rowIndex + 1}`}
                                    value={row.unit}
                                    onChange={(event) =>
                                      updateLabAnalyteRow(
                                        sectionIndex,
                                        rowIndex,
                                        "unit",
                                        event.target.value,
                                      )
                                    }
                                    placeholder="TODO"
                                    disabled={!canWriteReports}
                                  />
                                </td>
                                <td>
                                  <input
                                    aria-label={`Reference range for ${section.testName}, row ${rowIndex + 1}`}
                                    value={row.referenceRange}
                                    onChange={(event) =>
                                      updateLabAnalyteRow(
                                        sectionIndex,
                                        rowIndex,
                                        "referenceRange",
                                        event.target.value,
                                      )
                                    }
                                    placeholder="TODO: clinician-approved range"
                                    disabled={!canWriteReports}
                                  />
                                </td>
                                <td>
                                  <select
                                    aria-label={`Result flag for ${section.testName}, row ${rowIndex + 1}`}
                                    value={row.flag}
                                    onChange={(event) =>
                                      updateLabAnalyteRow(
                                        sectionIndex,
                                        rowIndex,
                                        "flag",
                                        event.target.value,
                                      )
                                    }
                                    disabled={
                                      !canWriteReports ||
                                      !row.referenceRange.trim()
                                    }
                                  >
                                    <option value="">No flag</option>
                                    <option value="Low">Low</option>
                                    <option value="Normal">Normal</option>
                                    <option value="High">High</option>
                                  </select>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <button
                          type="button"
                          className="ghost-action small"
                          onClick={() =>
                            updateLabReportSection(
                              sectionIndex,
                              (current) => ({
                                ...current,
                                analyteRows: [
                                  ...current.analyteRows,
                                  {
                                    analyte: "",
                                    result: "",
                                    unit: "",
                                    referenceRange: "",
                                    flag: "",
                                  },
                                ],
                              }),
                            )
                          }
                          disabled={!canWriteReports}
                        >
                          Add analyte row
                        </button>
                      </div>
                    ) : null}

                    {section.templateType === "SINGLE_VALUE" ? (
                      <div className="lab-report-field-grid">
                        <label>
                          <span>Analyte (TODO)</span>
                          <input
                            value={section.values.analyte ?? ""}
                            onChange={(event) =>
                              updateLabReportValue(
                                sectionIndex,
                                "analyte",
                                event.target.value,
                              )
                            }
                            placeholder="Clinician-defined analyte"
                            disabled={!canWriteReports}
                          />
                        </label>
                        <label>
                          <span>Numeric result (TODO)</span>
                          <input
                            type="number"
                            step="any"
                            value={section.values.result ?? ""}
                            onChange={(event) =>
                              updateLabReportValue(
                                sectionIndex,
                                "result",
                                event.target.value,
                              )
                            }
                            placeholder="TODO"
                            disabled={!canWriteReports}
                          />
                        </label>
                        <label>
                          <span>Unit (TODO)</span>
                          <input
                            value={section.values.unit ?? ""}
                            onChange={(event) =>
                              updateLabReportValue(
                                sectionIndex,
                                "unit",
                                event.target.value,
                              )
                            }
                            placeholder="TODO"
                            disabled={!canWriteReports}
                          />
                        </label>
                        <label>
                          <span>Reference range (TODO)</span>
                          <input
                            value={section.values.referenceRange ?? ""}
                            onChange={(event) =>
                              updateLabReportValue(
                                sectionIndex,
                                "referenceRange",
                                event.target.value,
                              )
                            }
                            placeholder="TODO: clinician-approved range"
                            disabled={!canWriteReports}
                          />
                        </label>
                        <label>
                          <span>Flag (TODO)</span>
                          <select
                            value={section.values.flag ?? ""}
                            onChange={(event) =>
                              updateLabReportValue(
                                sectionIndex,
                                "flag",
                                event.target.value,
                              )
                            }
                            disabled={
                              !canWriteReports ||
                              !(section.values.referenceRange ?? "").trim()
                            }
                          >
                            <option value="">No flag</option>
                            <option value="Low">Low</option>
                            <option value="Normal">Normal</option>
                            <option value="High">High</option>
                          </select>
                        </label>
                      </div>
                    ) : null}

                    {section.templateType === "QUALITATIVE" ? (
                      <div className="lab-report-field-grid">
                        <label>
                          <span>Qualitative result</span>
                          <select
                            value={section.values.result ?? ""}
                            onChange={(event) =>
                              updateLabReportValue(
                                sectionIndex,
                                "result",
                                event.target.value,
                              )
                            }
                            disabled={!canWriteReports}
                          >
                            <option value="">Choose result</option>
                            <option value="Positive">Positive</option>
                            <option value="Negative">Negative</option>
                            <option value="Reactive">Reactive</option>
                            <option value="Non-reactive">Non-reactive</option>
                          </select>
                        </label>
                        <label>
                          <span>Additional details (TODO)</span>
                          <input
                            value={section.values.additionalDetails ?? ""}
                            onChange={(event) =>
                              updateLabReportValue(
                                sectionIndex,
                                "additionalDetails",
                                event.target.value,
                              )
                            }
                            placeholder="TODO: method, titre, species, or other approved field"
                            disabled={!canWriteReports}
                          />
                        </label>
                      </div>
                    ) : null}

                    {section.templateType === "BLOOD_GROUP" ? (
                      <div className="lab-report-field-grid">
                        <label>
                          <span>ABO group</span>
                          <select
                            value={section.values.abo ?? ""}
                            onChange={(event) =>
                              updateLabReportValue(
                                sectionIndex,
                                "abo",
                                event.target.value,
                              )
                            }
                            disabled={!canWriteReports}
                          >
                            <option value="">Choose ABO group</option>
                            <option value="A">A</option>
                            <option value="B">B</option>
                            <option value="AB">AB</option>
                            <option value="O">O</option>
                          </select>
                        </label>
                        <label>
                          <span>Rhesus (D)</span>
                          <select
                            value={section.values.rhesus ?? ""}
                            onChange={(event) =>
                              updateLabReportValue(
                                sectionIndex,
                                "rhesus",
                                event.target.value,
                              )
                            }
                            disabled={!canWriteReports}
                          >
                            <option value="">Choose Rh(D)</option>
                            <option value="Positive">Positive</option>
                            <option value="Negative">Negative</option>
                          </select>
                        </label>
                      </div>
                    ) : null}

                    {section.templateType === "DESCRIPTIVE" ? (
                      <label className="lab-report-description-field">
                        <span>Findings (TODO: clinician-defined fields)</span>
                        <textarea
                          rows={4}
                          value={section.values.description ?? ""}
                          onChange={(event) =>
                            updateLabReportValue(
                              sectionIndex,
                              "description",
                              event.target.value,
                            )
                          }
                          placeholder="TODO: enter clinician-approved findings fields"
                          disabled={!canWriteReports}
                        />
                      </label>
                    ) : null}

                    {section.templateType === "CULTURE_SENSITIVITY" ? (
                      <div className="lab-report-culture-fields">
                        <div className="lab-report-field-grid">
                          <label>
                            <span>Organism (TODO)</span>
                            <input
                              value={section.values.organism ?? ""}
                              onChange={(event) =>
                                updateLabReportValue(
                                  sectionIndex,
                                  "organism",
                                  event.target.value,
                                )
                              }
                              placeholder="Clinician-defined organism"
                              disabled={!canWriteReports}
                            />
                          </label>
                          <label>
                            <span>Colony count (TODO)</span>
                            <input
                              value={section.values.colonyCount ?? ""}
                              onChange={(event) =>
                                updateLabReportValue(
                                  sectionIndex,
                                  "colonyCount",
                                  event.target.value,
                                )
                              }
                              placeholder="TODO: approved units/format"
                              disabled={!canWriteReports}
                            />
                          </label>
                        </div>
                        <div className="lab-report-table-wrap">
                          <table className="lab-report-results-table">
                            <thead>
                              <tr>
                                <th>Antibiotic (TODO)</th>
                                <th>Interpretation</th>
                              </tr>
                            </thead>
                            <tbody>
                              {section.sensitivityRows.map((row, rowIndex) => (
                                <tr
                                  key={`${sectionIndex}-antibiotic-${rowIndex}`}
                                >
                                  <td>
                                    <input
                                      aria-label={`Antibiotic for ${section.testName}, row ${rowIndex + 1}`}
                                      value={row.antibiotic}
                                      onChange={(event) =>
                                        updateLabSensitivityRow(
                                          sectionIndex,
                                          rowIndex,
                                          "antibiotic",
                                          event.target.value,
                                        )
                                      }
                                      placeholder="Clinician-defined antibiotic"
                                      disabled={!canWriteReports}
                                    />
                                  </td>
                                  <td>
                                    <select
                                      aria-label={`Sensitivity interpretation for ${section.testName}, row ${rowIndex + 1}`}
                                      value={row.interpretation}
                                      onChange={(event) =>
                                        updateLabSensitivityRow(
                                          sectionIndex,
                                          rowIndex,
                                          "interpretation",
                                          event.target.value,
                                        )
                                      }
                                      disabled={!canWriteReports}
                                    >
                                      <option value="">Choose result</option>
                                      <option value="Sensitive">
                                        Sensitive
                                      </option>
                                      <option value="Intermediate">
                                        Intermediate
                                      </option>
                                      <option value="Resistant">
                                        Resistant
                                      </option>
                                    </select>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <button
                            type="button"
                            className="ghost-action small"
                            onClick={() =>
                              updateLabReportSection(
                                sectionIndex,
                                (current) => ({
                                  ...current,
                                  sensitivityRows: [
                                    ...current.sensitivityRows,
                                    { antibiotic: "", interpretation: "" },
                                  ],
                                }),
                              )
                            }
                            disabled={!canWriteReports}
                          >
                            Add antibiotic row
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>

              <Suspense
                fallback={<RichTextEditorFallback label="Report comment" />}
              >
                <RichTextEditor
                  label="Report comment"
                  value={labReportNarrative}
                  onChange={updateLabReportNarrative}
                  placeholder="Optional comment for this laboratory report."
                  disabled={!canWriteReports}
                  documentMode
                />
              </Suspense>

              <footer className="report-workspace-footer">
                <div className="report-workspace-footer-meta">
                  <label className="inline-toggle">
                    <input
                      type="checkbox"
                      checked={reportForm.criticalFlag}
                      onChange={(event) =>
                        setReportForm((current) => ({
                          ...current,
                          criticalFlag: event.target.checked,
                        }))
                      }
                      disabled={!canWriteReports}
                    />
                    <span>Critical result, notify clinician</span>
                  </label>
                  <span className="report-signed-by">
                    Signed by <strong>{actorName}</strong>
                  </span>
                </div>
                <div className="report-workspace-actions">
                  <button
                    type="button"
                    className="ghost-action"
                    onClick={() => void handlePreviewDraftReport()}
                    disabled={!canWriteReports}
                  >
                    Preview
                  </button>
                  <button
                    type="submit"
                    value="DRAFT"
                    className="ghost-action"
                    disabled={!canWriteReports}
                  >
                    Save draft
                  </button>
                  <button
                    type="submit"
                    value="IN_REVIEW"
                    className="primary-action"
                    disabled={!canWriteReports}
                  >
                    Send for review
                  </button>
                </div>
              </footer>
            </form>
          ) : (
            <div className="report-workspace-empty-state">
              <h2>Select a patient</h2>
              <p>
                Choose a waiting lab report to load its ordered tests and begin
                reporting.
              </p>
            </div>
          )}
        </article>
      </section>
    ) : (
      scanReportsSection
    );

  const sectionMap: Record<NavKey, React.ReactNode> = {
    dashboard: dashboardSection,
    patients: patientSection,
    patientRecords: patientRecordsSection,
    tracking: trackingSection,
    sonography: sonographySection,
    labReports: labReportsSection,
    scanReports: scanReportsSection,
    inventory: inventorySection,
    billing: billingSection,
    analytics: analyticsSection,
    expenses: expensesSection,
    services: servicesSection,
    attendance: attendanceSection,
    referrals: referralDoctorsSection,
    quality: qualitySection,
    auditLogs: auditLogsSection,
    userManagement: userManagementSection,
    alerts: alertsSection,
    settings: settingsSection,
  };

  if (!authReady) {
    return (
      <div className="login-shell">
        <div className="login-backdrop" />
        <section className="login-card compact">
          <h2>Starting MediLab Nexus</h2>
          <p>Restoring your authenticated session.</p>
        </section>
      </div>
    );
  }

  if (!authSession) {
    if (setupStatus?.requiresSetup && showInitialSetupForm) {
      return (
        <div className="login-shell">
          <div className="login-backdrop" aria-hidden="true">
            <div className="login-dna login-dna-left" />
            <div className="login-dna login-dna-right" />
          </div>
          <section className="login-stage" aria-label="Set up MediLab Nexus">
            <div className="login-window-chrome" aria-hidden="true">
              <span className="chrome-dot" />
              <span className="chrome-dot" />
              <span className="chrome-dot" />
            </div>
            <div className="login-window-body">
              <aside className="login-showcase">
                <div className="login-showcase-brand">
                  <img src={logoSrc} alt="MediLab Nexus logo" className="login-stage-logo" />
                </div>
                <p className="eyebrow">First-time setup</p>
                <h1>Register the first administrator and secure the workspace.</h1>
                <p className="login-showcase-copy">
                  This setup creates the initial administrator account for lab, imaging,
                  billing, and system operations.
                </p>
                <div className="login-showcase-pills">
                  <span>Role-based access</span>
                  <span>Audit-ready setup</span>
                  <span>Hosted desktop shell</span>
                  <span>Facility profile defaults</span>
                </div>
                <div className="login-support-card">
                  <div className="login-support-note">
                    <small>Powered by Fordix Technologies. Administrator access can add the remaining staff accounts after setup.</small>
                  </div>
                </div>
              </aside>
              <section className="login-panel">
                <div className="section-head compact-head">
                  <div>
                    <h2>First administrator setup</h2>
                    <p className="login-status">
                      Use a secure username and PIN for the primary operations account.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="ghost-action small"
                    onClick={() => setShowInitialSetupForm(false)}
                  >
                    Back to sign in
                  </button>
                </div>
                <form className="login-form" onSubmit={handleInitialSetup}>
                  <label className="login-field">
                <span>Full name</span>
                <input
                  value={setupForm.admin.displayName}
                  onChange={(event) =>
                    setSetupForm((current) => ({
                      ...current,
                      admin: {
                        ...current.admin,
                        displayName: event.target.value,
                      },
                    }))
                  }
                  placeholder="Administrator full name"
                  required
                />
              </label>
                  <label className="login-field">
                <span>Username</span>
                <input
                  value={setupForm.admin.username}
                  onChange={(event) =>
                    setSetupForm((current) => ({
                      ...current,
                      admin: {
                        ...current.admin,
                        username: event.target.value,
                      },
                    }))
                  }
                  placeholder="Choose a username"
                  required
                />
              </label>
                  <label className="login-field">
                <span>PIN</span>
                <div className="password-field">
                  <input
                    type={passwordVisibility.login ? "text" : "password"}
                    inputMode="numeric"
                    value={setupForm.admin.pin}
                    onChange={(event) =>
                      setSetupForm((current) => ({
                        ...current,
                        admin: {
                          ...current.admin,
                          pin: event.target.value,
                        },
                      }))
                    }
                    placeholder="Create a secure PIN"
                    required
                  />
                  <button
                    type="button"
                    className="field-action-button"
                    onClick={() => togglePasswordVisibility("login")}
                  >
                    {passwordVisibility.login ? "Hide" : "Show"}
                  </button>
                </div>
                  </label>
                  <button
                    type="submit"
                    className="primary-action full-width login-submit"
                  >
                    Create administrator and open workspace
                  </button>
                </form>
                <p className="login-status">
                  This first registration uses the configured facility defaults for
                  the workspace and unlocks user management.
                </p>
                {statusText !== "Ready to connect" && statusText !== "Signed out" ? (
                  <div className="inline-status-panel" role="status" aria-live="polite">
                    {statusText}
                  </div>
                ) : null}
              </section>
            </div>
          </section>
        </div>
      );
    }

    return (
      <div className="login-shell">
        <div className="login-backdrop" aria-hidden="true">
          <div className="login-dna login-dna-left" />
          <div className="login-dna login-dna-right" />
        </div>
        <section className="login-stage" aria-label="Sign in to MediLab Nexus">
          <div className="login-window-chrome" aria-hidden="true">
            <span className="chrome-dot" />
            <span className="chrome-dot" />
            <span className="chrome-dot" />
          </div>
          <div className="login-window-body">
            <aside className="login-showcase">
              <div className="login-showcase-brand">
                <img src={logoSrc} alt="MediLab Nexus logo" className="login-stage-logo" />
              </div>
              <p className="eyebrow">Diagnostic operations portal</p>
              <h1>Run lab, imaging, billing, and system workflows from one portal.</h1>
              <p className="login-showcase-copy">
                Sign in to continue with patient intake, report drafting, collections,
                attendance, and audit-ready administration.
              </p>
              <div className="login-showcase-pills">
                <span>Lab reports</span>
                <span>Imaging workflow</span>
                <span>Billing and referrals</span>
                <span>System controls</span>
              </div>
              <div className="login-support-card">
                <div className="login-support-note">
                  <small>
                    Powered by Fordix Technologies. Desktop installs open the hosted MediLab workspace, so the live
                    deployment stays in sync across web and desktop.
                  </small>
                </div>
              </div>
            </aside>
            <section className="login-panel">
                <div className="login-brand">
                  <img src={logoSrc} alt="MediLab Nexus logo" />
                  <div>
                    <strong>MediLab Nexus</strong>
                    <span>Diagnostic Operations Portal</span>
                    <small>Powered by Fordix Technologies</small>
                  </div>
                </div>
              <div>
                <h2>Sign in</h2>
                <p className="login-status">
                  Continue where your role-specific portal left off.
                </p>
              </div>
              <form className="login-form" onSubmit={handleLogin}>
                <label className="login-field">
              <span>Username</span>
              <input
                value={loginForm.username}
                onChange={(event) =>
                      {
                        setLoginError("");
                        setLoginForm((current) => ({
                          ...current,
                          username: event.target.value,
                        }));
                      }
                }
                placeholder="Username"
                required
              />
                </label>
                <label className="login-field">
              <span>PIN</span>
              <div className="password-field">
                <input
                  type={passwordVisibility.login ? "text" : "password"}
                  inputMode="numeric"
                  value={loginForm.pin}
                  onChange={(event) =>
                      {
                        setLoginError("");
                        setLoginForm((current) => ({
                          ...current,
                          pin: event.target.value,
                        }));
                      }
                  }
                  placeholder="PIN"
                  required
                />
                <button
                  type="button"
                  className="field-action-button"
                  onClick={() => togglePasswordVisibility("login")}
                >
                  {passwordVisibility.login ? "Hide" : "Show"}
                </button>
              </div>
                </label>
                {loginError ? <p className="login-error" role="alert">{loginError}</p> : null}
                <div className="login-panel-meta">
                  <label className="inline-toggle">
                    <input type="checkbox" defaultChecked />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    className="login-link-button"
                    onClick={() =>
                      setStatusText(
                        "Contact your administrator to reset or rotate your PIN.",
                      )
                    }
                  >
                    Forgot PIN?
                  </button>
                </div>
                <button
                  type="submit"
                  className="primary-action full-width login-submit"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className="ghost-action full-width"
                  onClick={() => {
                    if (setupStatus?.requiresSetup) {
                      setShowInitialSetupForm(true);
                      return;
                    }

                    if (!setupStatus) {
                      setStatusText(
                        "Database setup is not ready. Confirm the PostgreSQL connection and run the schema push before registering the first administrator.",
                      );
                      return;
                    }

                    setStatusText(
                      "Initial administrator setup is already complete. Sign in as an administrator to create or manage user accounts.",
                    );
                  }}
                >
                  Register first admin
                </button>
              </form>
              {statusText !== "Ready to connect" && statusText !== "Signed out" ? (
                <div className="inline-status-panel" role="status" aria-live="polite">
                  {statusText}
                </div>
              ) : null}
            </section>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="nav-toggle"
            aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={sidebarOpen}
            aria-controls="portal-sidebar"
            onClick={() => setSidebarOpen((current) => !current)}
          >
            Menu
          </button>
          <div className="brand-lockup">
            <img
              src={logoSrc}
              alt="MediLab Nexus logo"
              className="brand-logo topbar-logo"
            />
            <div className="brand-meta">
              <strong>MediLab Nexus</strong>
              <span>
                {visibleNavItems.find((item) => item.key === activeNav)?.label ??
                  "Workspace"}
              </span>
              <small>Powered by Fordix Technologies</small>
            </div>
          </div>
          <div className="search-shell">
            <input
              ref={searchInputRef}
              value={globalQuery}
              onChange={(event) => setGlobalQuery(event.target.value)}
              aria-label="Search patients, trace codes, or phone numbers"
              placeholder="Search by Trace Code, name, or phone"
            />
            <kbd>Ctrl K</kbd>
            {globalQuery.trim() ? (
              <div className="global-search-results" role="listbox">
                {searchMatches.length > 0 ? (
                  searchMatches.map((patient) => (
                    <button
                      key={patient.id}
                      type="button"
                      className="global-search-result"
                      onClick={() => {
                        openPatient(patient, "patientRecords");
                        setGlobalQuery("");
                      }}
                    >
                      <strong>
                        {patient.firstName} {patient.middleName ?? ""} {patient.lastName}
                      </strong>
                      <span>
                        {patient.traceCode} · {patient.phone || "No phone recorded"}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="global-search-empty">No patient matches found.</div>
                )}
              </div>
            ) : null}
          </div>
        </div>
        <div className="topbar-right">
          <span className={`sync-chip ${syncTone.tone}`}>{syncTone.label}</span>
          <div className="bell-shell">
            <button
              type="button"
              className="icon-button bell-button"
              aria-label={bellOpen ? "Close alerts panel" : "Open alerts panel"}
              aria-expanded={bellOpen}
              aria-controls="alerts-panel"
              aria-haspopup="dialog"
              onClick={() => setBellOpen((current) => !current)}
            >
              Alerts
              {incomingAlerts.length > 0 ? (
                <span className="bell-count">{incomingAlerts.length}</span>
              ) : null}
            </button>
            {bellOpen ? (
              <InternalBellPanel
                panelId="alerts-panel"
                bellForm={bellForm}
                setBellForm={setBellForm}
                bellRecipientOptions={bellRecipientOptions}
                handleBellSubmit={handleBellSubmit}
                incomingAlerts={incomingAlerts}
                dismissIncomingAlert={dismissIncomingAlert}
                onClose={() => setBellOpen(false)}
              />
            ) : null}
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
            onClick={() =>
              setTheme((current) => (current === "light" ? "dark" : "light"))
            }
          >
            {theme === "light" ? "Dark mode" : "Light mode"}
          </button>
          <div className="user-pill">
            <div className="avatar-badge">
              {actorName
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div>
              <strong>{actorName}</strong>
              <span>{currentRole}</span>
            </div>
          </div>
        </div>
      </header>

      {statusText !== "Ready to connect" && statusText !== "Signed out" ? (
        <div className="workspace-status-banner" role="status" aria-live="polite">
          {statusText}
        </div>
      ) : null}

      {sidebarOpen ? (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <div className={`workspace ${sidebarOpen ? "sidebar-visible" : ""}`}>
        <aside id="portal-sidebar" className={`sidebar ${sidebarOpen ? "open" : ""}`}>
          <div className="sidebar-brand">
            <img src={logoSrc} alt="MediLab Nexus logo" />
            <div>
              <strong>MediLab Nexus</strong>
              <span>Diagnostic Management System</span>
            </div>
          </div>
          <div className="sidebar-portal-card">
            <p className="eyebrow">{portalProfile?.label ?? "Workspace"}</p>
            <strong>{roleCopy[currentRole].title}</strong>
            <span className="sidebar-status-line">{bootstrap.facility.name}</span>
          </div>
          <div className="sidebar-user-card">
            <div className="avatar-badge">
              {actorName
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="sidebar-user-main">
              <strong>{actorName}</strong>
              <span>{currentRole}</span>
            </div>
            <button
              type="button"
              className="ghost-action small"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
          <nav className="nav-list grouped" aria-label="Portal navigation">
            {visibleNavSections.map((section) => (
              <div key={section.key} className="nav-section">
                <p className="nav-section-label">{section.label}</p>
                <div className="nav-section-items">
                  {section.items.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      className={`nav-item ${activeNav === item.key ? "active" : ""}`}
                      aria-current={activeNav === item.key ? "page" : undefined}
                      onClick={() => {
                        setActiveNav(item.key);
                        setSidebarOpen(false);
                      }}
                    >
                      <span className="nav-icon">{item.short}</span>
                      <span>{item.label}</span>
                      {item.key === "alerts" && incomingAlerts.length > 0 ? (
                        <span className="nav-count">
                          {incomingAlerts.length}
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <div className="sidebar-footer">
            <p>Connection: {syncTone.label}</p>
            <div className="developer-lockup sidebar-developer-lockup">
              <div className="developer-badge">Powered by</div>
              <div className="developer-copy compact">
                <strong>Fordix Technologies</strong>
                <span>Technology partner for MediLab Nexus</span>
              </div>
            </div>
          </div>
        </aside>

        <main className="main-content">
          <div className="page-head">
            <div>
              <p className="eyebrow">
                {visibleNavItems.find((item) => item.key === activeNav)
                  ?.label ??
                  navItems.find((item) => item.key === activeNav)?.label}
              </p>
              <h2>{portalProfile?.label ?? roleCopy[currentRole].title}</h2>
              <p className="page-head-support">{bootstrap.facility.name}</p>
            </div>
            <div className="quick-actions">
              {(portalQuickActions.length > 0
                ? portalQuickActions
                : defaultPortalActions
              )
                .slice(0, 2)
                .map((action) => (
                  <button
                    key={action.label}
                    type="button"
                    className={
                      action.tone === "primary"
                        ? "primary-action small"
                        : "ghost-action small"
                    }
                    onClick={() => setActiveNav(action.target)}
                  >
                    {action.label}
                  </button>
                ))}
            </div>
          </div>
          {sectionMap[activeNav]}
        </main>
      </div>
    </div>
  );
}
