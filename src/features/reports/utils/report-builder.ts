import type { NursePerformanceReport, ReportFilters } from "@/features/admin/types";
import type { NurseActivitySummary } from "@/features/admin/types";
import { buildPerformanceReport } from "@/features/admin/utils/admin-metrics";
import type { PerformanceLog, ResponseLog } from "@/types/mednova";

export function buildNurseReports(params: {
  nurses: NurseActivitySummary[];
  filters: ReportFilters;
  performanceLogs: PerformanceLog[];
  responseLogs: ResponseLog[];
}): NursePerformanceReport[] {
  return params.nurses
    .filter((nurse) => {
      if (params.filters.nurseId !== "all" && nurse.nurse.id !== params.filters.nurseId) {
        return false;
      }

      if (
        params.filters.ward !== "all" &&
        nurse.nurse.ward &&
        nurse.nurse.ward !== params.filters.ward
      ) {
        return false;
      }

      return true;
    })
    .map((nurse) =>
      buildPerformanceReport({
        nurse,
        filters: params.filters,
        allResponses: params.responseLogs,
        allLogs: params.performanceLogs
      })
    );
}

export function exportReportCsv(reports: NursePerformanceReport[]) {
  const headers = [
    "Nurse",
    "Ward",
    "Period",
    "Attendance Hours",
    "Alerts Handled",
    "Emergencies Handled",
    "Avg Response (sec)",
    "Assigned Patients"
  ];
  const rows = reports.map((report) => [
    report.nurseName,
    report.ward,
    report.periodLabel,
    String(report.attendanceHours),
    String(report.alertsHandled),
    String(report.emergenciesHandled),
    String(report.averageResponseSeconds),
    String(report.assignedPatients)
  ]);

  return [headers, ...rows]
    .map((row) => row.map((value) => `"${value.replace(/"/g, '""')}"`).join(","))
    .join("\n");
}
