import type {
  AttendanceSession,
  HospitalRecord,
  NurseRecord,
  PerformanceLog,
  ResponseLog
} from "@/types/mednova";
import type {
  FirebaseAlertRecord,
  FirebasePatientRecord,
  FirebaseTelemetryRecord,
  PatientMonitor
} from "@/features/dashboard/types";
import type { DeviceMonitor } from "@/features/devices/types";

export interface AdminDashboardStat {
  label: string;
  value: string;
  detail: string;
  tone: "primary" | "success" | "warning" | "danger";
}

export interface NurseActivitySummary {
  nurse: NurseRecord;
  attendanceSessions: AttendanceSession[];
  alertsHandled: number;
  emergenciesHandled: number;
  averageResponseMs: number;
  assignedPatients: number;
  isOnline: boolean;
  shiftDurationLabel: string;
}

export interface AdminAlertItem {
  id: string;
  patientId: string;
  patientName: string;
  bedNumber: string;
  ward: string;
  alert: FirebaseAlertRecord;
}

export interface AdminDashboardState {
  hospital: HospitalRecord | null;
  patients: PatientMonitor[];
  devices: DeviceMonitor[];
  nurses: NurseActivitySummary[];
  activeAlerts: AdminAlertItem[];
  unresolvedEmergencies: AdminAlertItem[];
  stats: AdminDashboardStat[];
  performanceLogs: PerformanceLog[];
  responseLogs: ResponseLog[];
  loading: boolean;
  error: string | null;
  connected: boolean;
  lastSyncedAt: number | null;
}

export interface ReportFilters {
  nurseId: string;
  ward: string;
  startDate: string;
  endDate: string;
}

export interface NursePerformanceReport {
  nurseId: string;
  nurseName: string;
  ward: string;
  periodLabel: string;
  attendanceHours: number;
  alertsHandled: number;
  emergenciesHandled: number;
  averageResponseSeconds: number;
  assignedPatients: number;
  unresolvedAlerts: number;
  sessions: AttendanceSession[];
  responses: ResponseLog[];
}

export type AdminPatientsSnapshot = Record<string, FirebasePatientRecord>;
export type AdminTelemetrySnapshot = Record<string, FirebaseTelemetryRecord>;
