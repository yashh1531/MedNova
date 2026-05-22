"use client";

import { ref, serverTimestamp, update } from "firebase/database";
import { getRealtimeDatabase } from "@/lib/firebase/database";
import type {
  Esp32IngestionResult,
  Esp32TelemetryPayload,
  NormalizedEsp32TelemetryPayload
} from "@/features/esp32/types";
import { validateEsp32TelemetryPayload } from "@/features/esp32/validation";
import {
  evaluateTelemetryAlerts,
  getPrimaryAlert
} from "@/features/alerts";
import type { EvaluatedTelemetryAlert } from "@/features/alerts";

function getFirebaseTimestamp(timestamp: unknown) {
  if (
    timestamp === undefined ||
    timestamp === null ||
    timestamp === "server timestamp"
  ) {
    return serverTimestamp();
  }

  return timestamp;
}

export function classifyEsp32Alert(payload: NormalizedEsp32TelemetryPayload) {
  return getPrimaryAlert(
    evaluateTelemetryAlerts({
      patientId: payload.patientId,
      deviceId: payload.deviceId,
      salineLevel: payload.salineLevel,
      flowStatus: payload.flowStatus,
      flowRateMlPerMinute: payload.flowRateMlPerMinute,
      deviceStatus: payload.deviceStatus,
      signalStrength: payload.signalStrength,
      batteryPercent: payload.batteryPercent
    }).activeAlerts
  );
}

function getHistoryKey(alert: EvaluatedTelemetryAlert) {
  return `${Date.now()}-${alert.type}`;
}

export function buildEsp32RealtimeUpdates(
  payload: NormalizedEsp32TelemetryPayload
) {
  const timestamp = getFirebaseTimestamp(payload.timestamp);
  const alertEvaluation = evaluateTelemetryAlerts({
    patientId: payload.patientId,
    deviceId: payload.deviceId,
    salineLevel: payload.salineLevel,
    flowStatus: payload.flowStatus,
    flowRateMlPerMinute: payload.flowRateMlPerMinute,
    deviceStatus: payload.deviceStatus,
    signalStrength: payload.signalStrength,
    batteryPercent: payload.batteryPercent
  });
  const primaryAlert = getPrimaryAlert(alertEvaluation.activeAlerts);
  const updates: Record<string, unknown> = {
    [`telemetry/${payload.patientId}`]: {
      patientId: payload.patientId,
      deviceId: payload.deviceId,
      salineLevel: payload.salineLevel,
      salineLevelPercent: payload.salineLevelPercent,
      flowStatus: payload.flowStatus,
      flowRateMlPerMinute: payload.flowRateMlPerMinute,
      deviceStatus: payload.deviceStatus,
      signalStrength: payload.signalStrength ?? null,
      batteryPercent: payload.batteryPercent ?? null,
      alertSeverity: alertEvaluation.severity,
      updatedAt: timestamp,
      timestamp
    },
    [`devices/${payload.deviceId}`]: {
      deviceId: payload.deviceId,
      patientId: payload.patientId,
      status: payload.deviceStatus,
      lastSeenAt: timestamp,
      signalStrength: payload.signalStrength ?? null,
      batteryPercent: payload.batteryPercent ?? null
    },
    [`patients/${payload.patientId}/condition`]: alertEvaluation.level,
    [`patients/${payload.patientId}/status`]: alertEvaluation.level,
    [`patients/${payload.patientId}/updatedAt`]: timestamp
  };

  for (const alert of alertEvaluation.activeAlerts) {
    updates[`alerts/${payload.patientId}/${alert.type}`] = {
      ...alert,
      acknowledged: false,
      createdAt: timestamp,
      updatedAt: timestamp,
      resolvedAt: null
    };
    updates[`alertHistory/${payload.patientId}/${getHistoryKey(alert)}`] = {
      ...alert,
      salineLevel: payload.salineLevel,
      flowStatus: payload.flowStatus,
      deviceStatus: payload.deviceStatus,
      createdAt: timestamp
    };
  }

  for (const alertType of alertEvaluation.resolvedAlertTypes) {
    updates[`alerts/${payload.patientId}/${alertType}`] = null;
  }

  return {
    alert: primaryAlert,
    alerts: alertEvaluation.activeAlerts,
    updates,
    paths: Object.keys(updates)
  };
}

export async function ingestEsp32TelemetryPayload(
  input: unknown
): Promise<Esp32IngestionResult> {
  const validation = validateEsp32TelemetryPayload(input);

  if (!validation.valid || !validation.payload) {
    throw new Error(validation.errors.join(" "));
  }

  const database = getRealtimeDatabase();
  const { alert, alerts, paths, updates } = buildEsp32RealtimeUpdates(
    validation.payload
  );

  await update(ref(database), updates);

  return {
    patientId: validation.payload.patientId,
    deviceId: validation.payload.deviceId,
    alert,
    alerts,
    paths
  };
}

export async function writeEsp32TelemetryPayload(
  payload: Esp32TelemetryPayload
) {
  return ingestEsp32TelemetryPayload(payload);
}
