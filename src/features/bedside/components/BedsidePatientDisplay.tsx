"use client";

import {
  Activity,
  AlertTriangle,
  Battery,
  Droplets,
  Radio,
  Signal,
  Timer,
  Wifi
} from "lucide-react";
import { useBedsidePatientDisplay } from "@/features/bedside/hooks/useBedsidePatientDisplay";
import type { PatientMonitor } from "@/features/dashboard/types";

function formatLabel(value: string) {
  return value
    .split("_")
    .join(" ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getStatusTheme(condition: PatientMonitor["condition"] | "loading") {
  if (condition === "emergency") {
    return {
      label: "Emergency",
      ring: "text-rose-400",
      bg: "from-rose-500/25 via-rose-950/30 to-slate-950",
      border: "border-rose-400/40",
      glow: "shadow-[0_0_70px_rgba(251,113,133,0.28)]"
    };
  }

  if (condition === "warning") {
    return {
      label: "Warning",
      ring: "text-amber-300",
      bg: "from-amber-400/20 via-slate-950 to-slate-950",
      border: "border-amber-300/35",
      glow: "shadow-[0_0_60px_rgba(251,191,36,0.20)]"
    };
  }

  return {
    label: condition === "loading" ? "Loading" : "Stable",
    ring: "text-cyan-300",
    bg: "from-cyan-400/16 via-slate-950 to-slate-950",
    border: "border-cyan-300/30",
    glow: "shadow-[0_0_60px_rgba(103,232,249,0.16)]"
  };
}

function MetricPanel({
  label,
  value,
  icon: Icon
}: {
  label: string;
  value: string;
  icon: typeof Activity;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4 backdrop-blur-xl">
      <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-400">
        <Icon className="h-4 w-4 text-cyan-300" aria-hidden="true" />
        {label}
      </div>
      <p className="text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

export function BedsidePatientDisplay({ patientId }: { patientId: string }) {
  const { monitor, telemetry, device, loading, error, connected } =
    useBedsidePatientDisplay(patientId);
  const condition = monitor?.condition ?? (loading ? "loading" : "emergency");
  const theme = getStatusTheme(condition);
  const salineLevel = monitor?.salineLevelPercent ?? 0;
  const alertText =
    monitor?.alertMessage ??
    (monitor?.alertTypes.includes("device_offline")
      ? "Device offline"
      : monitor?.condition === "emergency"
        ? "Immediate nurse attention required"
        : monitor?.condition === "warning"
          ? "Nurse review recommended"
          : "IV monitoring normal");

  return (
    <main
      className={`min-h-screen overflow-hidden bg-gradient-to-br ${theme.bg} px-4 py-5 text-white sm:px-6`}
    >
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(125,211,252,0.18),transparent_34%),radial-gradient(circle_at_bottom_left,rgba(244,63,94,0.14),transparent_28%)]" />
      <section className="relative mx-auto flex min-h-[calc(100vh-40px)] max-w-3xl flex-col">
        <header className="mb-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200">
              MedNova Bedside
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              {monitor?.name ?? patientId}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {monitor
                ? `${monitor.patientId} / ${monitor.bedNumber} / ${monitor.ward}`
                : "Waiting for patient assignment"}
            </p>
          </div>
          <div
            className={`rounded-full border px-4 py-2 text-sm font-semibold ${theme.border} bg-black/25 ${theme.ring}`}
          >
            {theme.label}
          </div>
        </header>

        {error ? (
          <div className="mb-5 rounded-2xl border border-rose-400/40 bg-rose-500/10 p-4 text-sm text-rose-100">
            {error}
          </div>
        ) : null}

        <div
          className={`mb-5 rounded-[2rem] border ${theme.border} bg-black/30 p-5 backdrop-blur-2xl ${theme.glow}`}
        >
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-400">Saline Level</p>
              <p className="mt-1 text-6xl font-semibold tracking-tight sm:text-7xl">
                {salineLevel}
                <span className="text-3xl text-slate-400">%</span>
              </p>
            </div>
            <div
              className={`grid h-32 w-32 place-items-center rounded-full border bg-black/30 sm:h-40 sm:w-40 ${
                monitor?.condition === "emergency"
                  ? "animate-pulse border-rose-400/60 shadow-[0_0_50px_rgba(251,113,133,0.45)]"
                  : "border-white/10"
              }`}
              style={{
                background: `conic-gradient(currentColor ${salineLevel}%, rgba(255,255,255,0.08) 0)`
              }}
            >
              <div className="grid h-24 w-24 place-items-center rounded-full bg-slate-950 text-center sm:h-30 sm:w-30">
                <Droplets className={`h-9 w-9 ${theme.ring}`} aria-hidden="true" />
              </div>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-4 ${
              monitor?.condition === "emergency"
                ? "border-rose-400/40 bg-rose-500/15 text-rose-100"
                : monitor?.condition === "warning"
                  ? "border-amber-300/35 bg-amber-400/10 text-amber-100"
                  : "border-cyan-300/25 bg-cyan-300/10 text-cyan-100"
            }`}
          >
            <div className="flex items-center gap-3">
              <AlertTriangle
                className={`h-6 w-6 ${
                  monitor?.condition === "emergency" ? "animate-pulse" : ""
                }`}
                aria-hidden="true"
              />
              <p className="text-lg font-semibold">{alertText}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <MetricPanel
            icon={Activity}
            label="IV Flow"
            value={monitor ? formatLabel(monitor.flowStatus) : "Waiting"}
          />
          <MetricPanel
            icon={Radio}
            label="Device"
            value={monitor ? formatLabel(monitor.deviceStatus) : "Waiting"}
          />
          <MetricPanel
            icon={Timer}
            label="Last Updated"
            value={monitor?.lastUpdated ?? "No telemetry"}
          />
          <MetricPanel
            icon={Wifi}
            label="Realtime Link"
            value={connected ? "Connected" : "Reconnecting"}
          />
          <MetricPanel
            icon={Signal}
            label="Signal"
            value={
              typeof device?.signalStrength === "number"
                ? `${device.signalStrength} dBm`
                : "Not reported"
            }
          />
          <MetricPanel
            icon={Battery}
            label="Battery"
            value={
              typeof device?.batteryPercent === "number"
                ? `${device.batteryPercent}%`
                : typeof telemetry?.batteryPercent === "number"
                  ? `${telemetry.batteryPercent}%`
                  : "Not reported"
            }
          />
        </div>
      </section>
    </main>
  );
}
