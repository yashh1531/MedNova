export type PatientCondition = "stable" | "warning" | "emergency";

export type SalineStatus = "normal" | "low" | "empty";

export type FlowStatus = "normal" | "slow" | "interrupted" | "blocked";

export type AlertSeverity = "warning" | "emergency";

export type AlertType =
  | "low_saline"
  | "empty_saline"
  | "slow_flow"
  | "flow_interrupted"
  | "possible_blockage"
  | "device_offline"
  | "unstable_telemetry";

export interface Patient {
  id: string;
  patientId: string;
  name: string;
  bedNumber: string;
  ward: string;
  assignedNurseId: string;
  deviceId: string;
  condition: PatientCondition;
}

export interface DeviceTelemetry {
  deviceId: string;
  patientId: string;
  salineLevelPercent: number;
  salineLevel?: number;
  salineWeightGrams: number;
  flowRateMlPerMinute: number;
  flowStatus: FlowStatus;
  salineStatus: SalineStatus;
  deviceStatus?: "online" | "offline" | "unstable";
  recordedAt: string;
  timestamp?: string | number | object;
}

export interface PatientAlert {
  id: string;
  patientId: string;
  deviceId: string;
  severity: AlertSeverity;
  type: AlertType;
  message: string;
  acknowledged: boolean;
  createdAt: string;
}
