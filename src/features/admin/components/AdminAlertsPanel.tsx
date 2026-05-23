"use client";

import { AlertTriangle } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import type { AdminAlertItem } from "@/features/admin/types";

export function AdminAlertsPanel({
  activeAlerts,
  unresolvedEmergencies
}: {
  activeAlerts: AdminAlertItem[];
  unresolvedEmergencies: AdminAlertItem[];
}) {
  return (
    <section
      id="alerts"
      className="grid gap-6 xl:grid-cols-2"
    >
      <div className="rounded-2xl border border-rose-100 bg-white/70 p-5 shadow-[0_28px_70px_rgba(190,18,60,0.10)] backdrop-blur-xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-rose-700">
              Emergency Queue
            </p>
            <h2 className="mt-1 text-xl font-semibold text-[#2b2448]">
              Unresolved emergencies
            </h2>
          </div>
          <AlertTriangle className="h-6 w-6 animate-pulse text-rose-600" />
        </div>
        <div className="space-y-3">
          {unresolvedEmergencies.length === 0 ? (
            <p className="rounded-lg border border-indigo-100 bg-white/70 p-4 text-sm text-[#77839d]">
              No unresolved emergency cases.
            </p>
          ) : (
            unresolvedEmergencies.map((item) => (
              <article
                key={item.id}
                className="rounded-lg border border-rose-100 bg-rose-50/70 p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="font-semibold text-[#2b2448]">{item.patientName}</p>
                  <StatusBadge tone="emergency" pulse>
                    Emergency
                  </StatusBadge>
                </div>
                <p className="text-sm text-[#77839d]">
                  {item.patientId} / {item.bedNumber} / {item.ward}
                </p>
                <p className="mt-2 text-sm text-rose-700">{item.alert.message}</p>
              </article>
            ))
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-indigo-100 bg-white/64 p-5 shadow-[0_28px_70px_rgba(58,53,92,0.09)] backdrop-blur-xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#10b8c9]">
          Alert Monitoring
        </p>
        <h2 className="mt-1 text-xl font-semibold text-[#2b2448]">
          Active clinical alerts ({activeAlerts.length})
        </h2>
        <div className="mt-4 max-h-96 space-y-3 overflow-y-auto">
          {activeAlerts.length === 0 ? (
            <p className="rounded-lg border border-indigo-100 bg-white/70 p-4 text-sm text-[#77839d]">
              All alerts are currently resolved or acknowledged.
            </p>
          ) : (
            activeAlerts.map((item) => (
              <article
                key={item.id}
                className="rounded-lg border border-indigo-100 bg-white/75 p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="font-semibold text-[#2b2448]">{item.patientName}</p>
                  <StatusBadge
                    tone={item.alert.severity === "emergency" ? "emergency" : "warning"}
                  >
                    {item.alert.severity}
                  </StatusBadge>
                </div>
                <p className="text-sm text-[#77839d]">{item.alert.message}</p>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
