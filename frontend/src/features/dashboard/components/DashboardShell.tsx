"use client";

import { useMemo, useState } from "react";
import { PatientCard } from "@/features/patients/components/PatientCard";
import { dashboardStats, mockPatients } from "@/features/dashboard/mock-data";
import { EmergencyAlertPanel } from "@/features/dashboard/components/EmergencyAlertPanel";
import { PatientGridSkeleton } from "@/features/dashboard/components/PatientGridSkeleton";
import { Sidebar } from "@/features/dashboard/components/Sidebar";
import { StatsCard } from "@/features/dashboard/components/StatsCard";
import { TopHeader } from "@/features/dashboard/components/TopHeader";

export function DashboardShell() {
  const [loading] = useState(false);
  const emergencyCount = useMemo(
    () =>
      mockPatients.filter((patient) => patient.condition === "emergency")
        .length,
    []
  );

  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.92)_0%,rgba(230,235,250,0.86)_42%,rgba(202,211,232,0.72)_100%)]" />
      <div className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-[linear-gradient(180deg,rgba(255,255,255,0.72),rgba(255,255,255,0))]" />
      <div className="relative flex min-h-screen">
        <Sidebar />

        <div className="min-w-0 flex-1">
          <TopHeader />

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
                    24 monitored patients / 6 active IV devices / 2 priority
                    responses
                  </p>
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
              {dashboardStats.map((stat) => (
                <StatsCard key={stat.label} stat={stat} />
              ))}
            </section>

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

                {loading ? (
                  <PatientGridSkeleton />
                ) : (
                  <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                    {mockPatients.map((patient) => (
                      <PatientCard key={patient.id} patient={patient} />
                    ))}
                  </div>
                )}
              </div>

              <EmergencyAlertPanel patients={mockPatients} />
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
