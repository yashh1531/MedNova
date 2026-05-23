"use client";

import { useAuth } from "@/features/auth";
import { StatsCard } from "@/features/dashboard/components/StatsCard";
import { PatientCard } from "@/features/patients/components/PatientCard";
import { DeviceMonitoringPanel } from "@/features/devices";
import { useAdminDashboard } from "@/features/admin/hooks/useAdminDashboard";
import { AdminSidebar } from "@/features/admin/components/AdminSidebar";
import { AdminTopHeader } from "@/features/admin/components/AdminTopHeader";
import { NurseAttendancePanel } from "@/features/admin/components/NurseAttendancePanel";
import { AdminAlertsPanel } from "@/features/admin/components/AdminAlertsPanel";
import { AdminPerformancePanel } from "@/features/admin/components/AdminPerformancePanel";
import { ReportsPanel } from "@/features/reports/components/ReportsPanel";

export function AdminDashboardShell() {
  const { session } = useAuth();
  const {
    patients,
    devices,
    nurses,
    activeAlerts,
    unresolvedEmergencies,
    stats,
    performanceLogs,
    responseLogs,
    loading,
    error,
    hospital
  } = useAdminDashboard(session?.hospitalId);

  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.92)_0%,rgba(230,235,250,0.86)_42%,rgba(202,211,232,0.72)_100%)]" />
      <div className="relative flex min-h-screen">
        <AdminSidebar />
        <div className="min-w-0 flex-1">
          <AdminTopHeader />
          <div className="px-4 py-6 sm:px-6 lg:px-8">
            <section
              id="overview"
              className="mb-6 overflow-hidden rounded-2xl border border-indigo-100 bg-white/62 shadow-[0_28px_70px_rgba(58,53,92,0.10)] backdrop-blur-xl"
            >
              <div className="p-6 lg:p-8">
                <p className="text-sm font-semibold uppercase tracking-wide text-[#10b8c9]">
                  Hospital Overview
                </p>
                <h2 className="mt-2 text-4xl font-semibold text-[#2b2448]">
                  {hospital?.name ?? "MedNova Central Hospital"}
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-7 text-[#77839d]">
                  Realtime supervision across nurses, patients, devices, and emergency
                  escalation for ward operations.
                </p>
              </div>
            </section>

            <section className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <StatsCard key={stat.label} stat={stat} />
              ))}
            </section>

            {error ? (
              <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                {error}
              </div>
            ) : null}

            <div className="mb-6">
              <NurseAttendancePanel nurses={nurses} />
            </div>

            <div className="mb-6">
              <AdminAlertsPanel
                activeAlerts={activeAlerts}
                unresolvedEmergencies={unresolvedEmergencies}
              />
            </div>

            <div className="mb-6">
              <DeviceMonitoringPanel devices={devices} />
            </div>

            <div className="mb-6">
              <AdminPerformancePanel nurses={nurses} responseLogs={responseLogs} />
            </div>

            <div className="mb-6">
              <ReportsPanel
                nurses={nurses}
                performanceLogs={performanceLogs}
                responseLogs={responseLogs}
              />
            </div>

            <section
              id="patients"
              className="rounded-2xl border border-indigo-100 bg-white/64 p-5 shadow-[0_28px_70px_rgba(58,53,92,0.09)] backdrop-blur-xl"
            >
              <div className="mb-5">
                <p className="text-sm font-semibold uppercase tracking-wide text-[#10b8c9]">
                  Patient Statistics
                </p>
                <h2 className="mt-1 text-2xl font-semibold text-[#2b2448]">
                  Hospital patient grid
                </h2>
              </div>
              {loading ? (
                <p className="text-sm text-[#77839d]">Loading hospital patients...</p>
              ) : patients.length === 0 ? (
                <p className="rounded-xl border border-indigo-100 bg-white/70 p-4 text-sm text-[#77839d]">
                  No patients found in Firebase. Import the seed data to populate the admin
                  dashboard.
                </p>
              ) : (
                <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                  {patients.map((patient) => (
                    <PatientCard key={patient.id} patient={patient} />
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
