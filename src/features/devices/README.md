# Devices Feature

Owns ESP32 fleet monitoring for MedNova.

## Responsibilities

- Build device monitoring view models from Firebase patient, device, and telemetry records.
- Track heartbeat health from `devices/{deviceId}/lastSeenAt`.
- Infer offline state when heartbeat data is stale or missing.
- Surface patient-device assignment, last sync, signal strength, battery, and telemetry health.
- Keep device monitoring UI separate from patient card UI.

Device cards are rendered by `components/DeviceMonitoringPanel.tsx`.
