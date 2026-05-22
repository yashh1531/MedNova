import type {
  DeviceConnectionStatus,
  FirebaseDeviceRecord,
  FirebasePatientRecord,
  FirebaseTelemetryRecord
} from "@/features/dashboard/types";
import type { DeviceHeartbeatStatus, DeviceMonitor } from "@/features/devices/types";
import type { PatientCondition } from "@/types/mednova";

const STALE_HEARTBEAT_MS = 60_000;
const WARNING_SIGNAL_STRENGTH = -82;
const LOW_BATTERY_PERCENT = 15;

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

function formatRelativeTime(timestamp: number | undefined, now: number) {
  if (!timestamp) {
    return "No sync yet";
  }

  const diffSeconds = Math.max(0, Math.floor((now - timestamp) / 1000));

  if (diffSeconds < 10) {
    return "Just now";
  }

  if (diffSeconds < 60) {
    return `${diffSeconds} sec ago`;
  }

  const minutes = Math.floor(diffSeconds / 60);

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  return `${Math.floor(minutes / 60)} hr ago`;
}

function getHeartbeatStatus(
  timestamp: number | undefined,
  now: number
): DeviceHeartbeatStatus {
  if (!timestamp) {
    return "missing";
  }

  return now - timestamp > STALE_HEARTBEAT_MS ? "stale" : "healthy";
}

function getDeviceStatus(
  device: FirebaseDeviceRecord | undefined,
  telemetry: FirebaseTelemetryRecord | undefined,
  heartbeatStatus: DeviceHeartbeatStatus
): DeviceConnectionStatus {
  if (heartbeatStatus !== "healthy") {
    return "offline";
  }

  return telemetry?.deviceStatus ?? device?.connectionStatus ?? device?.status ?? "online";
}

function getTelemetryHealth({
  status,
  signalStrength,
  batteryPercent,
  heartbeatStatus
}: {
  status: DeviceConnectionStatus;
  signalStrength?: number | null;
  batteryPercent?: number | null;
  heartbeatStatus: DeviceHeartbeatStatus;
}): PatientCondition {
  if (status === "offline" || heartbeatStatus !== "healthy") {
    return "emergency";
  }

  if (
    status === "unstable" ||
    (typeof signalStrength === "number" &&
      signalStrength < WARNING_SIGNAL_STRENGTH) ||
    (typeof batteryPercent === "number" && batteryPercent <= LOW_BATTERY_PERCENT)
  ) {
    return "warning";
  }

  return "stable";
}

function getDeviceMessage(monitor: {
  status: DeviceConnectionStatus;
  heartbeatStatus: DeviceHeartbeatStatus;
  signalStrength?: number | null;
  batteryPercent?: number | null;
}) {
  if (monitor.status === "offline" || monitor.heartbeatStatus === "stale") {
    return "Heartbeat stale or device offline";
  }

  if (monitor.heartbeatStatus === "missing") {
    return "Waiting for first heartbeat";
  }

  if (
    typeof monitor.signalStrength === "number" &&
    monitor.signalStrength < WARNING_SIGNAL_STRENGTH
  ) {
    return "Weak device signal";
  }

  if (
    typeof monitor.batteryPercent === "number" &&
    monitor.batteryPercent <= LOW_BATTERY_PERCENT
  ) {
    return "Low device battery";
  }

  if (monitor.status === "unstable") {
    return "Telemetry readings unstable";
  }

  return "Device telemetry healthy";
}

export function buildDeviceMonitors({
  patients,
  telemetry,
  devices,
  now
}: {
  patients: Record<string, FirebasePatientRecord>;
  telemetry: Record<string, FirebaseTelemetryRecord>;
  devices: Record<string, FirebaseDeviceRecord>;
  now: number;
}): DeviceMonitor[] {
  return Object.entries(patients)
    .map(([patientId, patient]) => {
      const deviceId = patient.deviceId;
      const device = devices[deviceId];
      const patientTelemetry = telemetry[patientId];
      const lastSeenTimestamp = toTimestamp(
        device?.lastSeenAt ??
          patientTelemetry?.updatedAt ??
          patientTelemetry?.recordedAt ??
          patientTelemetry?.timestamp
      );
      const heartbeatStatus = getHeartbeatStatus(lastSeenTimestamp, now);
      const status = getDeviceStatus(device, patientTelemetry, heartbeatStatus);
      const signalStrength =
        device?.signalStrength ?? patientTelemetry?.signalStrength ?? null;
      const batteryPercent =
        device?.batteryPercent ?? patientTelemetry?.batteryPercent ?? null;
      const telemetryHealth = getTelemetryHealth({
        status,
        signalStrength,
        batteryPercent,
        heartbeatStatus
      });
      const alertSeverity: DeviceMonitor["alertSeverity"] =
        telemetryHealth === "emergency"
          ? "emergency"
          : telemetryHealth === "warning"
            ? "warning"
            : "none";

      return {
        deviceId,
        patientId: patient.patientId ?? patientId,
        patientName: patient.name,
        bedNumber: patient.bedNumber,
        ward: patient.ward ?? "Unassigned ward",
        status,
        heartbeatStatus,
        telemetryHealth,
        alertSeverity,
        lastHeartbeat: formatRelativeTime(lastSeenTimestamp, now),
        lastSync: formatRelativeTime(
          toTimestamp(patientTelemetry?.updatedAt ?? patientTelemetry?.timestamp),
          now
        ),
        lastSeenTimestamp,
        signalStrength,
        batteryPercent,
        message: getDeviceMessage({
          status,
          heartbeatStatus,
          signalStrength,
          batteryPercent
        })
      };
    })
    .sort((first, second) => {
      const rank = { emergency: 0, warning: 1, stable: 2 };
      return (
        rank[first.telemetryHealth] - rank[second.telemetryHealth] ||
        first.bedNumber.localeCompare(second.bedNumber)
      );
    });
}
