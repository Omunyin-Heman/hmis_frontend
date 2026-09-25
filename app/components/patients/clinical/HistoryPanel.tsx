"use client";

import { useState } from "react";
import { ClipboardList, Save } from "lucide-react";

interface Props {
  onSave?: (history: HistoryData) => void;
}

export interface HistoryData {
  history_of_presenting_illness: string;
  past_medical_history: string;
  surgical_history: string;
  medication_history: string;
  allergy_history: string;
  family_history: string;
  social_history: string;
  review_of_systems: string;
}

export default function HistoryPanel({
  onSave,
}: Props) {

  const [history, setHistory] = useState<HistoryData>({
    history_of_presenting_illness: "",
    past_medical_history: "",
    surgical_history: "",
    medication_history: "",
    allergy_history: "",
    family_history: "",
    social_history: "",
    review_of_systems: "",
  });

  function updateField(
    field: keyof HistoryData,
    value: string
  ) {
    setHistory((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function handleSave() {
    if (onSave) {
      onSave(history);
    }
  }

  const sections: {
    key: keyof HistoryData;
    title: string;
    placeholder: string;
  }[] = [
    {
      key: "history_of_presenting_illness",
      title: "History of Presenting Illness",
      placeholder: "Describe onset, duration, severity, progression and associated symptoms...",
    },
    {
      key: "past_medical_history",
      title: "Past Medical History",
      placeholder: "Diabetes, Hypertension, TB, HIV, Asthma...",
    },
    {
      key: "surgical_history",
      title: "Past Surgical History",
      placeholder: "Previous surgeries and dates...",
    },
    {
      key: "medication_history",
      title: "Medication History",
      placeholder: "Current medications, previous medications...",
    },
    {
      key: "allergy_history",
      title: "Allergy History",
      placeholder: "Drug, food or environmental allergies...",
    },
    {
      key: "family_history",
      title: "Family History",
      placeholder: "Relevant hereditary illnesses...",
    },
    {
      key: "social_history",
      title: "Social History",
      placeholder: "Smoking, alcohol, occupation, lifestyle...",
    },
    {
      key: "review_of_systems",
      title: "Review of Systems (ROS)",
      placeholder: "General, cardiovascular, respiratory, gastrointestinal, neurological...",
    },
  ];

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="mb-8 flex items-center justify-between">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-purple-100 p-3">

            <ClipboardList
              className="text-purple-600"
              size={22}
            />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Clinical History
            </h2>

            <p className="text-sm text-slate-500">
              Comprehensive patient history
            </p>

          </div>

        </div>

        <button
          onClick={handleSave}
          className="flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2 text-white hover:bg-purple-700"
        >
          <Save size={18} />
          Save History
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
              value={history[section.key]}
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
                outline-none
                resize-none
                transition
                focus:border-purple-500
                focus:ring-2
                focus:ring-purple-100
              "
            />

          </div>

        ))}

      </div>

    </div>
  );
}