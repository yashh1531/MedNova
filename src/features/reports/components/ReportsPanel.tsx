"use client";

import { useMemo, useState } from "react";
import { Download, FileText, Printer } from "lucide-react";
import type { NurseActivitySummary } from "@/features/admin/types";
import type { PerformanceLog, ResponseLog } from "@/types/mednova";
import type { ReportFilters } from "@/features/admin/types";
import {
  buildNurseReports,
  exportReportCsv
} from "@/features/reports/utils/report-builder";

function getDefaultFilters(): ReportFilters {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - 7);

  return {
    nurseId: "all",
    ward: "all",
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10)
  };
}

export function ReportsPanel({
  nurses,
  performanceLogs,
  responseLogs
}: {
  nurses: NurseActivitySummary[];
  performanceLogs: PerformanceLog[];
  responseLogs: ResponseLog[];
}) {
  const [filters, setFilters] = useState(getDefaultFilters);
  const reports = useMemo(
    () =>
      buildNurseReports({
        nurses,
        filters,
        performanceLogs,
        responseLogs
      }),
    [filters, nurses, performanceLogs, responseLogs]
  );
  const wards = useMemo(
    () =>
      Array.from(
        new Set(nurses.map((nurse) => nurse.nurse.ward).filter(Boolean) as string[])
      ),
    [nurses]
  );

  function handleExport() {
    const csv = exportReportCsv(reports);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `mednova-nurse-report-${filters.endDate}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section
      id="reports"
      className="rounded-2xl border border-indigo-100 bg-white/64 p-5 shadow-[0_28px_70px_rgba(58,53,92,0.09)] backdrop-blur-xl"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[#10b8c9]">
            Performance Reports
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-[#2b2448]">
            Nurse operational analytics
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-sm font-semibold text-[#2b2448] transition hover:border-primary/30"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full bg-[#2b2448] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#3a315f]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print
          </button>
        </div>
      </div>

      <div className="mb-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-[#77839d]">Nurse</span>
          <select
            value={filters.nurseId}
            onChange={(event) =>
              setFilters((current) => ({ ...current, nurseId: event.target.value }))
            }
            className="w-full rounded-md border border-indigo-100 bg-white/80 px-3 py-2"
          >
            <option value="all">All nurses</option>
            {nurses.map((nurse) => (
              <option key={nurse.nurse.id} value={nurse.nurse.id}>
                {nurse.nurse.displayName}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium text-[#77839d]">Ward</span>
          <select
            value={filters.ward}
            onChange={(event) =>
              setFilters((current) => ({ ...current, ward: event.target.value }))
            }
            className="w-full rounded-md border border-indigo-100 bg-white/80 px-3 py-2"
          >
            <option value="all">All wards</option>
            {wards.map((ward) => (
              <option key={ward} value={ward}>
                {ward}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium text-[#77839d]">Start date</span>
          <input
            type="date"
            value={filters.startDate}
            onChange={(event) =>
              setFilters((current) => ({ ...current, startDate: event.target.value }))
            }
            className="w-full rounded-md border border-indigo-100 bg-white/80 px-3 py-2"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium text-[#77839d]">End date</span>
          <input
            type="date"
            value={filters.endDate}
            onChange={(event) =>
              setFilters((current) => ({ ...current, endDate: event.target.value }))
            }
            className="w-full rounded-md border border-indigo-100 bg-white/80 px-3 py-2"
          />
        </label>
      </div>

      <div className="space-y-3 print:space-y-2">
        {reports.length === 0 ? (
          <div className="rounded-xl border border-indigo-100 bg-white/70 p-4 text-sm text-[#77839d]">
            No report data for the selected filters.
          </div>
        ) : (
          reports.map((report) => (
            <article
              key={report.nurseId}
              className="rounded-xl border border-indigo-100 bg-white/75 p-4"
            >
              <div className="mb-3 flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#10b8c9]" aria-hidden="true" />
                <h3 className="font-semibold text-[#2b2448]">{report.nurseName}</h3>
              </div>
              <div className="grid gap-2 text-sm text-[#77839d] sm:grid-cols-2 lg:grid-cols-4">
                <p>Period: {report.periodLabel}</p>
                <p>Attendance: {report.attendanceHours}h</p>
                <p>Alerts handled: {report.alertsHandled}</p>
                <p>Emergency responses: {report.emergenciesHandled}</p>
                <p>Avg response: {report.averageResponseSeconds}s</p>
                <p>Assigned patients: {report.assignedPatients}</p>
                <p>Ward: {report.ward}</p>
                <p>Responses logged: {report.responses.length}</p>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
