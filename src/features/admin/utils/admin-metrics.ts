import type {
  AttendanceSession,
  HospitalRecord,
  NurseRecord,
  PerformanceLog,
  ResponseLog
} from "@/types/mednova";
import type {
  FirebaseAlertRecord,
  FirebaseDeviceRecord,
  FirebasePatientRecord,
  FirebaseTelemetryRecord,
  PatientMonitor
} from "@/features/dashboard/types";
import { buildPatientMonitor } from "@/features/dashboard/utils/monitoring";
import { buildDeviceMonitors } from "@/features/devices";
import type {
  AdminAlertItem,
  AdminDashboardStat,
  NurseActivitySummary,
  NursePerformanceReport,
  ReportFilters
} from "@/features/admin/types";

function toTimestamp(value: unknown) {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? undefined : parsed;
  }

  return undefined;
}

function formatDuration(ms: number) {
  const hours = Math.floor(ms / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m`;
}

export function buildAdminPatients(
  patients: Record<string, FirebasePatientRecord>,
  telemetry: Record<string, FirebaseTelemetryRecord>,
  devices: Record<string, FirebaseDeviceRecord>,
  alerts: Record<string, FirebaseAlertRecord[]>
): PatientMonitor[] {
  return Object.entries(patients)
    .map(([patientId, patient]) =>
      buildPatientMonitor(
        patientId,
        patient,
        telemetry[patientId],
        devices[patient.deviceId],
        alerts[patientId] ?? []
      )
    )
    .sort((first, second) => {
      const rank = { emergency: 0, warning: 1, stable: 2 };
      return rank[first.condition] - rank[second.condition];
    });
}

export function buildAdminAlerts(
  patients: Record<string, FirebasePatientRecord>,
  alerts: Record<string, FirebaseAlertRecord[]>
): AdminAlertItem[] {
  return Object.entries(alerts).flatMap(([patientId, patientAlerts]) =>
    patientAlerts
      .filter((alert) => !alert.acknowledged && !alert.resolvedAt)
      .map((alert) => ({
        id: `${patientId}-${alert.id ?? alert.type}`,
        patientId,
        patientName: patients[patientId]?.name ?? patientId,
        bedNumber: patients[patientId]?.bedNumber ?? "Unknown",
        ward: patients[patientId]?.ward ?? "Unassigned",
        alert
      }))
  );
}

export function buildNurseSummaries(params: {
  nurses: Record<string, NurseRecord>;
  patients: Record<string, FirebasePatientRecord>;
  attendance: Record<string, Record<string, AttendanceSession>>;
  performanceLogs: Record<string, Record<string, PerformanceLog>>;
  responseLogs: Record<string, Record<string, ResponseLog>>;
}): NurseActivitySummary[] {
  return Object.entries(params.nurses).map(([nurseId, nurse]) => {
    const sessions = Object.values(params.attendance[nurseId] ?? {});
    const logs = Object.values(params.performanceLogs[nurseId] ?? {});
    const responses = Object.values(params.responseLogs[nurseId] ?? {});
    const activeSession = sessions.find((session) => session.status === "active");
    const loginAt = toTimestamp(activeSession?.loginAt ?? nurse.lastLoginAt);
    const shiftDurationMs = loginAt ? Date.now() - loginAt : 0;
    const responseTimes = responses
      .map((response) => response.responseTimeMs)
      .filter((value) => Number.isFinite(value));

    return {
      nurse: { ...nurse, id: nurse.id ?? nurseId },
      attendanceSessions: sessions,
      alertsHandled: logs.filter((log) => log.type === "alert_handled").length,
      emergenciesHandled: logs.filter((log) => log.type === "emergency_response")
        .length,
      averageResponseMs:
        responseTimes.length > 0
          ? Math.round(
              responseTimes.reduce((sum, value) => sum + value, 0) /
                responseTimes.length
            )
          : 0,
      assignedPatients: Object.values(params.patients).filter(
        (patient) => patient.assignedNurseId === nurseId
      ).length,
      isOnline: nurse.status === "online" || nurse.status === "on_shift",
      shiftDurationLabel: loginAt ? formatDuration(shiftDurationMs) : "Off shift"
    };
  });
}

export function buildAdminStats(params: {
  patients: PatientMonitor[];
  nurses: NurseActivitySummary[];
  activeAlerts: AdminAlertItem[];
  unresolvedEmergencies: AdminAlertItem[];
  hospital?: HospitalRecord | null;
}): AdminDashboardStat[] {
  const onlineNurses = params.nurses.filter((nurse) => nurse.isOnline).length;

  return [
    {
      label: "Hospital Patients",
      value: String(params.patients.length),
      detail: params.hospital?.name ?? "MedNova Hospital Network",
      tone: "primary"
    },
    {
      label: "Nurses On Shift",
      value: String(onlineNurses),
      detail: `${params.nurses.length} registered nurses`,
      tone: "success"
    },
    {
      label: "Active Alerts",
      value: String(params.activeAlerts.length),
      detail: "Requires clinical review",
      tone: "warning"
    },
    {
      label: "Unresolved Emergencies",
      value: String(params.unresolvedEmergencies.length),
      detail: "Immediate escalation queue",
      tone: "danger"
    }
  ];
}

export function buildPerformanceReport(params: {
  nurse: NurseActivitySummary;
  filters: ReportFilters;
  allResponses: ResponseLog[];
  allLogs: PerformanceLog[];
}): NursePerformanceReport {
  const start = Date.parse(params.filters.startDate);
  const end = Date.parse(params.filters.endDate);
  const inRange = (timestamp: unknown) => {
    const value = toTimestamp(timestamp);
    if (!value) {
      return true;
    }

    if (!Number.isNaN(start) && value < start) {
      return false;
    }

    if (!Number.isNaN(end) && value > end + 86_400_000) {
      return false;
    }

    return true;
  };

  const sessions = params.nurse.attendanceSessions.filter((session) =>
    inRange(session.loginAt)
  );
  const responses = params.allResponses.filter(
    (response) => response.nurseId === params.nurse.nurse.id && inRange(response.acknowledgedAt)
  );
  const logs = params.allLogs.filter(
    (log) => log.nurseId === params.nurse.nurse.id && inRange(log.createdAt)
  );
  const attendanceHours = sessions.reduce((total, session) => {
    const login = toTimestamp(session.loginAt) ?? Date.now();
    const logout = toTimestamp(session.logoutAt) ?? Date.now();
    return total + Math.max(0, logout - login) / 3_600_000;
  }, 0);

  return {
    nurseId: params.nurse.nurse.id,
    nurseName: params.nurse.nurse.displayName,
    ward: params.nurse.nurse.ward ?? params.filters.ward ?? "All wards",
    periodLabel: `${params.filters.startDate} to ${params.filters.endDate}`,
    attendanceHours: Math.round(attendanceHours * 10) / 10,
    alertsHandled: logs.filter((log) => log.type === "alert_handled").length,
    emergenciesHandled: logs.filter((log) => log.type === "emergency_response").length,
    averageResponseSeconds: Math.round(params.nurse.averageResponseMs / 1000),
    assignedPatients: params.nurse.assignedPatients,
    unresolvedAlerts: 0,
    sessions,
    responses
  };
}

export function flattenPerformanceLogs(
  logs: Record<string, Record<string, PerformanceLog>>
) {
  return Object.entries(logs).flatMap(([nurseId, nurseLogs]) =>
    Object.entries(nurseLogs).map(([id, log]) => ({
      ...log,
      id: log.id ?? id,
      nurseId: log.nurseId ?? nurseId
    }))
  );
}

export function flattenResponseLogs(logs: Record<string, Record<string, ResponseLog>>) {
  return Object.entries(logs).flatMap(([nurseId, nurseLogs]) =>
    Object.entries(nurseLogs).map(([id, log]) => ({
      ...log,
      id: log.id ?? id,
      nurseId: log.nurseId ?? nurseId
    }))
  );
}

export function buildAdminDevices(
  patients: Record<string, FirebasePatientRecord>,
  telemetry: Record<string, FirebaseTelemetryRecord>,
  devices: Record<string, FirebaseDeviceRecord>,
  now: number
) {
  return buildDeviceMonitors({
    patients,
    telemetry,
    devices,
    now
  });
}
