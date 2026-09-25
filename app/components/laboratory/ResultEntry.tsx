"use client";

import { useMemo, useState } from "react";

import {
  Save,
  CheckCircle2,
  AlertTriangle,
  Calculator,
  FlaskConical,
  User,
  FileCheck,
} from "lucide-react";

interface LabResult {
  parameter: string;
  result: string;
  unit: string;
  referenceLow: number;
  referenceHigh: number;
}

export default function ResultEntry() {

  const [patient] = useState({
    name: "John Mwangi",
    mrn: "MRN-100245",
    test: "Full Blood Count (FBC)",
    specimen: "Whole Blood",
  });

  const [results, setResults] = useState<LabResult[]>([
    {
      parameter: "Hemoglobin",
      result: "",
      unit: "g/dL",
      referenceLow: 13,
      referenceHigh: 17,
    },
    {
      parameter: "White Blood Cells",
      result: "",
      unit: "10⁹/L",
      referenceLow: 4,
      referenceHigh: 11,
    },
    {
      parameter: "Platelets",
      result: "",
      unit: "10⁹/L",
      referenceLow: 150,
      referenceHigh: 450,
    },
    {
      parameter: "Hematocrit",
      result: "",
      unit: "%",
      referenceLow: 40,
      referenceHigh: 52,
    },
  ]);

  function updateResult(index: number, value: string) {
    setResults((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              result: value,
            }
          : item
      )
    );
  }

  function interpretation(item: LabResult) {

    const value = Number(item.result);

    if (Number.isNaN(value)) return "Pending";

    if (value < item.referenceLow) return "Low";

    if (value > item.referenceHigh) return "High";

    return "Normal";

  }

  const abnormalCount = useMemo(() => {

    return results.filter((r) => {

      const state = interpretation(r);

      return state === "High" || state === "Low";

    }).length;

  }, [results]);

  function saveResults() {

    console.log(results);

    alert("Results saved successfully.");

  }

  function validateResults() {

    alert("Results validated successfully.");

  }

  return (

    <div className="space-y-8">

      {/* HEADER */}

      <div className="rounded-3xl bg-gradient-to-r from-emerald-700 to-teal-600 p-8 text-white shadow-xl">

        <div className="flex items-center gap-4">

          <div className="rounded-2xl bg-white/20 p-4">

            <FlaskConical size={34} />

          </div>

          <div>

            <h1 className="text-3xl font-bold">

              Laboratory Result Entry

            </h1>

            <p className="mt-2 text-emerald-100">

              Enter • Validate • Review Laboratory Results

            </p>

          </div>

        </div>

      </div>

      {/* PATIENT */}

      <div className="grid gap-6 lg:grid-cols-4">

        <InfoCard
          icon={<User size={22} />}
          title="Patient"
          value={patient.name}
        />

        <InfoCard
          icon={<FileCheck size={22} />}
          title="MRN"
          value={patient.mrn}
        />

        <InfoCard
          icon={<FlaskConical size={22} />}
          title="Test"
          value={patient.test}
        />

        <InfoCard
          icon={<Calculator size={22} />}
          title="Specimen"
          value={patient.specimen}
        />

      </div>

      {/* RESULT TABLE */}

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">

        <div className="border-b p-6">

          <h2 className="text-xl font-bold">

            Test Parameters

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

                Reference Range

              </th>

              <th className="px-4 py-3 text-left">

                Interpretation

              </th>

            </tr>

          </thead>

          <tbody>

            {results.map((item, index) => (

              <tr
                key={item.parameter}
                className="border-b"
              >

                <td className="px-4 py-4 font-medium">

                  {item.parameter}

                </td>

                <td className="px-4 py-4">

                  <input
                    type="number"
                    value={item.result}
                    onChange={(e) =>
                      updateResult(index, e.target.value)
                    }
                    className="w-28 rounded-lg border p-2"
                  />

                </td>

                <td className="px-4 py-4">

                  {item.unit}

                </td>

                <td className="px-4 py-4">

                  {item.referenceLow} - {item.referenceHigh}

                </td>

                <td className="px-4 py-4">

                  <InterpretationBadge
                    value={interpretation(item)}
                  />

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      {/* SUMMARY */}

      <div className="grid gap-6 lg:grid-cols-3">

        <SummaryCard
          title="Parameters"
          value={String(results.length)}
          color="bg-blue-600"
        />

        <SummaryCard
          title="Abnormal Results"
          value={String(abnormalCount)}
          color="bg-red-600"
        />

        <SummaryCard
          title="Normal Results"
          value={String(results.length - abnormalCount)}
          color="bg-green-600"
        />

      </div>

      {/* ACTIONS */}

      <div className="flex flex-wrap gap-4">

        <button
          onClick={saveResults}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
        >

          <Save size={18} />

          Save Results

        </button>

        <button
          onClick={validateResults}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-white hover:bg-emerald-700"
        >

          <CheckCircle2 size={18} />

          Validate Results

        </button>

      </div>

    </div>

  );

}

function InterpretationBadge({
  value,
}: {
  value: string;
}) {

  const colors: Record<string, string> = {
    Normal: "bg-green-100 text-green-700",
    High: "bg-red-100 text-red-700",
    Low: "bg-yellow-100 text-yellow-700",
    Pending: "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${colors[value]}`}
    >
      {value}
    </span>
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

      <div className="mb-3 text-blue-600">

        {icon}

      </div>

      <p className="text-sm text-slate-500">

        {title}

      </p>

      <h3 className="mt-2 font-bold">

        {value}

      </h3>

    </div>
  );
}

function SummaryCard({
  title,
  value,
  color,
}: {
  title: string;
  value: string;
  color: string;
}) {
  return (
    <div className={`${color} rounded-3xl p-6 text-white shadow-lg`}>

      <p>{title}</p>

      <h2 className="mt-3 text-4xl font-bold">

        {value}

      </h2>

    </div>
  );
}