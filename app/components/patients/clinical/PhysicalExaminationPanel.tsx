"use client";

import { useState } from "react";
import { Stethoscope, Save } from "lucide-react";

export interface PhysicalExamData {
  general: string;
  heent: string;
  cardiovascular: string;
  respiratory: string;
  abdomen: string;
  musculoskeletal: string;
  neurological: string;
  skin: string;
  psychiatric: string;
  assessment: string;
}

interface Props {
  onSave?: (exam: PhysicalExamData) => void;
}

export default function PhysicalExaminationPanel({
  onSave,
}: Props) {

  const [exam, setExam] = useState<PhysicalExamData>({
    general: "",
    heent: "",
    cardiovascular: "",
    respiratory: "",
    abdomen: "",
    musculoskeletal: "",
    neurological: "",
    skin: "",
    psychiatric: "",
    assessment: "",
  });

  function updateField(
    field: keyof PhysicalExamData,
    value: string
  ) {
    setExam((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function saveExam() {
    onSave?.(exam);
  }

  const sections: {
    key: keyof PhysicalExamData;
    title: string;
    placeholder: string;
  }[] = [
    {
      key: "general",
      title: "General Examination",
      placeholder:
        "General appearance, distress, hydration, nutrition, consciousness...",
    },
    {
      key: "heent",
      title: "HEENT",
      placeholder:
        "Head, Eyes, Ears, Nose and Throat examination...",
    },
    {
      key: "cardiovascular",
      title: "Cardiovascular",
      placeholder:
        "Heart sounds, murmurs, pulses, edema...",
    },
    {
      key: "respiratory",
      title: "Respiratory",
      placeholder:
        "Chest expansion, breath sounds, wheezing, crackles...",
    },
    {
      key: "abdomen",
      title: "Abdominal Examination",
      placeholder:
        "Inspection, palpation, percussion, bowel sounds...",
    },
    {
      key: "musculoskeletal",
      title: "Musculoskeletal",
      placeholder:
        "Joint movement, deformities, tenderness...",
    },
    {
      key: "neurological",
      title: "Neurological",
      placeholder:
        "Cranial nerves, motor, sensory, reflexes...",
    },
    {
      key: "skin",
      title: "Skin",
      placeholder:
        "Rashes, ulcers, wounds, color, hydration...",
    },
    {
      key: "psychiatric",
      title: "Mental Status",
      placeholder:
        "Mood, affect, orientation, cognition...",
    },
    {
      key: "assessment",
      title: "Clinical Assessment",
      placeholder:
        "Overall examination summary...",
    },
  ];

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="mb-8 flex items-center justify-between">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-emerald-100 p-3">

            <Stethoscope
              className="text-emerald-600"
              size={22}
            />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Physical Examination
            </h2>

            <p className="text-sm text-slate-500">
              Structured clinical examination
            </p>

          </div>

        </div>

        <button
          onClick={saveExam}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
        >
          <Save size={18} />
          Save Examination
        </button>

      </div>

      <div className="space-y-8">

        {sections.map((section) => (

          <div key={section.key}>

            <label className="mb-2 block text-sm font-semibold text-slate-700">

              {section.title}

            </label>

            <textarea
              rows={4}
              value={exam[section.key]}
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
                focus:border-emerald-500
                focus:ring-2
                focus:ring-emerald-100
              "
            />

          </div>

        ))}

      </div>

    </div>
  );
}