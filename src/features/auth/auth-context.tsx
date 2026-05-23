"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import { firebaseClientReady } from "@/lib/firebase/client";
import {
  getAuthErrorMessage,
  mapFirebaseUserToNurse,
  resolveAuthSession,
  sendNursePasswordReset,
  signInNurse,
  signOutNurse,
  subscribeToNurseAuth
} from "@/features/auth/auth-service";
import {
  recordNurseHeartbeat,
  recordNurseLogin,
  recordNurseLogout
} from "@/features/operations/session-tracking";
import type {
  AuthSession,
  AuthState,
  SignInCredentials
} from "@/features/auth/types";
import type { MedNovaUserProfile } from "@/types/mednova";
import type { User } from "firebase/auth";

interface AuthContextValue extends AuthState {
  session: AuthSession | null;
  signIn: (credentials: SignInCredentials) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [nurse, setNurse] = useState<AuthState["nurse"]>(null);
  const [profile, setProfile] = useState<MedNovaUserProfile | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(firebaseClientReady);
  const [error, setError] = useState<string | null>(
    firebaseClientReady
      ? null
      : "Firebase environment variables are not configured."
  );
  const attendanceSessionRef = useRef<string | null>(null);

  useEffect(() => {
    if (!firebaseClientReady) {
      return;
    }

    return subscribeToNurseAuth(
      async (user) => {
        setFirebaseUser(user);

        if (!user) {
          setNurse(null);
          setProfile(null);
          setSession(null);
          setLoading(false);
          return;
        }

        try {
          const nextSession = await resolveAuthSession(user);
          setNurse(mapFirebaseUserToNurse(user));
          setProfile({
            uid: user.uid,
            email: nextSession.email ?? "",
            displayName: nextSession.displayName ?? undefined,
            role: nextSession.role,
            hospitalId: nextSession.hospitalId,
            ward: nextSession.ward
          });
          setSession(nextSession);
        } catch (authError) {
          setError(getAuthErrorMessage(authError));
        } finally {
          setLoading(false);
        }
      },
      (authError) => {
        setError(getAuthErrorMessage(authError));
        setLoading(false);
      }
    );
  }, []);

  useEffect(() => {
    if (!session || session.role !== "nurse") {
      return;
    }

    const heartbeat = window.setInterval(() => {
      void recordNurseHeartbeat({
        nurseId: session.uid,
        hospitalId: session.hospitalId
      });
    }, 60_000);

    return () => window.clearInterval(heartbeat);
  }, [session]);

  const signIn = useCallback(async (credentials: SignInCredentials) => {
    setError(null);
    setLoading(true);

    try {
      const nextSession = await signInNurse(credentials);
      setSession(nextSession);
      setNurse({
        uid: nextSession.uid,
        email: nextSession.email,
        displayName: nextSession.displayName
      });
      setProfile({
        uid: nextSession.uid,
        email: nextSession.email ?? "",
        displayName: nextSession.displayName ?? undefined,
        role: nextSession.role,
        hospitalId: nextSession.hospitalId,
        ward: nextSession.ward
      });

      if (nextSession.role === "nurse") {
        attendanceSessionRef.current = await recordNurseLogin({
          nurseId: nextSession.uid,
          email: nextSession.email ?? "",
          displayName: nextSession.displayName ?? undefined,
          hospitalId: nextSession.hospitalId,
          ward: nextSession.ward
        });
      }
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
      throw authError;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setError(null);

    if (session?.role === "nurse") {
      await recordNurseLogout({
        nurseId: session.uid,
        sessionId: attendanceSessionRef.current,
        hospitalId: session.hospitalId
      });
      attendanceSessionRef.current = null;
    }

    await signOutNurse();
    setFirebaseUser(null);
    setNurse(null);
    setProfile(null);
    setSession(null);
  }, [session]);

  const resetPassword = useCallback(async (email: string) => {
    setError(null);

    try {
      await sendNursePasswordReset(email);
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
      throw authError;
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      nurse,
      profile,
      session,
      firebaseUser,
      loading,
      ready: firebaseClientReady,
      error,
      signIn,
      signOut,
      resetPassword,
      clearError
    }),
    [
      clearError,
      error,
      firebaseUser,
      loading,
      nurse,
      profile,
      resetPassword,
      session,
      signIn,
      signOut
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
