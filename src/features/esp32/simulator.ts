"use client";

import type {
  Esp32SimulatorOptions,
  Esp32TelemetryPayload
} from "@/features/esp32/types";
import { ingestEsp32TelemetryPayload } from "@/features/esp32/telemetry-service";
import type { DeviceConnectionStatus } from "@/features/dashboard/types";
import type { FlowStatus } from "@/types/mednova";

function getFlowStatus(salineLevel: number): FlowStatus {
  if (salineLevel <= 5) {
    return "interrupted";
  }

  if (salineLevel <= 20) {
    return "slow";
  }

  return "normal";
}

function getDeviceStatus(): DeviceConnectionStatus {
  return Math.random() > 0.96 ? "unstable" : "online";
}

export function createMockEsp32Payload(
  options: Esp32SimulatorOptions,
  salineLevel: number
): Esp32TelemetryPayload {
  return {
    patientId: options.patientId,
    deviceId: options.deviceId ?? `device-${options.patientId}`,
    salineLevel,
    salineLevelPercent: salineLevel,
    flowStatus: getFlowStatus(salineLevel),
    flowRateMlPerMinute: salineLevel <= 5 ? 0 : salineLevel <= 20 ? 24 : 58,
    deviceStatus: getDeviceStatus(),
    signalStrength: -68 - Math.round(Math.random() * 18),
    batteryPercent: Math.max(8, salineLevel + 10),
    timestamp: "server timestamp"
  };
}

export async function sendMockEsp32Telemetry(
  options: Esp32SimulatorOptions
) {
  const salineLevel = options.startSalineLevel ?? 72;

  return ingestEsp32TelemetryPayload(
    createMockEsp32Payload(options, salineLevel)
  );
}

export function startMockEsp32Simulator(options: Esp32SimulatorOptions) {
  const intervalMs = options.intervalMs ?? 5000;
  let salineLevel = options.startSalineLevel ?? 72;

  const timer = setInterval(() => {
    salineLevel = Math.max(0, salineLevel - Math.ceil(Math.random() * 4));
    void ingestEsp32TelemetryPayload(
      createMockEsp32Payload(options, salineLevel)
    );
  }, intervalMs);

  return () => clearInterval(timer);
}
