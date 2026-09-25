"use client";

import { useState } from "react";

import {
  Stethoscope,
  Search,
  Brain,
  Save,
  Plus,
  Trash2,
} from "lucide-react";

interface Diagnosis {
  diagnosis: string;
  icd10: string;
}

interface Props {
  onSave?: (data: {
    primary: Diagnosis;
    secondary: Diagnosis[];
    differential: string;
    aiSuggestion: string;
    notes: string;
  }) => void;
}

export default function DiagnosisPanel({
  onSave,
}: Props) {

  const [primary, setPrimary] = useState<Diagnosis>({
    diagnosis: "",
    icd10: "",
  });

  const [secondary, setSecondary] = useState<Diagnosis[]>([]);

  const [differential, setDifferential] = useState("");

  const [notes, setNotes] = useState("");

  const [aiSuggestion] = useState(
    "AI suggestions will appear here after clinical analysis."
  );

  function addSecondary() {
    setSecondary([
      ...secondary,
      {
        diagnosis: "",
        icd10: "",
      },
    ]);
  }

  function updateSecondary(
    index: number,
    field: keyof Diagnosis,
    value: string
  ) {
    const updated = [...secondary];
    updated[index][field] = value;
    setSecondary(updated);
  }

  function removeSecondary(index: number) {
    setSecondary(
      secondary.filter((_, i) => i !== index)
    );
  }

  function saveDiagnosis() {
    onSave?.({
      primary,
      secondary,
      differential,
      aiSuggestion,
      notes,
    });
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      {/* Header */}

      <div className="mb-8 flex items-center justify-between">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-blue-100 p-3">

            <Stethoscope
              className="text-blue-600"
              size={22}
            />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Diagnosis
            </h2>

            <p className="text-sm text-slate-500">
              Clinical diagnosis and ICD-10 coding
            </p>

          </div>

        </div>

        <button
          onClick={saveDiagnosis}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          <Save size={18} />
          Save Diagnosis
        </button>

      </div>

      {/* Primary Diagnosis */}

      <div className="rounded-2xl border border-slate-200 p-5">

        <h3 className="mb-4 text-lg font-semibold">
          Primary Diagnosis
        </h3>

        <div className="grid gap-5 md:grid-cols-2">

          <div>

            <label className="mb-2 block text-sm font-medium">
              Diagnosis
            </label>

            <input
              value={primary.diagnosis}
              onChange={(e) =>
                setPrimary({
                  ...primary,
                  diagnosis: e.target.value,
                })
              }
              placeholder="Primary diagnosis"
              className="w-full rounded-xl border p-3"
            />

          </div>

          <div>

            <label className="mb-2 block text-sm font-medium">
              ICD-10 Code
            </label>

            <div className="relative">

              <Search
                size={18}
                className="absolute left-3 top-4 text-slate-400"
              />

              <input
                value={primary.icd10}
                onChange={(e) =>
                  setPrimary({
                    ...primary,
                    icd10: e.target.value,
                  })
                }
                placeholder="Search ICD-10..."
                className="w-full rounded-xl border py-3 pl-10 pr-3"
              />

            </div>

          </div>

        </div>

      </div>

      {/* Secondary Diagnoses */}

      <div className="mt-8 rounded-2xl border border-slate-200 p-5">

        <div className="mb-4 flex items-center justify-between">

          <h3 className="text-lg font-semibold">
            Secondary Diagnoses
          </h3>

          <button
            onClick={addSecondary}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-white"
          >
            <Plus size={16} />
            Add
          </button>

        </div>

        {secondary.length === 0 && (
          <p className="text-sm text-slate-500">
            No secondary diagnoses.
          </p>
        )}

        {secondary.map((item, index) => (

          <div
            key={index}
            className="mb-4 grid gap-4 md:grid-cols-[1fr_220px_50px]"
          >

            <input
              value={item.diagnosis}
              onChange={(e) =>
                updateSecondary(
                  index,
                  "diagnosis",
                  e.target.value
                )
              }
              placeholder="Diagnosis"
              className="rounded-xl border p-3"
            />

            <input
              value={item.icd10}
              onChange={(e) =>
                updateSecondary(
                  index,
                  "icd10",
                  e.target.value
                )
              }
              placeholder="ICD-10"
              className="rounded-xl border p-3"
            />

            <button
              onClick={() =>
                removeSecondary(index)
              }
              className="rounded-xl bg-red-600 text-white"
            >
              <Trash2
                size={18}
                className="mx-auto"
              />
            </button>

          </div>

        ))}

      </div>

      {/* Differential */}

      <div className="mt-8">

        <label className="mb-2 block font-semibold">
          Differential Diagnosis
        </label>

        <textarea
          rows={4}
          value={differential}
          onChange={(e) =>
            setDifferential(e.target.value)
          }
          placeholder="Possible differential diagnoses..."
          className="w-full rounded-2xl border p-4"
        />

      </div>

      {/* AI */}

      <div className="mt-8 rounded-2xl border border-cyan-200 bg-cyan-50 p-5">

        <div className="mb-3 flex items-center gap-2">

          <Brain
            className="text-cyan-700"
            size={20}
          />

          <h3 className="font-semibold text-cyan-700">
            AI Clinical Suggestions
          </h3>

        </div>

        <p className="text-slate-700">
          {aiSuggestion}
        </p>

      </div>

      {/* Notes */}

      <div className="mt-8">

        <label className="mb-2 block font-semibold">
          Clinical Notes
        </label>

        <textarea
          rows={5}
          value={notes}
          onChange={(e) =>
            setNotes(e.target.value)
          }
          placeholder="Clinical reasoning..."
          className="w-full rounded-2xl border p-4"
        />

      </div>

    </div>
  );
}