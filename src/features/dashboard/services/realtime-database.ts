"use client";

import {
  equalTo,
  onValue,
  orderByChild,
  query,
  ref,
  type DataSnapshot,
  type Query
} from "firebase/database";
import { getRealtimeDatabase } from "@/lib/firebase/database";
import type {
  FirebaseAlertRecord,
  FirebaseDeviceRecord,
  FirebasePatientRecord,
  FirebaseTelemetryRecord
} from "@/features/dashboard/types";

export { writeEsp32TelemetryPayload } from "@/features/esp32";

type SnapshotValue<T> = Record<string, T>;
type ErrorHandler = (error: Error) => void;
type Unsubscribe = () => void;

function snapshotToRecord<T>(snapshot: DataSnapshot) {
  return (snapshot.val() ?? {}) as SnapshotValue<T>;
}

function onValueRecord<T>(
  reference: Query,
  onChange: (value: SnapshotValue<T>) => void,
  onError: ErrorHandler
): Unsubscribe {
  const unsubscribe = onValue(
    reference,
    (snapshot) => onChange(snapshotToRecord<T>(snapshot)),
    (error) => onError(error)
  );

  return () => unsubscribe();
}

export function subscribeToPatientsForNurse(
  nurseId: string,
  onChange: (patients: SnapshotValue<FirebasePatientRecord>) => void,
  onError: ErrorHandler
) {
  const database = getRealtimeDatabase();
  const patientsQuery = query(
    ref(database, "patients"),
    orderByChild("assignedNurseId"),
    equalTo(nurseId)
  );

  return onValueRecord<FirebasePatientRecord>(patientsQuery, onChange, onError);
}

export function subscribeToPatientById(
  patientId: string,
  onChange: (patient: FirebasePatientRecord | null) => void,
  onError: ErrorHandler
) {
  const database = getRealtimeDatabase();
  const patientRef = ref(database, `patients/${patientId}`);

  return onValue(
    patientRef,
    (snapshot) => onChange((snapshot.val() as FirebasePatientRecord | null) ?? null),
    (error) => onError(error)
  );
}

export function subscribeToConnectionState(
  onChange: (connected: boolean) => void,
  onError: ErrorHandler
) {
  const database = getRealtimeDatabase();
  const connectionRef = ref(database, ".info/connected");

  return onValue(
    connectionRef,
    (snapshot) => onChange(Boolean(snapshot.val())),
    (error) => onError(error)
  );
}

export function subscribeToTelemetry(
  patientIds: string[],
  onChange: (telemetry: SnapshotValue<FirebaseTelemetryRecord>) => void,
  onError: ErrorHandler
) {
  const database = getRealtimeDatabase();
  const telemetry: SnapshotValue<FirebaseTelemetryRecord> = {};
  const unsubscribers = patientIds.map((patientId) => {
    const telemetryRef = ref(database, `telemetry/${patientId}`);

    return onValue(
      telemetryRef,
      (snapshot) => {
        const value = snapshot.val() as FirebaseTelemetryRecord | null;

        if (value) {
          telemetry[patientId] = value;
        } else {
          delete telemetry[patientId];
        }

        onChange({ ...telemetry });
      },
      (error) => onError(error)
    );
  });

  return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
}

export function subscribeToPatientTelemetry(
  patientId: string,
  onChange: (telemetry: FirebaseTelemetryRecord | null) => void,
  onError: ErrorHandler
) {
  const database = getRealtimeDatabase();
  const telemetryRef = ref(database, `telemetry/${patientId}`);

  return onValue(
    telemetryRef,
    (snapshot) =>
      onChange((snapshot.val() as FirebaseTelemetryRecord | null) ?? null),
    (error) => onError(error)
  );
}

export function subscribeToDevices(
  deviceIds: string[],
  onChange: (devices: SnapshotValue<FirebaseDeviceRecord>) => void,
  onError: ErrorHandler
) {
  const database = getRealtimeDatabase();
  const devices: SnapshotValue<FirebaseDeviceRecord> = {};
  const unsubscribers = deviceIds.map((deviceId) => {
    const deviceRef = ref(database, `devices/${deviceId}`);

    return onValue(
      deviceRef,
      (snapshot) => {
        const value = snapshot.val() as FirebaseDeviceRecord | null;

        if (value) {
          devices[deviceId] = value;
        } else {
          delete devices[deviceId];
        }

        onChange({ ...devices });
      },
      (error) => onError(error)
    );
  });

  return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
}

export function subscribeToDeviceById(
  deviceId: string,
  onChange: (device: FirebaseDeviceRecord | null) => void,
  onError: ErrorHandler
) {
  const database = getRealtimeDatabase();
  const deviceRef = ref(database, `devices/${deviceId}`);

  return onValue(
    deviceRef,
    (snapshot) => onChange((snapshot.val() as FirebaseDeviceRecord | null) ?? null),
    (error) => onError(error)
  );
}

export function subscribeToAlerts(
  patientIds: string[],
  onChange: (alerts: SnapshotValue<FirebaseAlertRecord[]>) => void,
  onError: ErrorHandler
) {
  const database = getRealtimeDatabase();
  const alerts: SnapshotValue<FirebaseAlertRecord[]> = {};
  const unsubscribers = patientIds.map((patientId) => {
    const alertsRef = ref(database, `alerts/${patientId}`);

    return onValue(
      alertsRef,
      (snapshot) => {
        const value = snapshot.val() as SnapshotValue<FirebaseAlertRecord> | null;

        if (value) {
          alerts[patientId] = Object.entries(value).map(([id, alert]) => ({
            ...alert,
            id
          }));
        } else {
          delete alerts[patientId];
        }

        onChange({ ...alerts });
      },
      (error) => onError(error)
    );
  });

  return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
}

export function subscribeToPatientAlerts(
  patientId: string,
  onChange: (alerts: FirebaseAlertRecord[]) => void,
  onError: ErrorHandler
) {
  const database = getRealtimeDatabase();
  const alertsRef = ref(database, `alerts/${patientId}`);

  return onValue(
    alertsRef,
    (snapshot) => {
      const value = snapshot.val() as SnapshotValue<FirebaseAlertRecord> | null;

      onChange(
        value
          ? Object.entries(value).map(([id, alert]) => ({
              ...alert,
              id
            }))
          : []
      );
    },
    (error) => onError(error)
  );
}
