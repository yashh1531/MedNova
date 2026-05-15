# ESP32 Data Protocol

The ESP32 sends telemetry snapshots to Firebase at a fixed interval and immediately when emergency states are detected.

## Telemetry Payload

```json
{
  "deviceId": "mednova-device-001",
  "patientId": "patient-001",
  "salineLevelPercent": 72,
  "salineWeightGrams": 360,
  "flowRateMlPerMinute": 58,
  "flowStatus": "normal",
  "salineStatus": "normal",
  "deviceStatus": "online",
  "recordedAt": "2026-05-15T08:00:00.000Z"
}
```

## Status Values

### Saline Status

- `normal` - safe remaining level.
- `low` - nurse should prepare replacement.
- `empty` - immediate intervention required.

### Flow Status

- `normal` - expected IV flow.
- `slow` - flow is below configured threshold.
- `interrupted` - no flow detected.
- `blocked` - possible blockage or abnormal sustained flow pattern.

### Device Status

- `online`
- `offline`
- `maintenance`

## Timing

- Normal telemetry interval: 5-10 seconds during prototype testing.
- Emergency update: send immediately after state classification.
- Dashboard should treat stale telemetry as a warning or offline state.
