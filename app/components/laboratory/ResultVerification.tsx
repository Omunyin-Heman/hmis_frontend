"use client";

import { useMemo, useState } from "react";

import {
  CheckCircle2,
  XCircle,
  ShieldCheck,
  FileSignature,
  AlertTriangle,
  User,
  Calendar,
  FlaskConical,
  ClipboardCheck,
} from "lucide-react";

interface ResultParameter {
  parameter: string;
  result: string;
  unit: string;
  reference: string;
  interpretation: "Normal" | "High" | "Low";
}

export default function ResultVerification() {
  const [status, setStatus] = useState<
    "Pending" | "Approved" | "Rejected"
  >("Pending");

  const [comment, setComment] = useState("");

  const [pathologist, setPathologist] =
    useState("Dr. Heman Omunyin");

  const patient = {
    name: "John Mwangi",
    mrn: "MRN-100245",
    test: "Full Blood Count",
    specimen: "Whole Blood",
    collected: "2026-07-10 09:25",
    reported: "2026-07-10 11:48",
  };

  const results: ResultParameter[] = [
    {
      parameter: "Hemoglobin",
      result: "11.2",
      unit: "g/dL",
      reference: "13 - 17",
      interpretation: "Low",
    },
    {
      parameter: "WBC",
      result: "7.8",
      unit: "10⁹/L",
      reference: "4 - 11",
      interpretation: "Normal",
    },
    {
      parameter: "Platelets",
      result: "185",
      unit: "10⁹/L",
      reference: "150 - 450",
      interpretation: "Normal",
    },
    {
      parameter: "Hematocrit",
      result: "34",
      unit: "%",
      reference: "40 - 52",
      interpretation: "Low",
    },
  ];

  const abnormal = useMemo(
    () =>
      results.filter(
        (r) => r.interpretation !== "Normal"
      ).length,
    [results]
  );

  function approve() {
    setStatus("Approved");
    alert("Results approved successfully.");
  }

  function reject() {
    setStatus("Rejected");
    alert("Results rejected for correction.");
  }

  return (
    <div className="space-y-8">

      {/* HEADER */}

      <div className="rounded-3xl bg-gradient-to-r from-green-700 to-emerald-600 p-8 text-white shadow-xl">

        <div className="flex items-center gap-4">

          <div className="rounded-2xl bg-white/20 p-4">

            <ShieldCheck size={34} />

          </div>

          <div>

            <h1 className="text-3xl font-bold">
              Laboratory Result Verification
            </h1>

            <p className="mt-2 text-green-100">
              Senior Technologist / Pathologist Review & Electronic Signature
            </p>

          </div>

        </div>

      </div>

      {/* PATIENT SUMMARY */}

      <div className="grid gap-6 md:grid-cols-3 xl:grid-cols-6">

        <InfoCard
          icon={<User size={20} />}
          title="Patient"
          value={patient.name}
        />

        <InfoCard
          icon={<ClipboardCheck size={20} />}
          title="MRN"
          value={patient.mrn}
        />

        <InfoCard
          icon={<FlaskConical size={20} />}
          title="Test"
          value={patient.test}
        />

        <InfoCard
          icon={<Calendar size={20} />}
          title="Collected"
          value={patient.collected}
        />

        <InfoCard
          icon={<Calendar size={20} />}
          title="Reported"
          value={patient.reported}
        />

        <InfoCard
          icon={<AlertTriangle size={20} />}
          title="Abnormal"
          value={String(abnormal)}
        />

      </div>

      {/* RESULT TABLE */}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b p-6">

          <h2 className="text-xl font-bold">
            Laboratory Results Review
          </h2>

        </div>

        <table className="min-w-full">

          <thead className="bg-slate-100">

            <tr>

              <th className="px-4 py-3 text-left">
                Parameter
              </th>

              <th className="px-4 py-3 text-left">
                Result
              </th>

              <th className="px-4 py-3 text-left">
                Unit
              </th>

              <th className="px-4 py-3 text-left">
                Reference
              </th>

              <th className="px-4 py-3 text-left">
                Interpretation
              </th>

            </tr>

          </thead>

          <tbody>

            {results.map((item) => (

              <tr
                key={item.parameter}
                className="border-b"
              >

                <td className="px-4 py-4 font-medium">
                  {item.parameter}
                </td>

                <td className="px-4 py-4">
                  {item.result}
                </td>

                <td className="px-4 py-4">
                  {item.unit}
                </td>

                <td className="px-4 py-4">
                  {item.reference}
                </td>

                <td className="px-4 py-4">
                  <InterpretationBadge
                    interpretation={item.interpretation}
                  />
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      {/* VERIFICATION */}

      <div className="grid gap-6 lg:grid-cols-2">

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

          <h2 className="mb-6 text-xl font-bold">
            Verification Details
          </h2>

          <div className="space-y-5">

            <div>

              <label className="mb-2 block font-medium">
                Verifying Officer
              </label>

              <input
                value={pathologist}
                onChange={(e) =>
                  setPathologist(e.target.value)
                }
                className="w-full rounded-xl border p-3"
              />

            </div>

            <div>

              <label className="mb-2 block font-medium">
                Verification Comment
              </label>

              <textarea
                rows={5}
                value={comment}
                onChange={(e) =>
                  setComment(e.target.value)
                }
                className="w-full rounded-xl border p-3"
                placeholder="Enter interpretation or remarks..."
              />

            </div>

          </div>

        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

          <h2 className="mb-6 text-xl font-bold">
            Electronic Signature
          </h2>

          <div className="flex h-44 items-center justify-center rounded-2xl border-2 border-dashed border-slate-300">

            <div className="text-center">

              <FileSignature
                size={48}
                className="mx-auto text-slate-400"
              />

              <p className="mt-3 text-slate-500">
                Digital signature will be applied upon approval.
              </p>

            </div>

          </div>

          <div className="mt-6">

            <StatusBadge status={status} />

          </div>

        </div>

      </div>

      {/* ACTIONS */}

      <div className="flex flex-wrap gap-4">

        <button
          onClick={approve}
          className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-white hover:bg-green-700"
        >

          <CheckCircle2 size={18} />

          Approve & Release

        </button>

        <button
          onClick={reject}
          className="flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-white hover:bg-red-700"
        >

          <XCircle size={18} />

          Reject Results

        </button>

      </div>

    </div>
  );
}

function InterpretationBadge({
  interpretation,
}: {
  interpretation: "Normal" | "High" | "Low";
}) {
  const colors = {
    Normal: "bg-green-100 text-green-700",
    High: "bg-red-100 text-red-700",
    Low: "bg-yellow-100 text-yellow-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${colors[interpretation]}`}
    >
      {interpretation}
    </span>
  );
}

function StatusBadge({
  status,
}: {
  status: "Pending" | "Approved" | "Rejected";
}) {
  const colors = {
    Pending: "bg-yellow-100 text-yellow-700",
    Approved: "bg-green-100 text-green-700",
    Rejected: "bg-red-100 text-red-700",
  };

  return (
    <div
      className={`inline-flex rounded-full px-4 py-2 font-semibold ${colors[status]}`}
    >
      Status: {status}
    </div>
  );
}

function InfoCard({
  icon,
  title,
  value,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">

      <div className="mb-3 text-green-600">
        {icon}
      </div>

      <p className="text-sm text-slate-500">
        {title}
      </p>

      <h3 className="mt-2 font-bold break-words">
        {value}
      </h3>

    </div>
  );
}