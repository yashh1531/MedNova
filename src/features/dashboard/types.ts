import type {
  AlertSeverity,
  AlertType,
  FlowStatus,
  PatientCondition,
  SalineStatus
} from "@/types/mednova";
import type { DeviceMonitor } from "@/features/devices/types";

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
  alertMessage?: string;
  alertTypes: AlertType[];
  condition: PatientCondition;
  lastUpdated: string;
  lastUpdatedTimestamp?: number;
}

export interface DashboardStat {
  label: string;
  value: string;
  detail: string;
  tone: "primary" | "success" | "warning" | "danger";
}

export interface FirebasePatientRecord {
  id?: string;
  patientId?: string;
  name: string;
  bedNumber: string;
  ward?: string;
  assignedNurseId: string;
  status?: PatientCondition;
  condition?: PatientCondition;
  deviceId: string;
  createdAt?: string | number;
  updatedAt?: string | number;
}

export interface FirebaseTelemetryRecord {
  patientId: string;
  deviceId?: string;
  salineLevel?: number;
  salineLevelPercent?: number;
  salineWeightGrams?: number;
  flowRateMlPerMinute?: number;
  flowStatus: FlowStatus;
  salineStatus?: SalineStatus;
  deviceStatus?: DeviceConnectionStatus;
  signalStrength?: number | null;
  batteryPercent?: number | null;
  alertSeverity?: AlertSeverity | "none";
  timestamp?: string | number | object;
  recordedAt?: string | number;
  updatedAt?: string | number;
}

export interface FirebaseDeviceRecord {
  id?: string;
  deviceId?: string;
  patientId?: string;
  status?: DeviceConnectionStatus;
  connectionStatus?: DeviceConnectionStatus;
  lastSeenAt?: string | number;
  batteryPercent?: number | null;
  signalStrength?: number | null;
}

export interface FirebaseAlertRecord {
  id?: string;
  patientId: string;
  deviceId?: string;
  severity: AlertSeverity;
  level?: PatientCondition;
  type: AlertType;
  message: string;
  acknowledged?: boolean;
  createdAt?: string | number;
  updatedAt?: string | number;
  resolvedAt?: string | number | null;
}

export interface RealtimeDashboardState {
  patients: PatientMonitor[];
  devices: DeviceMonitor[];
  stats: DashboardStat[];
  loading: boolean;
  error: string | null;
  connected: boolean;
  connectionStatus: "connecting" | "connected" | "reconnecting" | "offline";
  lastSyncedAt: number | null;
}
