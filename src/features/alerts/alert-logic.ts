import type { AlertSeverity, AlertType, PatientCondition } from "@/types/mednova";
import type {
  AlertEvaluationResult,
  EvaluatedTelemetryAlert,
  TelemetryAlertInput,
  TelemetryAlertRule
} from "@/features/alerts/types";

export const alertTypes: AlertType[] = [
  "low_saline",
  "empty_saline",
  "slow_flow",
  "flow_interrupted",
  "possible_blockage",
  "device_offline",
  "unstable_telemetry"
];

export const telemetryAlertRules: TelemetryAlertRule[] = [
  {
    type: "empty_saline",
    severity: "emergency",
    level: "emergency",
    message: "Saline bottle empty",
    isActive: (input) => input.salineLevel <= 5
  },
  {
    type: "flow_interrupted",
    severity: "emergency",
    level: "emergency",
    message: "IV flow interrupted",
    isActive: (input) => input.flowStatus === "interrupted"
  },
  {
    type: "possible_blockage",
    severity: "emergency",
    level: "emergency",
    message: "Possible IV flow blockage",
    isActive: (input) => input.flowStatus === "blocked"
  },
  {
    type: "device_offline",
    severity: "emergency",
    level: "emergency",
    message: "Device offline",
    isActive: (input) => input.deviceStatus === "offline"
  },
  {
    type: "low_saline",
    severity: "warning",
    level: "warning",
    message: "Low saline level",
    isActive: (input) => input.salineLevel > 5 && input.salineLevel <= 20
  },
  {
    type: "slow_flow",
    severity: "warning",
    level: "warning",
    message: "IV flow is slower than expected",
    isActive: (input) => input.flowStatus === "slow"
  },
  {
    type: "unstable_telemetry",
    severity: "warning",
    level: "warning",
    message: "Unstable telemetry readings",
    isActive: (input) =>
      input.deviceStatus === "unstable" ||
      (typeof input.signalStrength === "number" && input.signalStrength < -82) ||
      (typeof input.batteryPercent === "number" && input.batteryPercent <= 15)
  }
];

export function getHighestAlertLevel(
  alerts: Pick<EvaluatedTelemetryAlert, "level">[]
): PatientCondition {
  if (alerts.some((alert) => alert.level === "emergency")) {
    return "emergency";
  }

  if (alerts.some((alert) => alert.level === "warning")) {
    return "warning";
  }

  return "stable";
}

export function getHighestAlertSeverity(
  alerts: Pick<EvaluatedTelemetryAlert, "severity">[]
): AlertSeverity | "none" {
  if (alerts.some((alert) => alert.severity === "emergency")) {
    return "emergency";
  }

  if (alerts.some((alert) => alert.severity === "warning")) {
    return "warning";
  }

  return "none";
}

export function evaluateTelemetryAlerts(
  input: TelemetryAlertInput
): AlertEvaluationResult {
  const activeAlerts = telemetryAlertRules
    .filter((rule) => rule.isActive(input))
    .map((rule) => ({
      patientId: input.patientId,
      deviceId: input.deviceId,
      type: rule.type,
      severity: rule.severity,
      level: rule.level,
      message: rule.message
    }));
  const activeTypes = new Set(activeAlerts.map((alert) => alert.type));

  return {
    level: getHighestAlertLevel(activeAlerts),
    severity: getHighestAlertSeverity(activeAlerts),
    activeAlerts,
    resolvedAlertTypes: alertTypes.filter((type) => !activeTypes.has(type))
  };
}

export function getPrimaryAlert(
  alerts: EvaluatedTelemetryAlert[]
): EvaluatedTelemetryAlert | null {
  return (
    alerts.find((alert) => alert.severity === "emergency") ??
    alerts.find((alert) => alert.severity === "warning") ??
    null
  );
}
