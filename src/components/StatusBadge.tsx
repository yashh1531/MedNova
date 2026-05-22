import type { ReactNode } from "react";

type BadgeTone = "stable" | "warning" | "emergency" | "neutral" | "online";

const toneClasses: Record<BadgeTone, string> = {
  stable: "border-emerald-200 bg-emerald-50 text-emerald-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
  emergency: "border-rose-200 bg-rose-50 text-rose-700 shadow-[0_10px_24px_rgba(190,18,60,0.10)]",
  neutral: "border-slate-200 bg-slate-50 text-slate-500",
  online: "border-indigo-200 bg-indigo-50 text-indigo-700"
};

export function StatusBadge({
  tone,
  children,
  pulse = false
}: {
  tone: BadgeTone;
  children: ReactNode;
  pulse?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold tracking-[0.01em] ${toneClasses[tone]}`}
    >
      <span
        className={`h-2 w-2 rounded-full bg-current ${
          pulse ? "animate-pulse" : ""
        }`}
      />
      {children}
    </span>
  );
}
