import type {
  FirebaseAlertRecord,
  FirebaseDeviceRecord,
  FirebasePatientRecord,
  FirebaseTelemetryRecord,
  PatientMonitor
} from "@/features/dashboard/types";

export interface BedsideDisplayState {
  patient: FirebasePatientRecord | null;
  telemetry: FirebaseTelemetryRecord | null;
  device: FirebaseDeviceRecord | null;
  alerts: FirebaseAlertRecord[];
  monitor: PatientMonitor | null;
  loading: boolean;
  error: string | null;
  connected: boolean;
}
