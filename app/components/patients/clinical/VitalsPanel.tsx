"use client";

import { Activity } from "lucide-react";

interface Props {
  vitals?: {
    temperature?: number;
    pulse?: number;
    respiratory_rate?: number;
    spo2?: number;
    systolic_bp?: number;
    diastolic_bp?: number;
    weight?: number;
    height?: number;
    bmi?: number;
  };
}

export default function VitalsPanel({
  vitals,
}: Props) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="mb-6 flex items-center gap-3">

        <div className="rounded-xl bg-red-100 p-3">

          <Activity
            className="text-red-600"
            size={22}
          />

        </div>

        <div>

          <h2 className="text-xl font-bold">
            Vital Signs
          </h2>

          <p className="text-sm text-slate-500">
            Latest recorded patient vitals
          </p>

        </div>

      </div>

      <div className="grid gap-4 md:grid-cols-3">

        <VitalCard
          title="Temperature"
          value={`${vitals?.temperature ?? "--"} °C`}
        />

        <VitalCard
          title="Pulse"
          value={`${vitals?.pulse ?? "--"} bpm`}
        />

        <VitalCard
          title="Respiratory Rate"
          value={`${vitals?.respiratory_rate ?? "--"} rpm`}
        />

        <VitalCard
          title="Blood Pressure"
          value={`${vitals?.systolic_bp ?? "--"}/${vitals?.diastolic_bp ?? "--"} mmHg`}
        />

        <VitalCard
          title="SpO₂"
          value={`${vitals?.spo2 ?? "--"} %`}
        />

        <VitalCard
          title="Weight"
          value={`${vitals?.weight ?? "--"} kg`}
        />

        <VitalCard
          title="Height"
          value={`${vitals?.height ?? "--"} cm`}
        />

        <VitalCard
          title="BMI"
          value={`${vitals?.bmi ?? "--"}`}
        />

      </div>

    </div>
  );
}

interface CardProps {
  title: string;
  value: string;
}

function VitalCard({
  title,
  value,
}: CardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">

      <p className="text-sm text-slate-500">
        {title}
      </p>

      <h3 className="mt-2 text-2xl font-bold text-slate-800">
        {value}
      </h3>

    </div>
  );
}