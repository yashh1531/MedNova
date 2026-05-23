"use client";

import { Clock3, UserRound } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import type { NurseActivitySummary } from "@/features/admin/types";

export function NurseAttendancePanel({
  nurses
}: {
  nurses: NurseActivitySummary[];
}) {
  return (
    <section
      id="nurses"
      className="rounded-2xl border border-indigo-100 bg-white/64 p-5 shadow-[0_28px_70px_rgba(58,53,92,0.09)] backdrop-blur-xl"
    >
      <div className="mb-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#10b8c9]">
          Nurse Attendance
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-[#2b2448]">
          Realtime shift monitoring
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {nurses.length === 0 ? (
          <div className="rounded-xl border border-indigo-100 bg-white/70 p-4 text-sm text-[#77839d] md:col-span-2 xl:col-span-3">
            Nurse profiles will appear after the first login event is recorded.
          </div>
        ) : (
          nurses.map((summary) => (
            <article
              key={summary.nurse.id}
              className="rounded-xl border border-indigo-100 bg-white/75 p-4"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-md border border-indigo-100 bg-[#eef0fb] text-[#2b2448]">
                    <UserRound className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold text-[#2b2448]">
                      {summary.nurse.displayName}
                    </p>
                    <p className="text-sm text-[#77839d]">
                      {summary.nurse.ward ?? "All wards"}
                    </p>
                  </div>
                </div>
                <StatusBadge tone={summary.isOnline ? "online" : "neutral"}>
                  {summary.isOnline ? "On shift" : "Offline"}
                </StatusBadge>
              </div>
              <div className="space-y-2 text-sm text-[#77839d]">
                <p className="flex items-center gap-2">
                  <Clock3 className="h-4 w-4 text-[#10b8c9]" aria-hidden="true" />
                  Shift duration: {summary.shiftDurationLabel}
                </p>
                <p>Assigned patients: {summary.assignedPatients}</p>
                <p>Alerts handled: {summary.alertsHandled}</p>
                <p>Emergency responses: {summary.emergenciesHandled}</p>
                <p>
                  Avg response:{" "}
                  {summary.averageResponseMs > 0
                    ? `${Math.round(summary.averageResponseMs / 1000)}s`
                    : "No data"}
                </p>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
