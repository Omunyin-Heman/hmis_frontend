"use client";

import { useState } from "react";

import {
  FileText,
  Save,
  ClipboardCheck,
} from "lucide-react";

export interface ClinicalNotes {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

interface Props {
  onSave?: (notes: ClinicalNotes) => void;
}

export default function ClinicalNotesPanel({
  onSave,
}: Props) {

  const [notes, setNotes] = useState<ClinicalNotes>({
    subjective: "",
    objective: "",
    assessment: "",
    plan: "",
  });

  function updateField(
    field: keyof ClinicalNotes,
    value: string
  ) {
    setNotes((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function saveNotes() {
    onSave?.(notes);
  }

  const sections = [
    {
      key: "subjective",
      title: "Subjective (S)",
      description:
        "Patient symptoms, complaints and history.",
      placeholder:
        "Patient reports fever for three days associated with chills and headache...",
    },
    {
      key: "objective",
      title: "Objective (O)",
      description:
        "Clinical findings, examination and investigations.",
      placeholder:
        "Temperature 38.6°C, BP 120/70 mmHg, Chest clear...",
    },
    {
      key: "assessment",
      title: "Assessment (A)",
      description:
        "Clinical impression and diagnosis.",
      placeholder:
        "Likely community acquired pneumonia...",
    },
    {
      key: "plan",
      title: "Plan (P)",
      description:
        "Treatment, investigations and follow-up.",
      placeholder:
        "CBC, Chest X-Ray, IV Ceftriaxone, Review after 24 hours...",
    },
  ] as const;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}

      <div className="flex items-center justify-between border-b border-slate-200 p-6">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-blue-100 p-3">

            <ClipboardCheck
              className="text-blue-600"
              size={22}
            />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Clinical Notes (SOAP)
            </h2>

            <p className="text-sm text-slate-500">
              Structured clinical documentation
            </p>

          </div>

        </div>

        <button
          onClick={saveNotes}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
        >

          <Save size={18} />

          Save Notes

        </button>

      </div>

      {/* SOAP Sections */}

      <div className="space-y-8 p-6">

        {sections.map((section) => (

          <div key={section.key}>

            <div className="mb-3 flex items-center gap-2">

              <FileText
                size={18}
                className="text-slate-600"
              />

              <h3 className="text-lg font-semibold">
                {section.title}
              </h3>

            </div>

            <p className="mb-3 text-sm text-slate-500">
              {section.description}
            </p>

            <textarea
              rows={6}
              value={notes[section.key]}
              onChange={(e) =>
                updateField(section.key, e.target.value)
              }
              placeholder={section.placeholder}
              className="
                w-full
                rounded-2xl
                border
                border-slate-300
                p-4
                resize-none
                outline-none
                transition
                focus:border-blue-500
                focus:ring-2
                focus:ring-blue-100
              "
            />

          </div>

        ))}

      </div>

      {/* Footer */}

      <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">

        <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-slate-500">

          <span>
            SOAP documentation follows international clinical documentation standards.
          </span>

          <span>
            Enterprise HMIS Clinical Workspace
          </span>

        </div>

      </div>

    </div>
  );
}