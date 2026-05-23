"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { firebaseRealtimeDatabaseReady } from "@/lib/firebase/client";
import type {
  FirebaseAlertRecord,
  FirebaseDeviceRecord,
  FirebasePatientRecord,
  FirebaseTelemetryRecord,
  RealtimeDashboardState
} from "@/features/dashboard/types";
import {
  subscribeToConnectionState,
  subscribeToAlerts,
  subscribeToDevices,
  subscribeToPatientsForNurse,
  subscribeToTelemetry
} from "@/features/dashboard/services/realtime-database";
import {
  buildDashboardStats,
  buildPatientMonitor
} from "@/features/dashboard/utils/monitoring";
import { buildDeviceMonitors } from "@/features/devices";

type SnapshotValue<T> = Record<string, T>;

function getSortedKeys(value: Record<string, unknown>) {
  return Object.keys(value).sort();
}

function getSnapshotSignature<T>(value: T) {
  return JSON.stringify(value);
}

function getSignature(value: string[]) {
  return value.join("|");
}

export function useRealtimeDashboard(
  nurseId: string | undefined,
  hospitalId?: string
): RealtimeDashboardState {
  void hospitalId;
  const [patients, setPatients] = useState<SnapshotValue<FirebasePatientRecord>>(
    {}
  );
  const [telemetry, setTelemetry] = useState<
    SnapshotValue<FirebaseTelemetryRecord>
  >({});
  const [devices, setDevices] = useState<SnapshotValue<FirebaseDeviceRecord>>({});
  const [alerts, setAlerts] = useState<SnapshotValue<FirebaseAlertRecord[]>>({});
  const [hasLoadedPatients, setHasLoadedPatients] = useState(false);
  const [connected, setConnected] = useState(false);
  const [hasReceivedConnectionState, setHasReceivedConnectionState] =
    useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);
  const patientsSignatureRef = useRef("");
  const telemetrySignatureRef = useRef("");
  const devicesSignatureRef = useRef("");
  const alertsSignatureRef = useRef("");

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 15_000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!firebaseRealtimeDatabaseReady) {
      return;
    }

    return subscribeToConnectionState(
      (isConnected) => {
        setConnected(isConnected);
        setHasReceivedConnectionState(true);
      },
      (databaseError) => {
        setError(databaseError.message);
        setConnected(false);
        setHasReceivedConnectionState(true);
      }
    );
  }, []);

  useEffect(() => {
    if (!nurseId || !firebaseRealtimeDatabaseReady) {
      return;
    }

    return subscribeToPatientsForNurse(
      nurseId,
      (patientSnapshot) => {
        const nextSignature = getSnapshotSignature(patientSnapshot);

        if (patientsSignatureRef.current !== nextSignature) {
          patientsSignatureRef.current = nextSignature;
          setPatients(patientSnapshot);
          setLastSyncedAt(Date.now());
        }

        setHasLoadedPatients(true);
      },
      (databaseError) => {
        setError(databaseError.message);
        setHasLoadedPatients(true);
      }
    );
  }, [nurseId]);

  const patientIds = useMemo(() => getSortedKeys(patients), [patients]);
  const deviceIds = useMemo(
    () =>
      Array.from(
        new Set(
          Object.values(patients)
            .map((patient) => patient.deviceId)
            .filter(Boolean)
        )
      ).sort(),
    [patients]
  );
  const patientIdsSignature = useMemo(() => getSignature(patientIds), [patientIds]);
  const deviceIdsSignature = useMemo(() => getSignature(deviceIds), [deviceIds]);

  useEffect(() => {
    if (patientIds.length === 0) {
      return;
    }

    const unsubscribeTelemetry = subscribeToTelemetry(
      patientIds,
      (telemetrySnapshot) => {
        const nextSignature = getSnapshotSignature(telemetrySnapshot);

        if (telemetrySignatureRef.current !== nextSignature) {
          telemetrySignatureRef.current = nextSignature;
          setTelemetry(telemetrySnapshot);
          setLastSyncedAt(Date.now());
        }
      },
      (databaseError) => setError(databaseError.message)
    );
    const unsubscribeAlerts = subscribeToAlerts(
      patientIds,
      (alertSnapshot) => {
        const nextSignature = getSnapshotSignature(alertSnapshot);

        if (alertsSignatureRef.current !== nextSignature) {
          alertsSignatureRef.current = nextSignature;
          setAlerts(alertSnapshot);
          setLastSyncedAt(Date.now());
        }
      },
      (databaseError) => setError(databaseError.message)
    );

    return () => {
      unsubscribeTelemetry();
      unsubscribeAlerts();
    };
  }, [patientIds, patientIdsSignature]);

  useEffect(() => {
    if (deviceIds.length === 0) {
      return;
    }

    return subscribeToDevices(
      deviceIds,
      (deviceSnapshot) => {
        const nextSignature = getSnapshotSignature(deviceSnapshot);

        if (devicesSignatureRef.current !== nextSignature) {
          devicesSignatureRef.current = nextSignature;
          setDevices(deviceSnapshot);
          setLastSyncedAt(Date.now());
        }
      },
      (databaseError) => setError(databaseError.message)
    );
  }, [deviceIds, deviceIdsSignature]);

  const patientMonitors = useMemo(
    () =>
      Object.entries(patients)
        .map(([patientId, patient]) =>
          buildPatientMonitor(
            patientId,
            patient,
            telemetry[patientId],
            devices[patient.deviceId],
            alerts[patientId] ?? []
          )
        )
        .sort((first, second) => {
          const conditionRank = { emergency: 0, warning: 1, stable: 2 };
          return (
            conditionRank[first.condition] - conditionRank[second.condition] ||
            first.bedNumber.localeCompare(second.bedNumber)
          );
        }),
    [alerts, devices, patients, telemetry]
  );

  const deviceMonitors = useMemo(
    () =>
      buildDeviceMonitors({
        patients,
        telemetry,
        devices,
        now
      }),
    [devices, now, patients, telemetry]
  );

  const configurationError =
    nurseId && !firebaseRealtimeDatabaseReady
      ? "Firebase Realtime Database is not configured. Check NEXT_PUBLIC_FIREBASE_DATABASE_URL."
      : null;
  const connectionStatus = !firebaseRealtimeDatabaseReady
    ? "offline"
    : connected
      ? "connected"
      : hasReceivedConnectionState
        ? hasLoadedPatients
          ? "reconnecting"
          : "offline"
        : "connecting";

  return {
    patients: patientMonitors,
    devices: deviceMonitors,
    stats: buildDashboardStats(patientMonitors),
    loading:
      Boolean(nurseId) &&
      firebaseRealtimeDatabaseReady &&
      !hasLoadedPatients &&
      !error,
    error: error ?? configurationError,
    connected,
    connectionStatus,
    lastSyncedAt
  };
}
