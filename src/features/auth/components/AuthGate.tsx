"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/features/auth/auth-context";
import { NurseLoginForm } from "@/features/auth/components/NurseLoginForm";
import type { UserRole } from "@/types/mednova";

export function AuthGate({
  children,
  allowedRoles,
  loginTitle,
  loginSubtitle
}: {
  children: ReactNode;
  allowedRoles?: UserRole[];
  loginTitle?: string;
  loginSubtitle?: string;
}) {
  const { session, loading } = useAuth();
  const roleAllowed =
    !allowedRoles ||
    allowedRoles.length === 0 ||
    (session && allowedRoles.includes(session.role));

  if (loading && !session) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-6 text-foreground">
        <p className="text-sm text-muted">Checking session...</p>
      </main>
    );
  }

  if (!session || !roleAllowed) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-6 text-foreground">
        <NurseLoginForm
          expectedRole={allowedRoles?.length === 1 ? allowedRoles[0] : undefined}
          title={loginTitle}
          subtitle={loginSubtitle}
        />
      </main>
    );
  }

  return children;
}
