"use client";

import {
  firebaseDatabase,
  firebaseRealtimeDatabaseReady
} from "@/lib/firebase/client";

export function getRealtimeDatabase() {
  if (!firebaseRealtimeDatabaseReady || !firebaseDatabase) {
    throw new Error(
      "Firebase Realtime Database is not configured. Check NEXT_PUBLIC_FIREBASE_DATABASE_URL."
    );
  }

  return firebaseDatabase;
}
