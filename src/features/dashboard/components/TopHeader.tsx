"use client";

import { Bell, LogOut, Menu, Search, ShieldCheck } from "lucide-react";
import { useAuth } from "@/features/auth";

export function TopHeader({ onMenuClick }: { onMenuClick?: () => void }) {
  const { nurse, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-indigo-100/70 bg-[#eef2fa]/80 px-4 py-4 backdrop-blur-xl sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="grid h-10 w-10 place-items-center rounded-md border border-indigo-100 bg-white/70 text-muted lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <div>
            <p className="text-sm text-[#77839d]">Realtime IV Monitoring</p>
            <h1 className="text-xl font-semibold text-[#2b2448] sm:text-2xl">
              Nurse Dashboard
            </h1>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-end gap-3">
          <label className="hidden min-w-64 items-center gap-2 rounded-full border border-indigo-100 bg-white/70 px-4 py-2 text-sm text-[#77839d] shadow-[0_10px_24px_rgba(58,53,92,0.05)] md:flex">
            <Search className="h-4 w-4" aria-hidden="true" />
            <input
              className="w-full bg-transparent outline-none placeholder:text-muted"
              placeholder="Search patients or beds"
            />
          </label>

          <button
            type="button"
            className="relative grid h-10 w-10 place-items-center rounded-full border border-indigo-100 bg-white/75 text-[#77839d] transition hover:border-primary/30 hover:text-primary"
            aria-label="View alerts"
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            <span className="absolute right-2 top-2 h-2 w-2 animate-pulse rounded-full bg-danger" />
          </button>

          <div className="hidden items-center gap-3 rounded-full border border-indigo-100 bg-white/75 px-3 py-2 shadow-[0_10px_24px_rgba(58,53,92,0.05)] sm:flex">
            <ShieldCheck className="h-4 w-4 text-[#10b8c9]" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#77839d]">Signed in</p>
              <p className="max-w-40 truncate text-sm font-medium text-[#2b2448]">
                {nurse?.email ?? "Nurse"}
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
