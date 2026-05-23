"use client";

import Link from "next/link";
import {
  Activity,
  BellRing,
  HeartPulse,
  LayoutDashboard,
  Monitor,
  Settings,
  UsersRound,
  X
} from "lucide-react";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/nurse", active: true },
  { label: "Bedside", icon: Monitor, href: "/bedside/P101", active: false },
  { label: "Patients", icon: UsersRound, href: "#patients", active: false },
  { label: "Alerts", icon: BellRing, href: "#alerts", active: false },
  { label: "Vitals", icon: Activity, href: "#vitals", active: false },
  { label: "Settings", icon: Settings, href: "#settings", active: false }
];

export function Sidebar({
  mobileOpen = false,
  onClose
}: {
  mobileOpen?: boolean;
  onClose?: () => void;
}) {
  const content = (
    <>
      <div className="mb-9 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg border border-indigo-200 bg-[#2b2448] text-white shadow-[0_16px_32px_rgba(43,36,72,0.16)]">
            <HeartPulse className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-lg font-semibold text-[#2b2448]">MedNova</p>
            <p className="text-xs text-[#77839d]">Nurse Command Center</p>
          </div>
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-md border border-indigo-100 text-[#77839d] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={onClose}
              className={`flex w-full items-center gap-3 rounded-md px-3 py-3 text-sm font-medium transition ${
                item.active
                  ? "bg-[#2b2448] text-white shadow-[0_14px_28px_rgba(43,36,72,0.16)]"
                  : "text-[#77839d] hover:bg-white/75 hover:text-[#2b2448]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );

  return (
    <>
      <aside className="hidden min-h-screen w-72 border-r border-indigo-100/80 bg-white/55 px-5 py-6 shadow-[18px_0_45px_rgba(58,53,92,0.05)] backdrop-blur-xl lg:block">
        {content}
      </aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-[#2b2448]/30 backdrop-blur-sm"
            aria-label="Close navigation overlay"
            onClick={onClose}
          />
          <aside className="relative h-full w-72 border-r border-indigo-100 bg-white/95 px-5 py-6 shadow-[18px_0_45px_rgba(58,53,92,0.12)]">
            {content}
          </aside>
        </div>
      ) : null}
    </>
  );
}
