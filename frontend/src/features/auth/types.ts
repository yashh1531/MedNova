import type { User } from "firebase/auth";

export interface NurseSession {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface AuthState {
  nurse: NurseSession | null;
  firebaseUser: User | null;
  loading: boolean;
  ready: boolean;
  error: string | null;
}

export interface SignInCredentials {
  email: string;
  password: string;
}
