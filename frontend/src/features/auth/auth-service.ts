"use client";

import {
  browserLocalPersistence,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  type User
} from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase/client";
import type { NurseSession, SignInCredentials } from "@/features/auth/types";

export function mapFirebaseUserToNurse(user: User): NurseSession {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName
  };
}

export function subscribeToNurseAuth(
  onChange: (user: User | null) => void,
  onError: (error: Error) => void
) {
  if (!firebaseAuth) {
    onChange(null);
    return () => undefined;
  }

  return onAuthStateChanged(firebaseAuth, onChange, onError);
}

export async function signInNurse({ email, password }: SignInCredentials) {
  if (!firebaseAuth) {
    throw new Error("Firebase is not configured for this environment.");
  }

  await setPersistence(firebaseAuth, browserLocalPersistence);
  const credential = await signInWithEmailAndPassword(
    firebaseAuth,
    email,
    password
  );

  return mapFirebaseUserToNurse(credential.user);
}

export async function signOutNurse() {
  if (!firebaseAuth) {
    return;
  }

  await signOut(firebaseAuth);
}

export async function sendNursePasswordReset(email: string) {
  if (!firebaseAuth) {
    throw new Error("Firebase is not configured for this environment.");
  }

  await sendPasswordResetEmail(firebaseAuth, email);
}

export function getAuthErrorMessage(error: unknown) {
  if (!(error instanceof Error)) {
    return "Authentication failed. Please try again.";
  }

  if (error.message.includes("auth/invalid-credential")) {
    return "Invalid email or password.";
  }

  if (error.message.includes("auth/too-many-requests")) {
    return "Too many login attempts. Please wait and try again.";
  }

  return error.message;
}
