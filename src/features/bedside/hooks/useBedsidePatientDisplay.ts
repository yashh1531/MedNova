"use client";

import { useEffect, useMemo, useState } from "react";
import { firebaseRealtimeDatabaseReady } from "@/lib/firebase/client";
import type {
  FirebaseAlertRecord,
  FirebaseDeviceRecord,
  FirebasePatientRecord,
  FirebaseTelemetryRecord
} from "@/features/dashboard/types";
import {
  subscribeToConnectionState,
  subscribeToDeviceById,
  subscribeToPatientAlerts,
  subscribeToPatientById,
  subscribeToPatientTelemetry
} from "@/features/dashboard/services/realtime-database";
import { buildPatientMonitor } from "@/features/dashboard/utils/monitoring";
import type { BedsideDisplayState } from "@/features/bedside/types";

export function useBedsidePatientDisplay(patientId: string): BedsideDisplayState {
  const [patient, setPatient] = useState<FirebasePatientRecord | null>(null);
  const [telemetry, setTelemetry] = useState<FirebaseTelemetryRecord | null>(null);
  const [device, setDevice] = useState<FirebaseDeviceRecord | null>(null);
  const [alerts, setAlerts] = useState<FirebaseAlertRecord[]>([]);
  const [connected, setConnected] = useState(false);
  const [hasLoadedPatient, setHasLoadedPatient] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 10_000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!firebaseRealtimeDatabaseReady) {
      return;
    }

    return subscribeToConnectionState(
      setConnected,
      (databaseError) => {
        setConnected(false);
        setError(databaseError.message);
      }
    );
  }, []);

  useEffect(() => {
    if (!patientId || !firebaseRealtimeDatabaseReady) {
      return;
    }

    const unsubscribePatient = subscribeToPatientById(
      patientId,
      (patientSnapshot) => {
        setPatient(patientSnapshot);
        setHasLoadedPatient(true);
      },
      (databaseError) => {
        setError(databaseError.message);
        setHasLoadedPatient(true);
      }
    );
    const unsubscribeTelemetry = subscribeToPatientTelemetry(
      patientId,
      setTelemetry,
      (databaseError) => setError(databaseError.message)
    );
    const unsubscribeAlerts = subscribeToPatientAlerts(
      patientId,
      setAlerts,
      (databaseError) => setError(databaseError.message)
    );

    return () => {
      unsubscribePatient();
      unsubscribeTelemetry();
      unsubscribeAlerts();
    };
  }, [patientId]);

  const deviceId = patient?.deviceId ?? telemetry?.deviceId;

  useEffect(() => {
    if (!deviceId || !firebaseRealtimeDatabaseReady) {
      return;
    }

    return subscribeToDeviceById(deviceId, setDevice, (databaseError) =>
      setError(databaseError.message)
    );
  }, [deviceId]);

  const activeDevice = useMemo(() => {
    if (!deviceId) {
      return undefined;
    }

    return device?.deviceId === deviceId || !device?.deviceId ? device ?? undefined : undefined;
  }, [device, deviceId]);

  const monitor = useMemo(() => {
    if (!patient) {
      return null;
    }

    void now;
    return buildPatientMonitor(
      patientId,
      patient,
      telemetry ?? undefined,
      activeDevice,
      alerts
    );
  }, [activeDevice, alerts, now, patient, patientId, telemetry]);

  const configurationError =
    !firebaseRealtimeDatabaseReady
      ? "Firebase Realtime Database is not configured for bedside display."
      : null;

  return {
    patient,
    telemetry,
    device,
    alerts,
    monitor,
    loading: firebaseRealtimeDatabaseReady && !hasLoadedPatient && !error,
    error: error ?? configurationError,
    connected
  };
}
