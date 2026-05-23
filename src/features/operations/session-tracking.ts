"use client";

import { push, ref, serverTimestamp, set, update } from "firebase/database";
import { getRealtimeDatabase } from "@/lib/firebase/database";
import {
  attendancePath,
  nursePath,
  performanceLogPath,
  responseLogPath
} from "@/lib/firebase/paths";
import type { AlertType } from "@/types/mednova";

const DEFAULT_HOSPITAL_ID =
  process.env.NEXT_PUBLIC_MEDNOVA_HOSPITAL_ID ?? "hospital-001";

function createLogId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function recordNurseLogin(params: {
  nurseId: string;
  email: string;
  displayName?: string;
  hospitalId?: string;
  ward?: string;
}) {
  const database = getRealtimeDatabase();
  const hospitalId = params.hospitalId ?? DEFAULT_HOSPITAL_ID;
  const sessionRef = push(ref(database, `attendance/${params.nurseId}`));
  const sessionId = sessionRef.key;

  if (!sessionId) {
    return null;
  }

  const timestamp = serverTimestamp();

  const loginLogId = createLogId();

  await Promise.all([
    set(sessionRef, {
      id: sessionId,
      nurseId: params.nurseId,
      hospitalId,
      loginAt: timestamp,
      status: "active",
      ward: params.ward ?? null
    }),
    update(ref(database, nursePath(params.nurseId)), {
      id: params.nurseId,
      uid: params.nurseId,
      email: params.email,
      displayName: params.displayName ?? params.email,
      hospitalId,
      ward: params.ward ?? null,
      status: "online",
      lastLoginAt: timestamp,
      lastActiveAt: timestamp,
      shiftStartedAt: timestamp
    }),
    set(ref(database, performanceLogPath(params.nurseId, loginLogId)), {
      id: loginLogId,
      nurseId: params.nurseId,
      hospitalId,
      type: "login",
      createdAt: timestamp
    })
  ]);

  return sessionId;
}

export async function recordNurseLogout(params: {
  nurseId: string;
  sessionId?: string | null;
  hospitalId?: string;
}) {
  const database = getRealtimeDatabase();
  const hospitalId = params.hospitalId ?? DEFAULT_HOSPITAL_ID;
  const timestamp = serverTimestamp();
  const updates: Record<string, unknown> = {
    [nursePath(params.nurseId)]: {
      status: "offline",
      lastLogoutAt: timestamp,
      lastActiveAt: timestamp
    }
  };

  if (params.sessionId) {
    updates[attendancePath(params.nurseId, params.sessionId)] = {
      logoutAt: timestamp,
      status: "completed"
    };
  }

  await Promise.all([
    update(ref(database), updates),
    set(ref(database, performanceLogPath(params.nurseId, createLogId())), {
      id: createLogId(),
      nurseId: params.nurseId,
      hospitalId,
      type: "logout",
      createdAt: timestamp
    })
  ]);
}

export async function recordNurseHeartbeat(params: {
  nurseId: string;
  hospitalId?: string;
}) {
  const database = getRealtimeDatabase();
  const timestamp = serverTimestamp();

  await update(ref(database, nursePath(params.nurseId)), {
    status: "on_shift",
    lastActiveAt: timestamp
  });
}

export async function recordAlertResponse(params: {
  nurseId: string;
  patientId: string;
  alertType: AlertType;
  severity: "warning" | "emergency";
  responseTimeMs: number;
  hospitalId?: string;
}) {
  const database = getRealtimeDatabase();
  const hospitalId = params.hospitalId ?? DEFAULT_HOSPITAL_ID;
  const timestamp = serverTimestamp();
  const logId = createLogId();

  await Promise.all([
    set(ref(database, responseLogPath(params.nurseId, logId)), {
      id: logId,
      nurseId: params.nurseId,
      patientId: params.patientId,
      alertType: params.alertType,
      severity: params.severity,
      responseTimeMs: params.responseTimeMs,
      acknowledgedAt: timestamp,
      hospitalId
    }),
    set(ref(database, performanceLogPath(params.nurseId, createLogId())), {
      id: createLogId(),
      nurseId: params.nurseId,
      hospitalId,
      type: params.severity === "emergency" ? "emergency_response" : "alert_handled",
      patientId: params.patientId,
      alertType: params.alertType,
      responseTimeMs: params.responseTimeMs,
      createdAt: timestamp
    })
  ]);
}
