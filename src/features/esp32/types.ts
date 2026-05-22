import type { AlertSeverity, AlertType, FlowStatus } from "@/types/mednova";
import type { DeviceConnectionStatus } from "@/features/dashboard/types";

export interface Esp32TelemetryPayload {
  patientId: string;
  deviceId?: string;
  salineLevel: number;
  salineLevelPercent?: number;
  flowStatus: FlowStatus;
  flowRateMlPerMinute?: number;
  deviceStatus: DeviceConnectionStatus;
  signalStrength?: number;
  batteryPercent?: number;
  timestamp?: string | number | object;
}

export interface NormalizedEsp32TelemetryPayload
  extends Required<
    Pick<
      Esp32TelemetryPayload,
      | "patientId"
      | "deviceId"
      | "salineLevel"
      | "salineLevelPercent"
      | "flowStatus"
      | "flowRateMlPerMinute"
      | "deviceStatus"
    >
  > {
  signalStrength?: number;
  batteryPercent?: number;
  timestamp?: string | number | object;
}

export interface Esp32ValidationResult {
  valid: boolean;
  errors: string[];
  payload?: NormalizedEsp32TelemetryPayload;
}

export interface Esp32AlertClassification {
  severity: AlertSeverity;
  type: AlertType;
  message: string;
}

export interface Esp32IngestionResult {
  patientId: string;
  deviceId: string;
  alert: Esp32AlertClassification | null;
  alerts: Esp32AlertClassification[];
  paths: string[];
}

export interface Esp32SimulatorOptions {
  patientId: string;
  deviceId?: string;
  intervalMs?: number;
  startSalineLevel?: number;
}
