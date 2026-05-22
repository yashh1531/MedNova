# Alerts Feature

Owns warning and emergency alert UI, acknowledgement actions, and alert filtering.

Alert severity should remain consistent with the shared domain types.

## Alert Logic

- `alert-logic.ts` centralizes telemetry alert rules.
- Active alerts are written to `alerts/{patientId}/{alertType}`.
- Historical alert events are written to `alertHistory/{patientId}/{eventId}`.
- Dashboard cards update automatically through existing realtime listeners.
