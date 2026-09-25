"use client";

import {
  FlaskConical,
  Scan,
  Pill,
  Bed,
  ArrowRightCircle,
  CheckCircle2,
} from "lucide-react";

interface Props {
  appointmentId: number;
  onLab: () => void;
  onRadiology: () => void;
  onPharmacy: () => void;
  onAdmission: () => void;
  onReferral: () => void;
  onComplete: () => void;
}

export default function ConsultationActions({
  onLab,
  onRadiology,
  onPharmacy,
  onAdmission,
  onReferral,
  onComplete,
}: Props) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 p-6">
        <h2 className="text-xl font-bold">
          Consultation Outcome
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Choose the next destination for the patient.
        </p>
      </div>

      <div className="grid gap-4 p-6 md:grid-cols-2 lg:grid-cols-3">

        <button
          onClick={onLab}
          className="flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-5 text-blue-700 transition hover:bg-blue-100"
        >
          <FlaskConical size={24} />
          <div className="text-left">
            <p className="font-semibold">
              Send to Laboratory
            </p>

            <p className="text-sm">
              Order lab investigations
            </p>
          </div>
        </button>

        <button
          onClick={onRadiology}
          className="flex items-center gap-3 rounded-2xl border border-purple-200 bg-purple-50 p-5 text-purple-700 transition hover:bg-purple-100"
        >
          <Scan size={24} />
          <div className="text-left">
            <p className="font-semibold">
              Send to Radiology
            </p>

            <p className="text-sm">
              Imaging investigations
            </p>
          </div>
        </button>

        <button
          onClick={onPharmacy}
          className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-700 transition hover:bg-emerald-100"
        >
          <Pill size={24} />
          <div className="text-left">
            <p className="font-semibold">
              Send to Pharmacy
            </p>

            <p className="text-sm">
              Dispense medication
            </p>
          </div>
        </button>

        <button
          onClick={onAdmission}
          className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-700 transition hover:bg-amber-100"
        >
          <Bed size={24} />
          <div className="text-left">
            <p className="font-semibold">
              Admit Patient
            </p>

            <p className="text-sm">
              Transfer to inpatient ward
            </p>
          </div>
        </button>

        <button
          onClick={onReferral}
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-slate-700 transition hover:bg-slate-100"
        >
          <ArrowRightCircle size={24} />
          <div className="text-left">
            <p className="font-semibold">
              Refer Patient
            </p>

            <p className="text-sm">
              External or specialist referral
            </p>
          </div>
        </button>

        <button
          onClick={onComplete}
          className="flex items-center gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 p-5 text-indigo-700 transition hover:bg-indigo-100"
        >
          <CheckCircle2 size={24} />
          <div className="text-left">
            <p className="font-semibold">
              Complete Visit
            </p>

            <p className="text-sm">
              Finish consultation and discharge
            </p>
          </div>
        </button>

      </div>
    </div>
  );
}