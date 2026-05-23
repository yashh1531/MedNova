export type UserRole = "nurse" | "admin";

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

export type NursePresenceStatus = "online" | "offline" | "on_shift";

export interface MedNovaUserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: UserRole;
  hospitalId: string;
  ward?: string;
}

export interface HospitalRecord {
  id: string;
  name: string;
  location?: string;
  wardCount?: number;
  activeNurses?: number;
  activePatients?: number;
  updatedAt?: string | number;
}

export interface NurseRecord {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  hospitalId: string;
  ward?: string;
  status: NursePresenceStatus;
  lastLoginAt?: string | number;
  lastLogoutAt?: string | number;
  lastActiveAt?: string | number;
  shiftStartedAt?: string | number;
  assignedPatientCount?: number;
}

export interface Patient {
  id: string;
  patientId: string;
  name: string;
  bedNumber: string;
  ward: string;
  hospitalId?: string;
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

export interface AttendanceSession {
  id: string;
  nurseId: string;
  hospitalId: string;
  loginAt: string | number;
  logoutAt?: string | number;
  durationMs?: number;
  status: "active" | "completed";
  ward?: string;
}

export interface PerformanceLog {
  id: string;
  nurseId: string;
  hospitalId: string;
  type:
    | "login"
    | "logout"
    | "alert_handled"
    | "emergency_response"
    | "session_active"
    | "monitoring_duration";
  value?: number;
  patientId?: string;
  alertType?: AlertType;
  responseTimeMs?: number;
  createdAt: string | number;
  metadata?: Record<string, string | number | boolean>;
}

export interface AssignmentRecord {
  id: string;
  nurseId: string;
  patientId: string;
  hospitalId: string;
  ward: string;
  assignedAt: string | number;
  active: boolean;
}

export interface ResponseLog {
  id: string;
  nurseId: string;
  patientId: string;
  alertType: AlertType;
  severity: AlertSeverity;
  responseTimeMs: number;
  acknowledgedAt: string | number;
  hospitalId: string;
}
