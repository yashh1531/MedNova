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
import {
  buildAuthSession,
  fetchUserProfile
} from "@/features/auth/user-profile-service";
import type { AuthSession, SignInCredentials } from "@/features/auth/types";
import type { UserRole } from "@/types/mednova";

export function mapFirebaseUserToNurse(user: User) {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName
  };
}

export async function resolveAuthSession(user: User): Promise<AuthSession> {
  const profile = await fetchUserProfile(
    user.uid,
    user.email,
    user.displayName
  );

  return buildAuthSession(user.uid, user.email, user.displayName, profile);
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

export async function signInNurse({
  email,
  password,
  expectedRole
}: SignInCredentials) {
  if (!firebaseAuth) {
    throw new Error("Firebase is not configured for this environment.");
  }

  await setPersistence(firebaseAuth, browserLocalPersistence);
  const credential = await signInWithEmailAndPassword(
    firebaseAuth,
    email,
    password
  );
  const session = await resolveAuthSession(credential.user);

  if (expectedRole && session.role !== expectedRole) {
    await signOut(firebaseAuth);
    throw new Error(
      `This account is registered as ${session.role}. Use the ${session.role} login portal.`
    );
  }

  return session;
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

export function hasRole(session: AuthSession | null, role: UserRole) {
  return session?.role === role;
}
