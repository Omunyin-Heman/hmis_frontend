"use client";

import { useEffect, useState } from "react";

import {
  createNutritionIntervention,
  getNutritionInterventions,
  getNutritionDiagnoses,
} from "@/app/lib/api";

import type {
  NutritionIntervention,
  NutritionInterventionFormData,
} from "./nutritionIntervention.types";

import type { NutritionDiagnosis } from "../diagnoses/nutritionDiagnosis.types";

const initialForm: NutritionInterventionFormData = {
  diagnosis: "",

  intervention_type: "",
  diet_order: "",

  calorie_goal: "",
  protein_goal: "",
  fluid_goal: "",

  supplements: "",
  education: "",
};

export default function NutritionInterventionPage() {
  const [interventions, setInterventions] = useState<
    NutritionIntervention[]
  >([]);

  const [diagnoses, setDiagnoses] = useState<
    NutritionDiagnosis[]
  >([]);

  const [form, setForm] =
    useState<NutritionInterventionFormData>(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPageData();
  }, []);

  const loadPageData = async () => {
    try {
      setLoading(true);
      setError("");

      const [interventionData, diagnosisData] =
        await Promise.all([
          getNutritionInterventions(),
          getNutritionDiagnoses(),
        ]);

      setInterventions(interventionData);
      setDiagnoses(diagnosisData);
    } catch (err) {
      console.error(err);
      setError(
        "Failed to load nutrition interventions and diagnoses."
      );
    } finally {
      setLoading(false);
    }
  };

  const updateField = (
    field: keyof NutritionInterventionFormData,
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

    if (!form.diagnosis) {
      setError("Diagnosis ID is required.");
      return;
    }

    if (!form.intervention_type.trim()) {
      setError("Intervention type is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await createNutritionIntervention({
        diagnosis: form.diagnosis,

        intervention_type: form.intervention_type,
        diet_order: form.diet_order,

        calorie_goal:
          form.calorie_goal === ""
            ? null
            : Number(form.calorie_goal),

        protein_goal:
          form.protein_goal === ""
            ? null
            : Number(form.protein_goal),

        fluid_goal:
          form.fluid_goal === ""
            ? null
            : Number(form.fluid_goal),

        supplements: form.supplements,
        education: form.education,
      });

      setForm(initialForm);

      await loadPageData();
    } catch (err) {
      console.error(err);
      setError("Failed to save nutrition intervention.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* =====================================================
          PAGE HEADER
      ===================================================== */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Nutrition Interventions
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Plan and document nutrition interventions for diagnosed
          nutrition problems.
        </p>
      </div>

      {/* =====================================================
          ERROR
      ===================================================== */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* =====================================================
          FORM
      ===================================================== */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-gray-200 bg-white shadow-sm"
      >
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            New Nutrition Intervention
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Define the nutrition intervention, diet plan,
            nutritional targets, supplements and education.
          </p>
        </div>

        <div className="space-y-6 p-6">
          {/* =================================================
              DIAGNOSIS
          ================================================= */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Diagnosis Reference
            </h3>

            <div className="max-w-xl">
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Nutrition Diagnosis
              </label>

              <select
                value={form.diagnosis}
                onChange={(e) =>
                  updateField(
                    "diagnosis",
                    e.target.value === ""
                      ? ""
                      : Number(e.target.value)
                  )
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              >
                <option value="">
                  Select nutrition diagnosis
                </option>

                {diagnoses.map((diagnosis) => (
                  <option
                    key={diagnosis.id}
                    value={diagnosis.id}
                  >
                    #{diagnosis.id} — {diagnosis.nutrition_problem}
                  </option>
                ))}
              </select>

              {form.diagnosis !== "" && (
                <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3">
                  {(() => {
                    const selectedDiagnosis =
                      diagnoses.find(
                        (diagnosis) =>
                          diagnosis.id === form.diagnosis
                      );

                    if (!selectedDiagnosis) {
                      return null;
                    }

                    return (
                      <div className="space-y-1 text-sm text-blue-900">
                        <p>
                          <span className="font-semibold">
                            Problem:
                          </span>{" "}
                          {selectedDiagnosis.nutrition_problem}
                        </p>

                        {selectedDiagnosis.etiology && (
                          <p>
                            <span className="font-semibold">
                              Etiology:
                            </span>{" "}
                            {selectedDiagnosis.etiology}
                          </p>
                        )}

                        {selectedDiagnosis.signs_symptoms && (
                          <p>
                            <span className="font-semibold">
                              Signs & Symptoms:
                            </span>{" "}
                            {selectedDiagnosis.signs_symptoms}
                          </p>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </section>

          {/* =================================================
              INTERVENTION
          ================================================= */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Intervention
            </h3>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Intervention Type
                </label>

                <input
                  type="text"
                  value={form.intervention_type}
                  onChange={(e) =>
                    updateField(
                      "intervention_type",
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="e.g. Food and nutrition provision"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Diet Order
                </label>

                <input
                  type="text"
                  value={form.diet_order}
                  onChange={(e) =>
                    updateField(
                      "diet_order",
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="e.g. High-protein diet"
                />
              </div>
            </div>
          </section>

          {/* =================================================
              NUTRITION TARGETS
          ================================================= */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Nutrition Targets
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Calorie Goal (kcal/day)
                </label>

                <input
                  type="number"
                  value={form.calorie_goal}
                  onChange={(e) =>
                    updateField(
                      "calorie_goal",
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="e.g. 2000"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Protein Goal (g/day)
                </label>

                <input
                  type="number"
                  step="0.01"
                  value={form.protein_goal}
                  onChange={(e) =>
                    updateField(
                      "protein_goal",
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="e.g. 75"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Fluid Goal (ml/day)
                </label>

                <input
                  type="number"
                  value={form.fluid_goal}
                  onChange={(e) =>
                    updateField(
                      "fluid_goal",
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="e.g. 2000"
                />
              </div>
            </div>
          </section>

          {/* =================================================
              SUPPORT
          ================================================= */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Nutrition Support
            </h3>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Supplements
                </label>

                <textarea
                  value={form.supplements}
                  onChange={(e) =>
                    updateField(
                      "supplements",
                      e.target.value
                    )
                  }
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter prescribed supplements..."
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Nutrition Education
                </label>

                <textarea
                  value={form.education}
                  onChange={(e) =>
                    updateField(
                      "education",
                      e.target.value
                    )
                  }
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Enter nutrition education provided..."
                />
              </div>
            </div>
          </section>
        </div>

        {/* =================================================
            ACTIONS
        ================================================= */}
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
            {saving ? "Saving..." : "Save Intervention"}
          </button>
        </div>
      </form>

      {/* =====================================================
          EXISTING INTERVENTIONS
      ===================================================== */}
      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Nutrition Interventions
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Previously documented nutrition interventions.
          </p>
        </div>

        {loading ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            Loading interventions...
          </div>
        ) : interventions.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            No nutrition interventions recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Diagnosis
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Intervention
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Diet Order
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Calories
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Protein
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Fluid
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Created
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200 bg-white">
                {interventions.map((intervention) => (
                  <tr key={intervention.id}>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                      #{intervention.diagnosis}
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {intervention.intervention_type}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-700">
                      {intervention.diet_order || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {intervention.calorie_goal ?? "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {intervention.protein_goal ?? "—"} g
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {intervention.fluid_goal ?? "—"} ml
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {new Date(
                        intervention.created_at
                      ).toLocaleDateString()}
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