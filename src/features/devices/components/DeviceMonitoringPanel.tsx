import { Cpu, Radio, Signal, Timer, WifiOff, Zap } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import type { DeviceMonitor } from "@/features/devices/types";

function getTone(device: DeviceMonitor) {
  if (device.telemetryHealth === "emergency") {
    return "emergency";
  }

  if (device.telemetryHealth === "warning") {
    return "warning";
  }

  return "stable";
}

function formatValue(value: number | null | undefined, suffix: string) {
  return typeof value === "number" ? `${value}${suffix}` : "Not reported";
}

export function DeviceMonitoringPanel({
  devices
}: {
  devices: DeviceMonitor[];
}) {
  const offlineCount = devices.filter(
    (device) => device.status === "offline"
  ).length;

  return (
    <section className="mb-6 rounded-2xl border border-indigo-100 bg-white/64 p-5 shadow-[0_28px_70px_rgba(58,53,92,0.09)] backdrop-blur-xl">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[#10b8c9]">
            Device Monitoring
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-[#2b2448]">
            ESP32 Fleet Status
          </h2>
        </div>
        <div
          className={`rounded-full border px-3 py-2 text-sm font-semibold ${
            offlineCount > 0
              ? "border-rose-100 bg-rose-50 text-rose-700"
              : "border-emerald-100 bg-emerald-50 text-emerald-700"
          }`}
        >
          {offlineCount} offline
        </div>
      </div>

      {devices.length === 0 ? (
        <div className="rounded-xl border border-indigo-100 bg-white/70 p-5 text-sm text-[#77839d]">
          No ESP32 devices are assigned to this nurse&apos;s patients yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {devices.map((device) => (
            <article
              key={device.deviceId}
              className={`rounded-xl border bg-white/72 p-5 shadow-[0_22px_50px_rgba(58,53,92,0.08)] transition duration-300 hover:-translate-y-1 hover:bg-white/95 ${
                device.telemetryHealth === "emergency"
                  ? "border-rose-200"
                  : "border-indigo-100"
              }`}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-indigo-100 bg-[#eef0fb] text-[#2b2448]">
                    {device.status === "offline" ? (
                      <WifiOff className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Cpu className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-[#2b2448]">
                      {device.deviceId}
                    </h3>
                    <p className="text-sm text-[#77839d]">
                      {device.patientName} / {device.bedNumber}
                    </p>
                  </div>
                </div>
                <StatusBadge tone={getTone(device)} pulse={device.status !== "online"}>
                  {device.telemetryHealth}
                </StatusBadge>
              </div>

              <p className="mb-4 rounded-lg border border-indigo-100 bg-indigo-50/60 px-3 py-2 text-sm text-[#2b2448]">
                {device.message}
              </p>

              <div className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-indigo-100 pt-4 text-sm">
                <div>
                  <span className="mb-2 flex items-center gap-2 text-[#77839d]">
                    <Radio className="h-4 w-4 text-[#10b8c9]" aria-hidden="true" />
                    Status
                  </span>
                  <p className="font-semibold capitalize text-[#2b2448]">
                    {device.status}
                  </p>
                </div>
                <div>
                  <span className="mb-2 flex items-center gap-2 text-[#77839d]">
                    <Timer className="h-4 w-4 text-[#10b8c9]" aria-hidden="true" />
                    Heartbeat
                  </span>
                  <p className="font-semibold text-[#2b2448]">
                    {device.lastHeartbeat}
                  </p>
                </div>
                <div>
                  <span className="mb-2 flex items-center gap-2 text-[#77839d]">
                    <Signal className="h-4 w-4 text-[#10b8c9]" aria-hidden="true" />
                    Signal
                  </span>
                  <p className="font-semibold text-[#2b2448]">
                    {formatValue(device.signalStrength, " dBm")}
                  </p>
                </div>
                <div>
                  <span className="mb-2 flex items-center gap-2 text-[#77839d]">
                    <Zap className="h-4 w-4 text-[#10b8c9]" aria-hidden="true" />
                    Battery
                  </span>
                  <p className="font-semibold text-[#2b2448]">
                    {formatValue(device.batteryPercent, "%")}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
