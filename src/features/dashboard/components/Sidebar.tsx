"use client";

import {
  Activity,
  BellRing,
  HeartPulse,
  LayoutDashboard,
  Settings,
  UsersRound
} from "lucide-react";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Patients", icon: UsersRound, active: false },
  { label: "Alerts", icon: BellRing, active: false },
  { label: "Vitals", icon: Activity, active: false },
  { label: "Settings", icon: Settings, active: false }
];

export function Sidebar() {
  return (
    <aside className="hidden min-h-screen w-72 border-r border-indigo-100/80 bg-white/55 px-5 py-6 shadow-[18px_0_45px_rgba(58,53,92,0.05)] backdrop-blur-xl lg:block">
      <div className="mb-9 flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-lg border border-indigo-200 bg-[#2b2448] text-white shadow-[0_16px_32px_rgba(43,36,72,0.16)]">
          <HeartPulse className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <p className="text-lg font-semibold text-[#2b2448]">MedNova</p>
          <p className="text-xs text-[#77839d]">Nurse Command Center</p>
        </div>
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.label}
              type="button"
              className={`flex w-full items-center gap-3 rounded-md px-3 py-3 text-sm font-medium transition ${
                item.active
                  ? "bg-[#2b2448] text-white shadow-[0_14px_28px_rgba(43,36,72,0.16)]"
                  : "text-[#77839d] hover:bg-white/75 hover:text-[#2b2448]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
