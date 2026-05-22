"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import { firebaseClientReady } from "@/lib/firebase/client";
import {
  getAuthErrorMessage,
  mapFirebaseUserToNurse,
  sendNursePasswordReset,
  signInNurse,
  signOutNurse,
  subscribeToNurseAuth
} from "@/features/auth/auth-service";
import type {
  AuthState,
  NurseSession,
  SignInCredentials
} from "@/features/auth/types";
import type { User } from "firebase/auth";

interface AuthContextValue extends AuthState {
  signIn: (credentials: SignInCredentials) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [nurse, setNurse] = useState<NurseSession | null>(null);
  const [loading, setLoading] = useState(firebaseClientReady);
  const [error, setError] = useState<string | null>(
    firebaseClientReady
      ? null
      : "Firebase environment variables are not configured."
  );

  useEffect(() => {
    if (!firebaseClientReady) {
      return;
    }

    return subscribeToNurseAuth(
      (user) => {
        setFirebaseUser(user);
        setNurse(user ? mapFirebaseUserToNurse(user) : null);
        setLoading(false);
      },
      (authError) => {
        setError(getAuthErrorMessage(authError));
        setLoading(false);
      }
    );
  }, []);

  const signIn = useCallback(async (credentials: SignInCredentials) => {
    setError(null);
    setLoading(true);

    try {
      const session = await signInNurse(credentials);
      setNurse(session);
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
      throw authError;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setError(null);
    await signOutNurse();
    setFirebaseUser(null);
    setNurse(null);
  }, []);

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
      resetPassword,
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
