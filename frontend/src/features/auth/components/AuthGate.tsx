"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/features/auth/auth-context";
import { NurseLoginForm } from "@/features/auth/components/NurseLoginForm";

export function AuthGate({ children }: { children: ReactNode }) {
  const { nurse, loading } = useAuth();

  if (loading && !nurse) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-6 text-foreground">
        <p className="text-sm text-muted">Checking nurse session...</p>
      </main>
    );
  }

  if (!nurse) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-6 text-foreground">
        <NurseLoginForm />
      </main>
    );
  }

  return children;
}
