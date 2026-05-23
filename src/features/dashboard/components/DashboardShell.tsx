"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Database } from "lucide-react";
import { useAuth } from "@/features/auth";
import { acknowledgePatientAlert } from "@/features/dashboard/services/realtime-database";
import { PatientCard } from "@/features/patients/components/PatientCard";
import { EmergencyAlertPanel } from "@/features/dashboard/components/EmergencyAlertPanel";
import { PatientGridSkeleton } from "@/features/dashboard/components/PatientGridSkeleton";
import { Sidebar } from "@/features/dashboard/components/Sidebar";
import { StatsCard } from "@/features/dashboard/components/StatsCard";
import { TopHeader } from "@/features/dashboard/components/TopHeader";
import { useRealtimeDashboard } from "@/features/dashboard/hooks/useRealtimeDashboard";
import type { RealtimeDashboardState } from "@/features/dashboard/types";
import { DeviceMonitoringPanel } from "@/features/devices";

function formatSyncTime(value: number | null) {
  if (!value) {
    return "Awaiting first sync";
  }

  return `Last sync ${new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  })}`;
}

function RealtimeStatus({
  status,
  lastSyncedAt
}: {
  status: RealtimeDashboardState["connectionStatus"];
  lastSyncedAt: number | null;
}) {
  const statusCopy = {
    connecting: {
      label: "Connecting to live data",
      className: "border-indigo-100 bg-white/70 text-[#2b2448]"
    },
    connected: {
      label: "Realtime database connected",
      className: "border-emerald-100 bg-emerald-50 text-emerald-700"
    },
    reconnecting: {
      label: "Reconnecting to Firebase",
      className: "border-amber-100 bg-amber-50 text-amber-700"
    },
    offline: {
      label: "Realtime database offline",
      className: "border-rose-100 bg-rose-50 text-rose-700"
    }
  }[status];

  return (
    <div
      className={`mt-5 inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full border px-4 py-2 text-sm font-semibold ${statusCopy.className}`}
    >
      <span className="flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${
            status === "connected"
              ? "bg-emerald-500"
              : status === "reconnecting" || status === "connecting"
                ? "animate-pulse bg-amber-500"
                : "bg-rose-500"
          }`}
        />
        {statusCopy.label}
      </span>
      <span className="font-medium opacity-75">{formatSyncTime(lastSyncedAt)}</span>
    </div>
  );
}

function DashboardNotice({
  title,
  message,
  tone = "neutral"
}: {
  title: string;
  message: string;
  tone?: "neutral" | "error";
}) {
  const isError = tone === "error";

  return (
    <div
      className={`rounded-xl border p-5 ${
        isError
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : "border-indigo-100 bg-white/70 text-[#77839d]"
      }`}
    >
      <div className="mb-2 flex items-center gap-2 font-semibold">
        {isError ? (
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Database className="h-4 w-4" aria-hidden="true" />
        )}
        {title}
      </div>
      <p className="text-sm leading-6">{message}</p>
    </div>
  );
}

export function DashboardShell() {
  const { nurse, session } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const {
    patients,
    devices,
    stats,
    loading,
    error,
    connectionStatus,
    lastSyncedAt
  } = useRealtimeDashboard(session?.uid ?? nurse?.uid, session?.hospitalId);
  const emergencyCount = useMemo(
    () =>
      patients.filter((patient) => patient.condition === "emergency").length,
    [patients]
  );
  const activeDeviceCount = devices.filter(
    (device) => device.status === "online"
  ).length;

  const nurseUid = session?.uid ?? nurse?.uid;

  async function handleAcknowledge(patient: (typeof patients)[number]) {
    if (!nurseUid || patient.alertTypes.length === 0) {
      return;
    }

    const primaryType = patient.alertTypes[0];
    await acknowledgePatientAlert({
      patientId: patient.patientId,
      alertType: primaryType,
      nurseId: nurseUid,
      severity: patient.alertSeverity === "emergency" ? "emergency" : "warning",
      createdAt: patient.lastUpdatedTimestamp
    });
  }

  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.92)_0%,rgba(230,235,250,0.86)_42%,rgba(202,211,232,0.72)_100%)]" />
      <div className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-[linear-gradient(180deg,rgba(255,255,255,0.72),rgba(255,255,255,0))]" />
      <div className="relative flex min-h-screen">
        <Sidebar mobileOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

        <div className="min-w-0 flex-1">
          <TopHeader onMenuClick={() => setMobileNavOpen(true)} />

          <div className="px-4 py-6 sm:px-6 lg:px-8">
            <section className="mb-6 overflow-hidden rounded-2xl border border-indigo-100 bg-white/62 shadow-[0_28px_70px_rgba(58,53,92,0.10)] backdrop-blur-xl">
              <div className="grid gap-6 p-6 lg:grid-cols-[1fr_340px] lg:p-8">
                <div className="max-w-3xl">
                  <p className="text-sm font-semibold uppercase tracking-wide text-[#10b8c9]">
                    MedNova Clinical Watch
                  </p>
                    <h2 className="mt-3 text-4xl font-semibold leading-tight text-[#2b2448]">
                      Ward A / Critical Care
                    </h2>
                  <p className="mt-4 max-w-2xl text-base leading-7 text-[#77839d]">
                    {patients.length} monitored patients / {activeDeviceCount}{" "}
                    active IV devices / {emergencyCount} priority responses
                  </p>
                  <RealtimeStatus
                    status={connectionStatus}
                    lastSyncedAt={lastSyncedAt}
                  />
                </div>
                <div className="relative min-h-48 overflow-hidden rounded-xl bg-[#dfe5f6]">
                  <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(255,255,255,0.82),rgba(186,194,230,0.48))]" />
                  <div className="absolute bottom-0 left-0 right-0 h-28 bg-[linear-gradient(180deg,rgba(255,255,255,0),rgba(49,42,83,0.24))]" />
                  <div className="absolute left-7 top-7 h-24 w-24 rounded-full border border-[#2b2448]/20 bg-white/35 shadow-[inset_12px_0_22px_rgba(73,64,129,0.18)]" />
                  <div className="absolute bottom-8 right-8 h-28 w-28 rounded-full border border-[#2b2448]/25 bg-white/25 shadow-[inset_-12px_0_24px_rgba(73,64,129,0.20)]" />
                  <div className="absolute bottom-0 left-0 right-0 flex h-20 items-end justify-around px-8">
                    {Array.from({ length: 18 }).map((_, index) => (
                      <span
                        key={index}
                        className="block w-2 rounded-t-full bg-[#7d73b5]/55"
                        style={{ height: `${24 + (index % 5) * 9}px` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <StatsCard key={stat.label} stat={stat} />
              ))}
            </section>

            <DeviceMonitoringPanel devices={devices} />

            <section className="mb-6 grid gap-6 xl:grid-cols-[1fr_380px]">
              <div className="rounded-2xl border border-indigo-100 bg-white/64 p-5 shadow-[0_28px_70px_rgba(58,53,92,0.09)] backdrop-blur-xl">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-wide text-[#10b8c9]">
                      Live Ward Overview
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold text-[#2b2448]">
                      Patient Monitoring Grid
                    </h2>
                  </div>
                  <div className="rounded-full border border-rose-100 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
                    {emergencyCount} emergency active
                  </div>
                </div>

                {connectionStatus === "reconnecting" && patients.length > 0 ? (
                  <div className="mb-5 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700">
                    Firebase connection paused. Keeping the latest patient data
                    visible while MedNova reconnects.
                  </div>
                ) : null}

                {error ? (
                  <DashboardNotice
                    title="Realtime Database connection issue"
                    message={error}
                    tone="error"
                  />
                ) : loading ? (
                  <PatientGridSkeleton />
                ) : patients.length === 0 ? (
                  <DashboardNotice
                    title="No assigned live patients found"
                    message="Create patient records in Realtime Database with assignedNurseId set to the signed-in nurse UID. Telemetry, device, and alert records will appear here as soon as ESP32 payloads update Firebase."
                  />
                ) : (
                  <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                    {patients.map((patient) => (
                      <PatientCard
                        key={patient.id}
                        patient={patient}
                        showActions
                        onAcknowledge={(selected) => {
                          void handleAcknowledge(selected);
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>

              <EmergencyAlertPanel
                patients={patients}
                onAcknowledge={(selected) => {
                  void handleAcknowledge(selected);
                }}
              />
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
