import type { DashboardStat } from "@/features/dashboard/types";

const toneClasses: Record<DashboardStat["tone"], string> = {
  primary: "text-indigo-800 bg-indigo-50 border-indigo-100",
  success: "text-emerald-700 bg-emerald-50 border-emerald-100",
  warning: "text-amber-700 bg-amber-50 border-amber-100",
  danger: "text-rose-700 bg-rose-50 border-rose-100"
};

export function StatsCard({ stat }: { stat: DashboardStat }) {
  return (
    <article className="rounded-lg border border-indigo-100/80 bg-white/70 p-5 shadow-[0_22px_48px_rgba(58,53,92,0.08)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-white/90">
      <div
        className={`mb-5 inline-flex rounded-md border px-3 py-1 text-xs font-semibold ${toneClasses[stat.tone]}`}
      >
        {stat.label}
      </div>
      <p className="text-3xl font-semibold text-[#2b2448]">{stat.value}</p>
      <p className="mt-2 text-sm text-[#77839d]">{stat.detail}</p>
    </article>
  );
}
