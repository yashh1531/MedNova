# MedNova Architecture

MedNova is organized as a small monorepo with three main workspaces:

- `frontend/` - Nurse-facing realtime dashboard built with Next.js, TypeScript, and Tailwind CSS.
- `esp32/` - ESP32 firmware responsible for sensor reads, local alerts, display output, and cloud telemetry.
- `docs/` - Project architecture, data contracts, wiring notes, and hardware/cloud integration references.

## System Flow

```text
Load Cell + HX711 + Flow Sensor
        |
      ESP32
        |
Firebase Realtime Database / Firestore
        |
Next.js Nurse Dashboard
```

## Frontend Responsibilities

The dashboard is responsible for:

- Nurse authentication.
- Realtime patient supervision.
- Saline level visualization.
- IV flow status visualization.
- Emergency and warning alert presentation.
- Scalable patient, alert, and device UI modules.

## Firmware Responsibilities

The ESP32 firmware is responsible for:

- Reading saline weight from the load cell through HX711.
- Reading IV flow pulses from the flow sensor.
- Classifying normal, warning, and emergency states.
- Driving OLED, buzzer, and LED indicators.
- Sending structured telemetry to Firebase.

## Cloud Responsibilities

Firebase will provide:

- Authentication for nurses.
- Realtime device telemetry storage.
- Patient and device mapping.
- Alert state synchronization between hardware and dashboard.

Implementation details are intentionally separated so each layer can evolve without tightly coupling dashboard UI, cloud schema, and hardware code.
