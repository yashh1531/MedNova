"use client";

import { LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "@/features/auth";

export function AdminTopHeader() {
  const { session, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-indigo-100/70 bg-[#eef2fa]/80 px-4 py-4 backdrop-blur-xl sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[#77839d]">Hospital Operations</p>
          <h1 className="text-xl font-semibold text-[#2b2448] sm:text-2xl">
            Admin Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 rounded-full border border-indigo-100 bg-white/75 px-3 py-2 shadow-[0_10px_24px_rgba(58,53,92,0.05)] sm:flex">
            <ShieldCheck className="h-4 w-4 text-[#10b8c9]" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#77839d]">Signed in</p>
              <p className="max-w-48 truncate text-sm font-medium text-[#2b2448]">
                {session?.email ?? "Hospital Admin"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="grid h-10 w-10 place-items-center rounded-full border border-indigo-100 bg-white/75 text-[#77839d] transition hover:border-danger/30 hover:text-danger"
            aria-label="Sign out"
          >
            <LogOut className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
