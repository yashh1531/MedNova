"use client";

import Link from "next/link";
import {
  Activity,
  CheckCircle2,
  Droplets,
  Gauge,
  Monitor,
  Radio,
  Timer,
  UserRound
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import type { PatientMonitor } from "@/features/dashboard/types";
import { getAlertMessage } from "@/features/dashboard/utils/monitoring";

function getConditionTone(condition: PatientMonitor["condition"]) {
  if (condition === "emergency") {
    return "emergency";
  }

  if (condition === "warning") {
    return "warning";
  }

  return "stable";
}

function getDeviceTone(deviceStatus: PatientMonitor["deviceStatus"]) {
  return deviceStatus === "online" ? "online" : "warning";
}

function formatLabel(value: string) {
  return value
    .split("_")
    .join(" ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function PatientCard({
  patient,
  showActions = false,
  onAcknowledge
}: {
  patient: PatientMonitor;
  showActions?: boolean;
  onAcknowledge?: (patient: PatientMonitor) => void;
}) {
  const isEmergency = patient.condition === "emergency";
  const canAcknowledge =
    showActions &&
    onAcknowledge &&
    patient.alertSeverity !== "none" &&
    patient.condition !== "stable";

  return (
    <article
      className={`group rounded-xl border bg-white/72 p-5 shadow-[0_22px_50px_rgba(58,53,92,0.08)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:bg-white/95 ${
        isEmergency
          ? "border-rose-200 shadow-[0_24px_58px_rgba(190,18,60,0.13)]"
          : "border-indigo-100 hover:border-indigo-200"
      }`}
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-indigo-100 bg-[#eef0fb] text-[#2b2448]">
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold text-[#2b2448]">
              {patient.name}
            </h3>
            <p className="text-sm text-[#77839d]">
              {patient.patientId} / {patient.bedNumber}
            </p>
          </div>
        </div>
        <StatusBadge tone={getConditionTone(patient.condition)} pulse={isEmergency}>
          {formatLabel(patient.condition)}
        </StatusBadge>
      </div>

      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-[#77839d]">
            <Droplets className="h-4 w-4 text-[#10b8c9]" aria-hidden="true" />
            Saline Level
          </span>
          <span className="font-semibold text-[#2b2448]">
            {patient.salineLevelPercent}%
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-indigo-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              patient.salineStatus === "empty"
                ? "bg-rose-500"
                : patient.salineStatus === "low"
                  ? "bg-amber-500"
                  : "bg-[#6f67aa]"
            }`}
            style={{ width: `${patient.salineLevelPercent}%` }}
          />
        </div>
      </div>

      {patient.alertSeverity !== "none" ? (
        <p className="mb-4 rounded-lg border border-indigo-100 bg-[#f7f8fd] px-3 py-2 text-sm text-[#77839d]">
          {getAlertMessage(patient)}
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-indigo-100 pt-4 text-sm">
        <div>
          <span className="mb-2 flex items-center gap-2 text-[#77839d]">
            <Activity className="h-4 w-4 text-[#10b8c9]" aria-hidden="true" />
            IV Flow
          </span>
          <p className="font-semibold text-[#2b2448]">
            {formatLabel(patient.flowStatus)}
          </p>
        </div>
        <div>
          <span className="mb-2 flex items-center gap-2 text-[#77839d]">
            <Gauge className="h-4 w-4 text-[#10b8c9]" aria-hidden="true" />
            Flow Rate
          </span>
          <p className="font-semibold text-[#2b2448]">
            {patient.flowRateMlPerMinute} ml/min
          </p>
        </div>
        <div>
          <span className="mb-2 flex items-center gap-2 text-[#77839d]">
            <Radio className="h-4 w-4 text-[#10b8c9]" aria-hidden="true" />
            Device
          </span>
          <StatusBadge tone={getDeviceTone(patient.deviceStatus)} pulse>
            {formatLabel(patient.deviceStatus)}
          </StatusBadge>
        </div>
        <div>
          <span className="mb-2 flex items-center gap-2 text-[#77839d]">
            <Timer className="h-4 w-4 text-[#10b8c9]" aria-hidden="true" />
            Updated
          </span>
          <p className="font-semibold text-[#2b2448]">{patient.lastUpdated}</p>
        </div>
      </div>

      {showActions ? (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-indigo-100 pt-4">
          <Link
            href={`/bedside/${encodeURIComponent(patient.patientId)}`}
            className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3 py-2 text-xs font-semibold text-[#2b2448] transition hover:border-primary/30"
          >
            <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
            Bedside View
          </Link>
          {canAcknowledge ? (
            <button
              type="button"
              onClick={() => onAcknowledge?.(patient)}
              className="inline-flex items-center gap-2 rounded-full bg-[#2b2448] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#3a315f]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Acknowledge Alert
            </button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
