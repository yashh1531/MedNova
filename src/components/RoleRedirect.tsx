"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth";
import { NurseLoginForm } from "@/features/auth/components/NurseLoginForm";

export function RoleRedirect() {
  const { session, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!session) {
      return;
    }

    router.replace(session.role === "admin" ? "/admin" : "/nurse");
  }, [router, session]);

  if (loading && !session) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-6 text-foreground">
        <p className="text-sm text-muted">Loading MedNova...</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-6 text-foreground">
        <div className="w-full max-w-lg text-center">
          <p className="mb-6 text-sm font-semibold uppercase tracking-[0.28em] text-primary">
            MedNova Healthcare IoT
          </p>
          <NurseLoginForm title="Smart IV Monitoring Platform" />
        </div>
      </main>
    );
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background px-6 text-foreground">
      <p className="text-sm text-muted">Redirecting to your workspace...</p>
    </main>
  );
}
