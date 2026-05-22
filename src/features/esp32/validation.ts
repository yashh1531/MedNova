import type {
  Esp32TelemetryPayload,
  Esp32ValidationResult,
  NormalizedEsp32TelemetryPayload
} from "@/features/esp32/types";
import type { DeviceConnectionStatus } from "@/features/dashboard/types";
import type { FlowStatus } from "@/types/mednova";

const flowStatuses: FlowStatus[] = ["normal", "slow", "interrupted", "blocked"];
const deviceStatuses: DeviceConnectionStatus[] = [
  "online",
  "offline",
  "unstable"
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isFlowStatus(value: unknown): value is FlowStatus {
  return typeof value === "string" && flowStatuses.includes(value as FlowStatus);
}

function isDeviceStatus(value: unknown): value is DeviceConnectionStatus {
  return (
    typeof value === "string" &&
    deviceStatuses.includes(value as DeviceConnectionStatus)
  );
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function clampSalineLevel(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function validateEsp32TelemetryPayload(
  input: unknown
): Esp32ValidationResult {
  const errors: string[] = [];

  if (!isRecord(input)) {
    return {
      valid: false,
      errors: ["Payload must be a JSON object."]
    };
  }

  const patientId = input.patientId;
  const deviceId = input.deviceId;
  const salineLevel = input.salineLevel;
  const salineLevelPercent = input.salineLevelPercent;
  const flowStatus = input.flowStatus;
  const flowRateMlPerMinute = input.flowRateMlPerMinute;
  const deviceStatus = input.deviceStatus;
  const signalStrength = input.signalStrength;
  const batteryPercent = input.batteryPercent;

  if (typeof patientId !== "string" || patientId.trim().length === 0) {
    errors.push("patientId is required and must be a non-empty string.");
  }

  if (deviceId !== undefined && typeof deviceId !== "string") {
    errors.push("deviceId must be a string when provided.");
  }

  if (!isNumber(salineLevel)) {
    errors.push("salineLevel is required and must be a number.");
  } else if (salineLevel < 0 || salineLevel > 100) {
    errors.push("salineLevel must be between 0 and 100.");
  }

  if (
    salineLevelPercent !== undefined &&
    (!isNumber(salineLevelPercent) ||
      salineLevelPercent < 0 ||
      salineLevelPercent > 100)
  ) {
    errors.push("salineLevelPercent must be between 0 and 100 when provided.");
  }

  if (!isFlowStatus(flowStatus)) {
    errors.push("flowStatus must be normal, slow, interrupted, or blocked.");
  }

  if (
    flowRateMlPerMinute !== undefined &&
    (!isNumber(flowRateMlPerMinute) || flowRateMlPerMinute < 0)
  ) {
    errors.push("flowRateMlPerMinute must be a positive number when provided.");
  }

  if (!isDeviceStatus(deviceStatus)) {
    errors.push("deviceStatus must be online, offline, or unstable.");
  }

  if (signalStrength !== undefined && !isNumber(signalStrength)) {
    errors.push("signalStrength must be a number when provided.");
  }

  if (
    batteryPercent !== undefined &&
    (!isNumber(batteryPercent) || batteryPercent < 0 || batteryPercent > 100)
  ) {
    errors.push("batteryPercent must be between 0 and 100 when provided.");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const normalized: NormalizedEsp32TelemetryPayload = {
    patientId: String(patientId).trim(),
    deviceId:
      typeof deviceId === "string" && deviceId.trim().length > 0
        ? deviceId.trim()
        : `device-${String(patientId).trim()}`,
    salineLevel: clampSalineLevel(salineLevel as number),
    salineLevelPercent: clampSalineLevel(
      (salineLevelPercent as number | undefined) ?? (salineLevel as number)
    ),
    flowStatus: flowStatus as FlowStatus,
    flowRateMlPerMinute: Math.max(
      0,
      Math.round((flowRateMlPerMinute as number | undefined) ?? 0)
    ),
    deviceStatus: deviceStatus as DeviceConnectionStatus,
    signalStrength: signalStrength as number | undefined,
    batteryPercent: batteryPercent as number | undefined,
    timestamp: input.timestamp as Esp32TelemetryPayload["timestamp"]
  };

  return {
    valid: true,
    errors: [],
    payload: normalized
  };
}
