import type {
  AlertSeverity,
  FlowStatus,
  PatientCondition,
  SalineStatus
} from "@/types/mednova";

export type DeviceConnectionStatus = "online" | "offline" | "unstable";

export interface PatientMonitor {
  id: string;
  name: string;
  patientId: string;
  bedNumber: string;
  ward: string;
  salineLevelPercent: number;
  salineStatus: SalineStatus;
  flowStatus: FlowStatus;
  flowRateMlPerMinute: number;
  deviceStatus: DeviceConnectionStatus;
  alertSeverity: AlertSeverity | "none";
  condition: PatientCondition;
  lastUpdated: string;
}

export interface DashboardStat {
  label: string;
  value: string;
  detail: string;
  tone: "primary" | "success" | "warning" | "danger";
}
