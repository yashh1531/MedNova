# ESP32 Integration

This feature owns browser-side ESP32 telemetry ingestion utilities for the MedNova prototype.

## Responsibilities

- Validate incoming ESP32 JSON payloads.
- Normalize missing device and telemetry fields.
- Classify warnings and emergencies.
- Write synchronized updates to Firebase Realtime Database.
- Provide a mock ESP32 simulator for local testing.

## Firebase Paths Written

```text
telemetry/{patientId}
devices/{deviceId}
patients/{patientId}/condition
patients/{patientId}/status
patients/{patientId}/updatedAt
alerts/{patientId}/{alertType}
```

Production hardware should eventually send telemetry through a trusted backend or secured device-auth path. The current utilities are intended for prototype ingestion and simulator workflows.
