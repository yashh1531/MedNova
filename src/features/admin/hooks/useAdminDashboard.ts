"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { firebaseRealtimeDatabaseReady } from "@/lib/firebase/client";
import type {
  AttendanceSession,
  HospitalRecord,
  NurseRecord,
  PerformanceLog,
  ResponseLog
} from "@/types/mednova";
import type {
  FirebaseAlertRecord,
  FirebaseDeviceRecord,
  FirebasePatientRecord,
  FirebaseTelemetryRecord
} from "@/features/dashboard/types";
import {
  subscribeToAlerts,
  subscribeToAllNurses,
  subscribeToAllPatients,
  subscribeToAttendance,
  subscribeToConnectionState,
  subscribeToDevices,
  subscribeToHospital,
  subscribeToPerformanceLogs,
  subscribeToResponseLogs,
  subscribeToTelemetry
} from "@/features/dashboard/services/realtime-database";
import type { AdminDashboardState } from "@/features/admin/types";
import {
  buildAdminAlerts,
  buildAdminDevices,
  buildAdminPatients,
  buildAdminStats,
  buildNurseSummaries,
  flattenPerformanceLogs,
  flattenResponseLogs
} from "@/features/admin/utils/admin-metrics";

function getSortedKeys(value: Record<string, unknown>) {
  return Object.keys(value).sort();
}

function getSignature(value: string[]) {
  return value.join("|");
}

function getSnapshotSignature<T>(value: T) {
  return JSON.stringify(value);
}

export function useAdminDashboard(hospitalId: string | undefined): AdminDashboardState {
  const [hospital, setHospital] = useState<HospitalRecord | null>(null);
  const [patients, setPatients] = useState<Record<string, FirebasePatientRecord>>({});
  const [telemetry, setTelemetry] = useState<Record<string, FirebaseTelemetryRecord>>({});
  const [devices, setDevices] = useState<Record<string, FirebaseDeviceRecord>>({});
  const [alerts, setAlerts] = useState<Record<string, FirebaseAlertRecord[]>>({});
  const [nurses, setNurses] = useState<Record<string, NurseRecord>>({});
  const [attendance, setAttendance] = useState<
    Record<string, Record<string, AttendanceSession>>
  >({});
  const [performanceLogs, setPerformanceLogs] = useState<
    Record<string, Record<string, PerformanceLog>>
  >({});
  const [responseLogs, setResponseLogs] = useState<
    Record<string, Record<string, ResponseLog>>
  >({});
  const [connected, setConnected] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const patientsSignatureRef = useRef("");

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!firebaseRealtimeDatabaseReady) {
      return;
    }

    return subscribeToConnectionState(setConnected, (databaseError) => {
      setConnected(false);
      setError(databaseError.message);
    });
  }, []);

  useEffect(() => {
    if (!hospitalId || !firebaseRealtimeDatabaseReady) {
      return;
    }

    const unsubscribers = [
      subscribeToHospital(hospitalId, setHospital, (databaseError) =>
        setError(databaseError.message)
      ),
      subscribeToAllPatients((patientSnapshot) => {
        const signature = getSnapshotSignature(patientSnapshot);
        if (patientsSignatureRef.current !== signature) {
          patientsSignatureRef.current = signature;
          setPatients(patientSnapshot);
          setLastSyncedAt(Date.now());
        }
        setHasLoaded(true);
      }, (databaseError) => {
        setError(databaseError.message);
        setHasLoaded(true);
      }),
      subscribeToAllNurses(setNurses, (databaseError) =>
        setError(databaseError.message)
      ),
      subscribeToAttendance(setAttendance, (databaseError) =>
        setError(databaseError.message)
      ),
      subscribeToPerformanceLogs(setPerformanceLogs, (databaseError) =>
        setError(databaseError.message)
      ),
      subscribeToResponseLogs(setResponseLogs, (databaseError) =>
        setError(databaseError.message)
      )
    ];

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [hospitalId]);

  const patientIds = useMemo(() => getSortedKeys(patients), [patients]);
  const patientIdsSignature = useMemo(() => getSignature(patientIds), [patientIds]);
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
  const deviceIdsSignature = useMemo(() => getSignature(deviceIds), [deviceIds]);

  useEffect(() => {
    if (patientIds.length === 0) {
      return;
    }

    const unsubscribeTelemetry = subscribeToTelemetry(
      patientIds,
      (telemetrySnapshot) => {
        setTelemetry(telemetrySnapshot);
        setLastSyncedAt(Date.now());
      },
      (databaseError) => setError(databaseError.message)
    );
    const unsubscribeAlerts = subscribeToAlerts(
      patientIds,
      (alertSnapshot) => {
        setAlerts(alertSnapshot);
        setLastSyncedAt(Date.now());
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

    return subscribeToDevices(deviceIds, setDevices, (databaseError) =>
      setError(databaseError.message)
    );
  }, [deviceIds, deviceIdsSignature]);

  const patientMonitors = useMemo(
    () => buildAdminPatients(patients, telemetry, devices, alerts),
    [alerts, devices, patients, telemetry]
  );
  const deviceMonitors = useMemo(
    () => buildAdminDevices(patients, telemetry, devices, now),
    [devices, now, patients, telemetry]
  );
  const activeAlerts = useMemo(
    () => buildAdminAlerts(patients, alerts),
    [alerts, patients]
  );
  const unresolvedEmergencies = useMemo(
    () =>
      activeAlerts.filter((item) => item.alert.severity === "emergency"),
    [activeAlerts]
  );
  const nurseSummaries = useMemo(
    () =>
      buildNurseSummaries({
        nurses,
        patients,
        attendance,
        performanceLogs,
        responseLogs
      }),
    [attendance, nurses, patients, performanceLogs, responseLogs]
  );
  const flatPerformanceLogs = useMemo(
    () => flattenPerformanceLogs(performanceLogs),
    [performanceLogs]
  );
  const flatResponseLogs = useMemo(
    () => flattenResponseLogs(responseLogs),
    [responseLogs]
  );

  return {
    hospital,
    patients: patientMonitors,
    devices: deviceMonitors,
    nurses: nurseSummaries,
    activeAlerts,
    unresolvedEmergencies,
    stats: buildAdminStats({
      patients: patientMonitors,
      nurses: nurseSummaries,
      activeAlerts,
      unresolvedEmergencies,
      hospital
    }),
    performanceLogs: flatPerformanceLogs,
    responseLogs: flatResponseLogs,
    loading: Boolean(hospitalId) && firebaseRealtimeDatabaseReady && !hasLoaded,
    error:
      error ??
      (hospitalId && !firebaseRealtimeDatabaseReady
        ? "Firebase Realtime Database is not configured."
        : null),
    connected,
    lastSyncedAt
  };
}
