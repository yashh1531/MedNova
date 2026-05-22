import { AlertTriangle, RadioTower } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import type { PatientMonitor } from "@/features/dashboard/types";
import { getAlertMessage } from "@/features/dashboard/utils/monitoring";

export function EmergencyAlertPanel({
  patients
}: {
  patients: PatientMonitor[];
}) {
  const urgentPatients = patients.filter(
    (patient) => patient.alertSeverity === "emergency"
  );

  return (
    <section className="rounded-2xl border border-rose-100 bg-white/70 p-5 shadow-[0_28px_70px_rgba(190,18,60,0.10)] backdrop-blur-xl">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-rose-700">
            Emergency Alerts
          </p>
          <h2 className="mt-1 text-xl font-semibold text-[#2b2448]">
            Immediate response queue
          </h2>
        </div>
        <AlertTriangle className="h-6 w-6 animate-pulse text-rose-600" />
      </div>

      <div className="space-y-3">
        {urgentPatients.length === 0 ? (
          <div className="rounded-lg border border-indigo-100 bg-white/70 p-4 text-sm text-[#77839d]">
            No emergency alerts are active.
          </div>
        ) : null}

        {urgentPatients.map((patient) => (
          <article
            key={patient.id}
            className="rounded-lg border border-rose-100 bg-rose-50/70 p-4 transition hover:border-rose-200 hover:bg-white"
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-[#2b2448]">{patient.name}</p>
                <p className="text-sm text-[#77839d]">
                  {patient.patientId} / {patient.bedNumber}
                </p>
              </div>
              <StatusBadge tone="emergency" pulse>
                Emergency
              </StatusBadge>
            </div>
            <div className="flex items-center gap-2 text-sm text-[#77839d]">
              <RadioTower className="h-4 w-4 text-rose-600" aria-hidden="true" />
              {getAlertMessage(patient)}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
