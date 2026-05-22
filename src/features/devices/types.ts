import type { AlertSeverity, PatientCondition } from "@/types/mednova";
import type { DeviceConnectionStatus } from "@/features/dashboard/types";

export type DeviceHeartbeatStatus = "healthy" | "stale" | "missing";

export interface DeviceMonitor {
  deviceId: string;
  patientId: string;
  patientName: string;
  bedNumber: string;
  ward: string;
  status: DeviceConnectionStatus;
  heartbeatStatus: DeviceHeartbeatStatus;
  telemetryHealth: PatientCondition;
  alertSeverity: AlertSeverity | "none";
  lastHeartbeat: string;
  lastSync: string;
  lastSeenTimestamp?: number;
  signalStrength?: number | null;
  batteryPercent?: number | null;
  message: string;
}
