import type { AlertSeverity, AlertType, PatientCondition } from "@/types/mednova";
import type { DeviceConnectionStatus } from "@/features/dashboard/types";
import type { FlowStatus } from "@/types/mednova";

export type AlertLevel = PatientCondition;

export interface TelemetryAlertInput {
  patientId: string;
  deviceId: string;
  salineLevel: number;
  flowStatus: FlowStatus;
  flowRateMlPerMinute: number;
  deviceStatus: DeviceConnectionStatus;
  signalStrength?: number;
  batteryPercent?: number;
}

export interface TelemetryAlertRule {
  type: AlertType;
  severity: AlertSeverity;
  level: Exclude<AlertLevel, "stable">;
  message: string;
  isActive: (input: TelemetryAlertInput) => boolean;
}

export interface EvaluatedTelemetryAlert {
  patientId: string;
  deviceId: string;
  type: AlertType;
  severity: AlertSeverity;
  level: Exclude<AlertLevel, "stable">;
  message: string;
}

export interface AlertEvaluationResult {
  level: AlertLevel;
  severity: AlertSeverity | "none";
  activeAlerts: EvaluatedTelemetryAlert[];
  resolvedAlertTypes: AlertType[];
}
