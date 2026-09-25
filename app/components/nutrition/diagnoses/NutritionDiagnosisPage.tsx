"use client";

import { useEffect, useState } from "react";

import {
  createNutritionDiagnosis,
  getNutritionDiagnoses,
} from "@/app/lib/api";

import type {
  NutritionDiagnosis,
  NutritionDiagnosisFormData,
} from "./nutritionDiagnosis.types";

const initialForm: NutritionDiagnosisFormData = {
  assessment: "",
  pes_statement: "",
  nutrition_problem: "",
  etiology: "",
  signs_symptoms: "",
};

export default function NutritionDiagnosisPage() {
  const [diagnoses, setDiagnoses] = useState<NutritionDiagnosis[]>([]);
  const [form, setForm] =
    useState<NutritionDiagnosisFormData>(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDiagnoses();
  }, []);

  const loadDiagnoses = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getNutritionDiagnoses();

      setDiagnoses(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load nutrition diagnoses.");
    } finally {
      setLoading(false);
    }
  };

  const updateField = (
    field: keyof NutritionDiagnosisFormData,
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

    if (!form.assessment) {
      setError("Assessment ID is required.");
      return;
    }

    if (!form.nutrition_problem.trim()) {
      setError("Nutrition problem is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await createNutritionDiagnosis({
        assessment: form.assessment,
        pes_statement: form.pes_statement,
        nutrition_problem: form.nutrition_problem,
        etiology: form.etiology,
        signs_symptoms: form.signs_symptoms,
      });

      setForm(initialForm);

      await loadDiagnoses();
    } catch (err) {
      console.error(err);
      setError("Failed to save nutrition diagnosis.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Nutrition Diagnoses
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Identify and document nutrition-related problems using
          the PES framework.
        </p>
      </div>

      {/* ERROR */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* DIAGNOSIS FORM */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-gray-200 bg-white shadow-sm"
      >
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            New Nutrition Diagnosis
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Document the nutrition problem, etiology, signs and
            symptoms, and complete PES statement.
          </p>
        </div>

        <div className="space-y-6 p-6">
          {/* ASSESSMENT */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Assessment Reference
            </h3>

            <div className="max-w-sm">
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Nutrition Assessment ID
              </label>

              <input
                type="number"
                value={form.assessment}
                onChange={(e) =>
                  updateField(
                    "assessment",
                    e.target.value === ""
                      ? ""
                      : Number(e.target.value)
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="Assessment ID"
                required
              />
            </div>
          </section>

          {/* NUTRITION PROBLEM */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Nutrition Diagnosis
            </h3>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Nutrition Problem
              </label>

              <input
                type="text"
                value={form.nutrition_problem}
                onChange={(e) =>
                  updateField(
                    "nutrition_problem",
                    e.target.value
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="e.g. Inadequate oral intake"
                required
              />
            </div>
          </section>

          {/* PES COMPONENTS */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              PES Components
            </h3>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Etiology
                </label>

                <textarea
                  value={form.etiology}
                  onChange={(e) =>
                    updateField("etiology", e.target.value)
                  }
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Related to..."
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Signs & Symptoms
                </label>

                <textarea
                  value={form.signs_symptoms}
                  onChange={(e) =>
                    updateField(
                      "signs_symptoms",
                      e.target.value
                    )
                  }
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="As evidenced by..."
                />
              </div>
            </div>
          </section>

          {/* PES STATEMENT */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              PES Statement
            </h3>

            <textarea
              value={form.pes_statement}
              onChange={(e) =>
                updateField(
                  "pes_statement",
                  e.target.value
                )
              }
              rows={5}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="Problem related to etiology as evidenced by signs and symptoms..."
            />
          </section>
        </div>

        {/* ACTIONS */}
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
            {saving ? "Saving..." : "Save Diagnosis"}
          </button>
        </div>
      </form>

      {/* EXISTING DIAGNOSES */}
      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Nutrition Diagnoses
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Previously documented nutrition diagnoses.
          </p>
        </div>

        {loading ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            Loading diagnoses...
          </div>
        ) : diagnoses.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            No nutrition diagnoses recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Assessment
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Nutrition Problem
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Etiology
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Signs & Symptoms
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Created
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200 bg-white">
                {diagnoses.map((diagnosis) => (
                  <tr key={diagnosis.id}>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                      #{diagnosis.assessment}
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {diagnosis.nutrition_problem}
                    </td>

                    <td className="max-w-xs px-6 py-4 text-sm text-gray-700">
                      {diagnosis.etiology || "—"}
                    </td>

                    <td className="max-w-xs px-6 py-4 text-sm text-gray-700">
                      {diagnosis.signs_symptoms || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {new Date(
                        diagnosis.created_at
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