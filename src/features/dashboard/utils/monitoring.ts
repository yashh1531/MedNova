import type { AlertSeverity, AlertType } from "@/types/mednova";
import type {
  DashboardStat,
  DeviceConnectionStatus,
  FirebaseAlertRecord,
  FirebaseDeviceRecord,
  FirebasePatientRecord,
  FirebaseTelemetryRecord,
  PatientMonitor
} from "@/features/dashboard/types";

const STALE_DEVICE_MS = 60_000;

function toTimestamp(value: unknown) {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? undefined : parsed;
  }

  return undefined;
}

export function formatRelativeTime(value: unknown) {
  const timestamp = toTimestamp(value);

  if (!timestamp) {
    return "No telemetry";
  }

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));

  if (diffSeconds < 10) {
    return "Just now";
  }

  if (diffSeconds < 60) {
    return `${diffSeconds} sec ago`;
  }

  const diffMinutes = Math.floor(diffSeconds / 60);

  if (diffMinutes < 60) {
    return `${diffMinutes} min ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  return `${diffHours} hr ago`;
}

function getSalineStatus(level: number) {
  if (level <= 5) {
    return "empty";
  }

  if (level <= 20) {
    return "low";
  }

  return "normal";
}

function getDeviceStatus(
  telemetry?: FirebaseTelemetryRecord,
  device?: FirebaseDeviceRecord
): DeviceConnectionStatus {
  const explicitStatus = telemetry?.deviceStatus ?? device?.connectionStatus ?? device?.status;
  const lastSeen = toTimestamp(device?.lastSeenAt ?? telemetry?.updatedAt ?? telemetry?.recordedAt ?? telemetry?.timestamp);

  if (explicitStatus) {
    return explicitStatus;
  }

  if (lastSeen && Date.now() - lastSeen > STALE_DEVICE_MS) {
    return "offline";
  }

  return "online";
}

function getAlertSeverity(alerts: FirebaseAlertRecord[]) {
  if (alerts.some((alert) => alert.severity === "emergency")) {
    return "emergency";
  }

  if (alerts.some((alert) => alert.severity === "warning")) {
    return "warning";
  }

  return "none";
}

function getAlertTypes(alerts: FirebaseAlertRecord[]) {
  return Array.from(new Set(alerts.map((alert) => alert.type)));
}

function getInferredAlertTypes({
  deviceStatus,
  salineLevel,
  flowStatus,
  telemetry,
  device
}: {
  deviceStatus: DeviceConnectionStatus;
  salineLevel: number;
  flowStatus: string;
  telemetry?: FirebaseTelemetryRecord;
  device?: FirebaseDeviceRecord;
}) {
  const inferredAlerts: AlertType[] = [];
  const signalStrength = device?.signalStrength ?? telemetry?.signalStrength;
  const batteryPercent = device?.batteryPercent ?? telemetry?.batteryPercent;

  if (deviceStatus === "offline") {
    inferredAlerts.push("device_offline");
  }

  if (deviceStatus === "unstable") {
    inferredAlerts.push("unstable_telemetry");
  }

  if (typeof signalStrength === "number" && signalStrength < -82) {
    inferredAlerts.push("unstable_telemetry");
  }

  if (typeof batteryPercent === "number" && batteryPercent <= 15) {
    inferredAlerts.push("unstable_telemetry");
  }

  if (salineLevel <= 5) {
    inferredAlerts.push("empty_saline");
  } else if (salineLevel <= 20) {
    inferredAlerts.push("low_saline");
  }

  if (flowStatus === "interrupted") {
    inferredAlerts.push("flow_interrupted");
  }

  if (flowStatus === "blocked") {
    inferredAlerts.push("possible_blockage");
  }

  if (flowStatus === "slow") {
    inferredAlerts.push("slow_flow");
  }

  return inferredAlerts;
}

function getDerivedAlertSeverity(alertTypes: AlertType[]) {
  if (
    alertTypes.some((type) =>
      [
        "empty_saline",
        "flow_interrupted",
        "possible_blockage",
        "device_offline"
      ].includes(type)
    )
  ) {
    return "emergency";
  }

  if (alertTypes.length > 0) {
    return "warning";
  }

  return "none";
}

function getCondition(
  alertSeverity: AlertSeverity | "none",
  deviceStatus: DeviceConnectionStatus,
  salineLevel: number,
  flowStatus?: string
) {
  if (
    alertSeverity === "emergency" ||
    deviceStatus === "offline" ||
    salineLevel <= 5 ||
    flowStatus === "interrupted" ||
    flowStatus === "blocked"
  ) {
    return "emergency";
  }

  if (
    alertSeverity === "warning" ||
    deviceStatus === "unstable" ||
    salineLevel <= 20 ||
    flowStatus === "slow"
  ) {
    return "warning";
  }

  return "stable";
}

export function getAlertMessage(patient: PatientMonitor) {
  if (patient.alertMessage) {
    return patient.alertMessage;
  }

  if (patient.alertTypes.includes("empty_saline")) {
    return "Saline bottle empty";
  }

  if (patient.alertTypes.includes("low_saline")) {
    return "Low saline level";
  }

  if (patient.alertTypes.includes("flow_interrupted")) {
    return "IV flow interrupted";
  }

  if (patient.alertTypes.includes("device_offline")) {
    return "Device offline";
  }

  if (patient.alertTypes.includes("unstable_telemetry")) {
    return "Unstable telemetry readings";
  }

  if (patient.flowStatus === "blocked") {
    return "Possible IV flow blockage";
  }

  return "Patient requires attention";
}

export function buildPatientMonitor(
  patientId: string,
  patient: FirebasePatientRecord,
  telemetry?: FirebaseTelemetryRecord,
  device?: FirebaseDeviceRecord,
  alerts: FirebaseAlertRecord[] = []
): PatientMonitor {
  const salineLevel = Math.max(
    0,
    Math.min(100, telemetry?.salineLevelPercent ?? telemetry?.salineLevel ?? 0)
  );
  const deviceStatus = getDeviceStatus(telemetry, device);
  const activeAlerts = alerts.filter((alert) => !alert.resolvedAt);
  const flowStatus = telemetry?.flowStatus ?? "interrupted";
  const alertTypes = Array.from(
    new Set([
      ...getAlertTypes(activeAlerts),
      ...getInferredAlertTypes({
        deviceStatus,
        salineLevel,
        flowStatus,
        telemetry,
        device
      })
    ])
  );
  const alertSeverity =
    getDerivedAlertSeverity(alertTypes) !== "none"
      ? getDerivedAlertSeverity(alertTypes)
      : telemetry?.alertSeverity ?? getAlertSeverity(activeAlerts);
  const condition = getCondition(alertSeverity, deviceStatus, salineLevel, flowStatus);
  const timestamp =
    telemetry?.recordedAt ?? telemetry?.updatedAt ?? telemetry?.timestamp ?? device?.lastSeenAt;
  const firstAlert = activeAlerts.find((alert) => alert.severity === alertSeverity);

  return {
    id: patient.id ?? patientId,
    name: patient.name,
    patientId: patient.patientId ?? patientId,
    bedNumber: patient.bedNumber,
    ward: patient.ward ?? "Unassigned ward",
    salineLevelPercent: salineLevel,
    salineStatus: telemetry?.salineStatus ?? getSalineStatus(salineLevel),
    flowStatus,
    flowRateMlPerMinute: telemetry?.flowRateMlPerMinute ?? 0,
    deviceStatus,
    alertSeverity,
    alertMessage: firstAlert?.message,
    alertTypes,
    condition,
    lastUpdated: formatRelativeTime(timestamp),
    lastUpdatedTimestamp: toTimestamp(timestamp)
  };
}

export function buildDashboardStats(patients: PatientMonitor[]): DashboardStat[] {
  const onlineDevices = patients.filter(
    (patient) => patient.deviceStatus === "online"
  ).length;
  const stable = patients.filter((patient) => patient.condition === "stable").length;
  const warnings = patients.filter(
    (patient) => patient.condition === "warning"
  ).length;
  const emergencies = patients.filter(
    (patient) => patient.condition === "emergency"
  ).length;

  return [
    {
      label: "Patients Online",
      value: String(patients.length),
      detail: `${onlineDevices} active IV monitors`,
      tone: "primary"
    },
    {
      label: "Stable",
      value: String(stable),
      detail: "No immediate action",
      tone: "success"
    },
    {
      label: "Warnings",
      value: String(warnings),
      detail: "Low saline or unstable link",
      tone: "warning"
    },
    {
      label: "Emergencies",
      value: String(emergencies),
      detail: "Immediate nurse response",
      tone: "danger"
    }
  ];
}
