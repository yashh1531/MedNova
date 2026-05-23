"use client";

import Link from "next/link";
import { AlertTriangle, CheckCircle2, Monitor, RadioTower } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import type { PatientMonitor } from "@/features/dashboard/types";
import { getAlertMessage } from "@/features/dashboard/utils/monitoring";

export function EmergencyAlertPanel({
  patients,
  onAcknowledge
}: {
  patients: PatientMonitor[];
  onAcknowledge?: (patient: PatientMonitor) => void;
}) {
  const urgentPatients = patients.filter(
    (patient) =>
      patient.alertSeverity === "emergency" || patient.condition === "emergency"
  );
  const warningPatients = patients.filter(
    (patient) =>
      patient.alertSeverity === "warning" && patient.condition !== "emergency"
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
        {urgentPatients.length === 0 && warningPatients.length === 0 ? (
          <div className="rounded-lg border border-indigo-100 bg-white/70 p-4 text-sm text-[#77839d]">
            No active emergency or warning alerts.
          </div>
        ) : null}

        {urgentPatients.map((patient) => (
          <AlertQueueCard
            key={patient.id}
            patient={patient}
            tone="emergency"
            onAcknowledge={onAcknowledge}
          />
        ))}

        {warningPatients.slice(0, 4).map((patient) => (
          <AlertQueueCard
            key={patient.id}
            patient={patient}
            tone="warning"
            onAcknowledge={onAcknowledge}
          />
        ))}
      </div>
    </section>
  );
}

function AlertQueueCard({
  patient,
  tone,
  onAcknowledge
}: {
  patient: PatientMonitor;
  tone: "emergency" | "warning";
  onAcknowledge?: (patient: PatientMonitor) => void;
}) {
  const isEmergency = tone === "emergency";
  const canAcknowledge =
    onAcknowledge && patient.alertTypes.length > 0 && patient.alertSeverity !== "none";

  return (
    <article
      className={`rounded-lg border p-4 transition ${
        isEmergency
          ? "border-rose-100 bg-rose-50/70 shadow-[0_0_40px_rgba(251,113,133,0.12)] hover:border-rose-200 hover:bg-white"
          : "border-amber-100 bg-amber-50/60 hover:border-amber-200 hover:bg-white"
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-[#2b2448]">{patient.name}</p>
          <p className="text-sm text-[#77839d]">
            {patient.patientId} / {patient.bedNumber}
          </p>
        </div>
        <StatusBadge tone={tone} pulse={isEmergency}>
          {isEmergency ? "Emergency" : "Warning"}
        </StatusBadge>
      </div>
      <div className="mb-3 flex items-center gap-2 text-sm text-[#77839d]">
        <RadioTower
          className={`h-4 w-4 ${isEmergency ? "text-rose-600" : "text-amber-600"}`}
          aria-hidden="true"
        />
        {getAlertMessage(patient)}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link
          href={`/bedside/${encodeURIComponent(patient.patientId)}`}
          className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-xs font-semibold text-[#2b2448]"
        >
          <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
          Bedside
        </Link>
        {canAcknowledge ? (
          <button
            type="button"
            onClick={() => onAcknowledge?.(patient)}
            className="inline-flex items-center gap-2 rounded-full bg-[#2b2448] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Acknowledge
          </button>
        ) : null}
      </div>
    </article>
  );
}
