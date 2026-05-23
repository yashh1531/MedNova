"use client";

import { get, ref } from "firebase/database";
import { getRealtimeDatabase } from "@/lib/firebase/database";
import { userPath } from "@/lib/firebase/paths";
import type { MedNovaUserProfile, UserRole } from "@/types/mednova";

const DEFAULT_HOSPITAL_ID =
  process.env.NEXT_PUBLIC_MEDNOVA_HOSPITAL_ID ?? "hospital-001";

function inferRoleFromEmail(email: string | null | undefined): UserRole {
  if (!email) {
    return "nurse";
  }

  return email.toLowerCase().includes("admin") ? "admin" : "nurse";
}

export async function fetchUserProfile(
  uid: string,
  email: string | null,
  displayName: string | null
): Promise<MedNovaUserProfile> {
  try {
    const database = getRealtimeDatabase();
    const snapshot = await get(ref(database, userPath(uid)));
    const value = snapshot.val() as Partial<MedNovaUserProfile> | null;

    if (value?.role) {
      return {
        uid,
        email: value.email ?? email ?? "",
        displayName: value.displayName ?? displayName ?? undefined,
        role: value.role,
        hospitalId: value.hospitalId ?? DEFAULT_HOSPITAL_ID,
        ward: value.ward
      };
    }
  } catch {
    // Fall through to inferred profile when users node is missing in prototype setups.
  }

  return {
    uid,
    email: email ?? "",
    displayName: displayName ?? undefined,
    role: inferRoleFromEmail(email),
    hospitalId: DEFAULT_HOSPITAL_ID
  };
}

export function buildAuthSession(
  uid: string,
  email: string | null,
  displayName: string | null,
  profile: MedNovaUserProfile
) {
  return {
    uid,
    email,
    displayName: profile.displayName ?? displayName,
    role: profile.role,
    hospitalId: profile.hospitalId,
    ward: profile.ward
  };
}
