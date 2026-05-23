"use client";

import { BarChart3, Clock3, ShieldAlert } from "lucide-react";
import type { NurseActivitySummary } from "@/features/admin/types";
import type { ResponseLog } from "@/types/mednova";

export function AdminPerformancePanel({
  nurses,
  responseLogs
}: {
  nurses: NurseActivitySummary[];
  responseLogs: ResponseLog[];
}) {
  const totalResponses = responseLogs.length;
  const emergencyResponses = responseLogs.filter(
    (log) => log.severity === "emergency"
  ).length;
  const averageResponseSeconds =
    responseLogs.length > 0
      ? Math.round(
          responseLogs.reduce((sum, log) => sum + log.responseTimeMs, 0) /
            responseLogs.length /
            1000
        )
      : 0;
  const topPerformers = [...nurses]
    .sort((first, second) => second.alertsHandled - first.alertsHandled)
    .slice(0, 3);

  return (
    <section
      id="performance"
      className="rounded-2xl border border-indigo-100 bg-white/64 p-5 shadow-[0_28px_70px_rgba(58,53,92,0.09)] backdrop-blur-xl"
    >
      <div className="mb-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#10b8c9]">
          Performance Monitoring
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-[#2b2448]">
          Alert response analytics
        </h2>
      </div>

      <div className="mb-5 grid gap-4 md:grid-cols-3">
        <MetricCard
          icon={BarChart3}
          label="Responses Logged"
          value={String(totalResponses)}
          detail="Acknowledged alerts across all nurses"
        />
        <MetricCard
          icon={ShieldAlert}
          label="Emergency Responses"
          value={String(emergencyResponses)}
          detail="High-priority clinical escalations"
        />
        <MetricCard
          icon={Clock3}
          label="Avg Response Time"
          value={averageResponseSeconds > 0 ? `${averageResponseSeconds}s` : "N/A"}
          detail="Operational response benchmark"
        />
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {topPerformers.length === 0 ? (
          <p className="rounded-xl border border-indigo-100 bg-white/70 p-4 text-sm text-[#77839d] md:col-span-3">
            Performance metrics populate when nurses acknowledge alerts from the
            dashboard.
          </p>
        ) : (
          topPerformers.map((summary) => (
            <article
              key={summary.nurse.id}
              className="rounded-xl border border-indigo-100 bg-white/75 p-4"
            >
              <p className="font-semibold text-[#2b2448]">{summary.nurse.displayName}</p>
              <p className="mt-1 text-sm text-[#77839d]">
                {summary.alertsHandled} alerts handled / {summary.emergenciesHandled}{" "}
                emergencies
              </p>
              <p className="mt-2 text-sm text-[#77839d]">
                Avg response:{" "}
                {summary.averageResponseMs > 0
                  ? `${Math.round(summary.averageResponseMs / 1000)}s`
                  : "No data"}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  detail
}: {
  icon: typeof BarChart3;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <article className="rounded-xl border border-indigo-100 bg-white/75 p-4">
      <div className="mb-2 flex items-center gap-2 text-[#10b8c9]">
        <Icon className="h-4 w-4" aria-hidden="true" />
        <p className="text-sm font-medium">{label}</p>
      </div>
      <p className="text-3xl font-semibold text-[#2b2448]">{value}</p>
      <p className="mt-1 text-sm text-[#77839d]">{detail}</p>
    </article>
  );
}
