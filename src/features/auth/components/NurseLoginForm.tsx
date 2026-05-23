"use client";

import { FormEvent, useState } from "react";
import { LockKeyhole, Mail, ShieldCheck, Stethoscope } from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";
import type { UserRole } from "@/types/mednova";

export function NurseLoginForm({
  expectedRole,
  title,
  subtitle
}: {
  expectedRole?: UserRole;
  title?: string;
  subtitle?: string;
}) {
  const { signIn, resetPassword, loading, error, ready, clearError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [portal, setPortal] = useState<UserRole>(expectedRole ?? "nurse");
  const activeRole = expectedRole ?? portal;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await signIn({ email, password, expectedRole: activeRole });
    } catch {
      // Error state is normalized by the auth provider.
    }
  }

  async function handlePasswordReset() {
    clearError();
    setNotice(null);

    try {
      await resetPassword(email);
      setNotice("Password reset email sent.");
    } catch {
      // Error state is normalized by the auth provider.
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md rounded-2xl border border-indigo-100 bg-white/75 p-6 shadow-[0_28px_70px_rgba(58,53,92,0.12)] backdrop-blur-xl"
    >
      <div className="mb-6">
        {!expectedRole ? (
          <div className="mb-4 grid grid-cols-2 gap-2 rounded-full border border-indigo-100 bg-white/60 p-1">
            <button
              type="button"
              onClick={() => setPortal("nurse")}
              className={`rounded-full px-3 py-2 text-sm font-semibold transition ${
                portal === "nurse"
                  ? "bg-[#2b2448] text-white"
                  : "text-muted hover:text-foreground"
              }`}
            >
              Nurse
            </button>
            <button
              type="button"
              onClick={() => setPortal("admin")}
              className={`rounded-full px-3 py-2 text-sm font-semibold transition ${
                portal === "admin"
                  ? "bg-[#2b2448] text-white"
                  : "text-muted hover:text-foreground"
              }`}
            >
              Admin
            </button>
          </div>
        ) : null}
        <p className="text-sm font-medium uppercase tracking-wide text-primary">
          {activeRole === "admin" ? "Hospital Admin" : "Nurse Access"}
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-foreground">
          {title ?? (activeRole === "admin" ? "Admin Command Center" : "Sign in to MedNova")}
        </h1>
        {subtitle ? (
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
        ) : null}
      </div>

      <label className="mb-4 block">
        <span className="mb-2 block text-sm font-medium text-foreground">Email</span>
        <span className="flex items-center gap-3 rounded-md border border-indigo-100 bg-white/70 px-3 py-2">
          <Mail className="h-4 w-4 text-muted" aria-hidden="true" />
          <input
            type="email"
            value={email}
            onChange={(event) => {
              clearError();
              setNotice(null);
              setEmail(event.target.value);
            }}
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
            placeholder={
              activeRole === "admin" ? "admin@hospital.org" : "nurse@hospital.org"
            }
            autoComplete="email"
            required
          />
        </span>
      </label>

      <label className="mb-5 block">
        <span className="mb-2 block text-sm font-medium text-foreground">
          Password
        </span>
        <span className="flex items-center gap-3 rounded-md border border-indigo-100 bg-white/70 px-3 py-2">
          <LockKeyhole className="h-4 w-4 text-muted" aria-hidden="true" />
          <input
            type="password"
            value={password}
            onChange={(event) => {
              clearError();
              setNotice(null);
              setPassword(event.target.value);
            }}
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
            placeholder="Enter password"
            autoComplete="current-password"
            required
          />
        </span>
      </label>

      {error ? (
        <p className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      {notice ? (
        <p className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {notice}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading || !ready}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2b2448] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_16px_30px_rgba(43,36,72,0.18)] transition hover:bg-[#3a315f] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {activeRole === "admin" ? (
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Stethoscope className="h-4 w-4" aria-hidden="true" />
        )}
        {loading
          ? "Signing in..."
          : activeRole === "admin"
            ? "Sign in as Admin"
            : "Sign in as Nurse"}
      </button>

      <button
        type="button"
        onClick={() => void handlePasswordReset()}
        disabled={!email || !ready}
        className="mt-3 w-full rounded-md px-4 py-2 text-sm font-medium text-muted transition hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        Reset password
      </button>
    </form>
  );
}
