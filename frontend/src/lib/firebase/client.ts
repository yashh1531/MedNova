"use client";

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { firebaseConfig, hasFirebaseConfig } from "@/lib/firebase/config";

export const firebaseClientReady = hasFirebaseConfig();

export const firebaseApp: FirebaseApp | null = firebaseClientReady
  ? getApps().length > 0
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

export const firebaseAuth: Auth | null = firebaseApp ? getAuth(firebaseApp) : null;
