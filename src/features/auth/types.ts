import type { User } from "firebase/auth";
import type { MedNovaUserProfile, UserRole } from "@/types/mednova";

export interface NurseSession {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface AuthSession extends NurseSession {
  role: UserRole;
  hospitalId: string;
  ward?: string;
}

export interface AuthState {
  nurse: NurseSession | null;
  profile: MedNovaUserProfile | null;
  session: AuthSession | null;
  firebaseUser: User | null;
  loading: boolean;
  ready: boolean;
  error: string | null;
}

export interface SignInCredentials {
  email: string;
  password: string;
  expectedRole?: UserRole;
}
