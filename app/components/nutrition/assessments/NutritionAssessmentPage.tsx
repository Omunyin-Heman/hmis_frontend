"use client";

import { useEffect, useState } from "react";

import {
  createNutritionAssessment,
  getNutritionAssessments,
} from "@/app/lib/api";

import type {
  NutritionAssessment,
  NutritionAssessmentFormData,
} from "./nutritionAssessment.types";

const initialForm: NutritionAssessmentFormData = {
  admission: "",
  weight: "",
  height: "",
  muac: "",
  appetite: "",
  swallowing: "",
  gastrointestinal: "",
  biochemical: "",
  clinical: "",
  dietary: "",
  environmental: "",
};

export default function NutritionAssessmentPage() {
  const [assessments, setAssessments] = useState<NutritionAssessment[]>([]);
  const [form, setForm] =
    useState<NutritionAssessmentFormData>(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadAssessments();
  }, []);

  const loadAssessments = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getNutritionAssessments();

      setAssessments(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load nutrition assessments.");
    } finally {
      setLoading(false);
    }
  };

  const updateField = (
    field: keyof NutritionAssessmentFormData,
    value: string | number
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!form.admission) {
      setError("Admission ID is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await createNutritionAssessment({
        admission: form.admission,
        weight: form.weight === "" ? null : form.weight,
        height: form.height === "" ? null : form.height,
        muac: form.muac === "" ? null : form.muac,
        appetite: form.appetite,
        swallowing: form.swallowing,
        gastrointestinal: form.gastrointestinal,
        biochemical: form.biochemical,
        clinical: form.clinical,
        dietary: form.dietary,
        environmental: form.environmental,
      });

      setForm(initialForm);

      await loadAssessments();
    } catch (err) {
      console.error(err);
      setError("Failed to save nutrition assessment.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Nutrition Assessments
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Assess and manage patient nutritional status.
        </p>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ASSESSMENT FORM */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-gray-200 bg-white shadow-sm"
      >
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            New Nutrition Assessment
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Record anthropometric, clinical, dietary and
            environmental findings.
          </p>
        </div>

        <div className="space-y-6 p-6">
          {/* PATIENT INFORMATION */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Patient Information
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Admission ID
                </label>

                <input
                  type="number"
                  value={form.admission}
                  onChange={(e) =>
                    updateField(
                      "admission",
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Admission ID"
                  required
                />
              </div>

              {/* WEIGHT */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Weight (kg)
                </label>

                <input
                  type="number"
                  step="0.01"
                  value={form.weight}
                  onChange={(e) =>
                    updateField(
                      "weight",
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="kg"
                />
              </div>

              {/* HEIGHT */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Height (cm)
                </label>

                <input
                  type="number"
                  step="0.01"
                  value={form.height}
                  onChange={(e) =>
                    updateField(
                      "height",
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="cm"
                />
              </div>

              {/* MUAC */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  MUAC (cm)
                </label>

                <input
                  type="number"
                  step="0.01"
                  value={form.muac}
                  onChange={(e) =>
                    updateField(
                      "muac",
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="cm"
                />
              </div>
            </div>
          </section>

          {/* NUTRITIONAL FUNCTION */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Nutritional Function
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Appetite
                </label>

                <input
                  type="text"
                  value={form.appetite}
                  onChange={(e) =>
                    updateField("appetite", e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="e.g. Good, poor, reduced"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Swallowing
                </label>

                <input
                  type="text"
                  value={form.swallowing}
                  onChange={(e) =>
                    updateField("swallowing", e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="e.g. Normal, dysphagia"
                />
              </div>
            </div>
          </section>

          {/* ASSESSMENT FINDINGS */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Assessment Findings
            </h3>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {(
                [
                  ["gastrointestinal", "Gastrointestinal"],
                  ["biochemical", "Biochemical"],
                  ["clinical", "Clinical"],
                  ["dietary", "Dietary"],
                  ["environmental", "Environmental"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    {label}
                  </label>

                  <textarea
                    value={form[field]}
                    onChange={(e) =>
                      updateField(field, e.target.value)
                    }
                    rows={4}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder={`Enter ${label.toLowerCase()} findings...`}
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* FORM ACTIONS */}
        <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={() => {
              setForm(initialForm);
              setError("");
            }}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Clear
          </button>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Assessment"}
          </button>
        </div>
      </form>

      {/* EXISTING ASSESSMENTS */}
      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Assessments
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Previously recorded nutrition assessments.
          </p>
        </div>

        {loading ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            Loading assessments...
          </div>
        ) : assessments.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            No nutrition assessments recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Admission
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Weight
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Height
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    BMI
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    MUAC
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Dietitian
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200 bg-white">
                {assessments.map((assessment) => (
                  <tr key={assessment.id}>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                      #{assessment.admission}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {assessment.weight ?? "—"} kg
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {assessment.height ?? "—"} cm
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                      {assessment.bmi ?? "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {assessment.muac ?? "—"} cm
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {assessment.dietitian_name ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}