# Firebase Schema Draft

This document defines the initial cloud data shape. The exact Firebase product can be chosen during integration:

- Firestore is recommended for structured patient/device records.
- Realtime Database is recommended if ultra-simple low-latency ESP32 writes are preferred.

## Collections / Nodes

```text
nurses/
patients/
devices/
telemetry/
alerts/
```

## Patient

```ts
{
  id: string;
  name: string;
  bedNumber: string;
  ward: string;
  assignedNurseId: string;
  deviceId: string;
  condition: "stable" | "warning" | "emergency";
  createdAt: string;
  updatedAt: string;
}
```

## Device Telemetry

```ts
{
  deviceId: string;
  patientId: string;
  salineLevelPercent: number;
  salineWeightGrams: number;
  flowRateMlPerMinute: number;
  flowStatus: "normal" | "slow" | "interrupted" | "blocked";
  salineStatus: "normal" | "low" | "empty";
  batteryPercent?: number;
  signalStrength?: number;
  recordedAt: string;
}
```

## Alert

```ts
{
  id: string;
  patientId: string;
  deviceId: string;
  severity: "warning" | "emergency";
  type: "low_saline" | "empty_saline" | "slow_flow" | "flow_interrupted" | "possible_blockage";
  message: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
  createdAt: string;
  resolvedAt?: string;
}
```

## Security Notes

- Nurses should only access assigned wards or patients.
- Device writes should be restricted by per-device credentials or a backend relay in production.
- Dashboard clients should not be trusted to create privileged device telemetry.
