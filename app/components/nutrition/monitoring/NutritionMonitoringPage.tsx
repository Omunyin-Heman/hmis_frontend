"use client";

import { useEffect, useState } from "react";

import {
  createNutritionMonitoring,
  getNutritionMonitoring,
  getNutritionInterventions,
} from "@/app/lib/api";

import type {
  NutritionMonitoring,
  NutritionMonitoringFormData,
} from "./nutritionMonitoring.types";

interface NutritionIntervention {
  id: number;
  diagnosis: number;
  intervention_type: string;
  diet_order: string;
  calorie_goal: number | null;
  protein_goal: number | null;
  fluid_goal: number | null;
  supplements: string;
  education: string;
  created_at: string;
}

const initialForm: NutritionMonitoringFormData = {
  intervention: "",
  weight: "",
  intake_percent: "",
  tolerance: "",
  outcome: "",
  next_review: "",
};

export default function NutritionMonitoringPage() {
  const [monitoring, setMonitoring] = useState<NutritionMonitoring[]>(
    []
  );

  const [interventions, setInterventions] = useState<
    NutritionIntervention[]
  >([]);

  const [form, setForm] =
    useState<NutritionMonitoringFormData>(initialForm);

  const [loading, setLoading] = useState(true);
  const [loadingInterventions, setLoadingInterventions] =
    useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadMonitoring();
    loadInterventions();
  }, []);

  const loadMonitoring = async () => {
    try {
      setLoading(true);

      const data = await getNutritionMonitoring();

      setMonitoring(data);
    } catch (err) {
      console.error(err);
      setError(
        "Failed to load nutrition monitoring records."
      );
    } finally {
      setLoading(false);
    }
  };

  const loadInterventions = async () => {
    try {
      setLoadingInterventions(true);

      const data = await getNutritionInterventions();

      setInterventions(data);
    } catch (err) {
      console.error(err);
      setError(
        "Failed to load nutrition interventions."
      );
    } finally {
      setLoadingInterventions(false);
    }
  };

  const updateField = (
    field: keyof NutritionMonitoringFormData,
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

    setError("");

    if (!form.intervention) {
      setError("Please select a nutrition intervention.");
      return;
    }

    if (!form.outcome.trim()) {
      setError("Outcome is required.");
      return;
    }

    try {
      setSaving(true);

      await createNutritionMonitoring({
        intervention: Number(form.intervention),

        weight:
          form.weight === ""
            ? null
            : Number(form.weight),

        intake_percent:
          form.intake_percent === ""
            ? null
            : Number(form.intake_percent),

        tolerance: form.tolerance,

        outcome: form.outcome,

        next_review:
          form.next_review === ""
            ? null
            : form.next_review,
      });

      setForm(initialForm);

      await loadMonitoring();
    } catch (err) {
      console.error(err);

      setError(
        "Failed to save nutrition monitoring record."
      );
    } finally {
      setSaving(false);
    }
  };

  const selectedIntervention = interventions.find(
    (intervention) =>
      intervention.id === Number(form.intervention)
  );

  return (
    <div className="space-y-6">

      {/* =========================================================
          PAGE HEADER
      ========================================================= */}

      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Nutrition Monitoring
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Monitor nutrition progress, intake, tolerance and
          clinical outcomes.
        </p>
      </div>

      {/* =========================================================
          ERROR
      ========================================================= */}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* =========================================================
          MONITORING FORM
      ========================================================= */}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-gray-200 bg-white shadow-sm"
      >

        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            New Nutrition Review
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Record the patient's response to the nutrition
            intervention and plan the next review.
          </p>
        </div>

        <div className="space-y-6 p-6">

          {/* =====================================================
              INTERVENTION REFERENCE
          ===================================================== */}

          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Intervention Reference
            </h3>

            <div className="max-w-2xl">

              <label className="mb-1 block text-sm font-medium text-gray-700">
                Nutrition Intervention
              </label>

              <select
                value={form.intervention}
                onChange={(e) =>
                  updateField(
                    "intervention",
                    e.target.value === ""
                      ? ""
                      : Number(e.target.value)
                  )
                }
                disabled={
                  loadingInterventions ||
                  interventions.length === 0
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-50"
                required
              >

                <option value="">
                  {loadingInterventions
                    ? "Loading nutrition interventions..."
                    : interventions.length === 0
                    ? "No nutrition interventions available"
                    : "Select nutrition intervention"}
                </option>

                {interventions.map((intervention) => (
                  <option
                    key={intervention.id}
                    value={intervention.id}
                  >
                    #{intervention.id} —{" "}
                    {intervention.intervention_type}
                    {intervention.diet_order
                      ? ` — ${intervention.diet_order}`
                      : ""}
                  </option>
                ))}

              </select>

              {/* =================================================
                  SELECTED INTERVENTION SUMMARY
              ================================================= */}

              {selectedIntervention && (
                <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50 p-4">

                  <div className="flex items-start justify-between gap-4">

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                        Selected Intervention
                      </p>

                      <p className="mt-1 font-semibold text-gray-900">
                        #{selectedIntervention.id}{" "}
                        {selectedIntervention.intervention_type}
                      </p>

                      {selectedIntervention.diet_order && (
                        <p className="mt-1 text-sm text-gray-600">
                          Diet order:{" "}
                          {selectedIntervention.diet_order}
                        </p>
                      )}
                    </div>

                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">

                    <div className="rounded-md bg-white px-3 py-2">
                      <p className="text-xs text-gray-500">
                        Calories
                      </p>

                      <p className="font-medium text-gray-900">
                        {selectedIntervention.calorie_goal ??
                          "—"}{" "}
                        {selectedIntervention.calorie_goal
                          ? "kcal/day"
                          : ""}
                      </p>
                    </div>

                    <div className="rounded-md bg-white px-3 py-2">
                      <p className="text-xs text-gray-500">
                        Protein
                      </p>

                      <p className="font-medium text-gray-900">
                        {selectedIntervention.protein_goal ??
                          "—"}{" "}
                        {selectedIntervention.protein_goal
                          ? "g/day"
                          : ""}
                      </p>
                    </div>

                    <div className="rounded-md bg-white px-3 py-2">
                      <p className="text-xs text-gray-500">
                        Fluid
                      </p>

                      <p className="font-medium text-gray-900">
                        {selectedIntervention.fluid_goal ??
                          "—"}{" "}
                        {selectedIntervention.fluid_goal
                          ? "ml/day"
                          : ""}
                      </p>
                    </div>

                  </div>

                </div>
              )}

            </div>
          </section>

          {/* =====================================================
              MONITORING MEASUREMENTS
          ===================================================== */}

          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Monitoring Measurements
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

              {/* WEIGHT */}

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Weight (kg)
                </label>

                <input
                  type="number"
                  step="0.01"
                  min="0"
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
                  placeholder="e.g. 70.00"
                />
              </div>

              {/* INTAKE */}

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Intake (%)
                </label>

                <input
                  type="number"
                  min="0"
                  max="100"
                  value={form.intake_percent}
                  onChange={(e) =>
                    updateField(
                      "intake_percent",
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="0 - 100"
                />
              </div>

              {/* NEXT REVIEW */}

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Next Review
                </label>

                <input
                  type="date"
                  value={form.next_review}
                  onChange={(e) =>
                    updateField(
                      "next_review",
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

            </div>
          </section>

          {/* =====================================================
              PATIENT RESPONSE
          ===================================================== */}

          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Patient Response
            </h3>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* TOLERANCE */}

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Tolerance
                </label>

                <textarea
                  value={form.tolerance}
                  onChange={(e) =>
                    updateField(
                      "tolerance",
                      e.target.value
                    )
                  }
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Describe tolerance to the nutrition intervention..."
                />
              </div>

              {/* OUTCOME */}

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Outcome
                </label>

                <textarea
                  value={form.outcome}
                  onChange={(e) =>
                    updateField(
                      "outcome",
                      e.target.value
                    )
                  }
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Document the nutrition outcome..."
                  required
                />
              </div>

            </div>
          </section>

        </div>

        {/* =======================================================
            ACTIONS
        ======================================================= */}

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
            disabled={
              saving ||
              loadingInterventions ||
              interventions.length === 0
            }
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : "Save Monitoring"}
          </button>

        </div>

      </form>

      {/* =========================================================
          EXISTING MONITORING
      ========================================================= */}

      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">

        <div className="border-b border-gray-200 px-6 py-4">

          <h2 className="text-lg font-semibold text-gray-900">
            Recent Nutrition Reviews
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Previously recorded nutrition monitoring results.
          </p>

        </div>

        {loading ? (

          <div className="px-6 py-10 text-center text-sm text-gray-500">
            Loading monitoring records...
          </div>

        ) : monitoring.length === 0 ? (

          <div className="px-6 py-10 text-center text-sm text-gray-500">
            No nutrition monitoring records recorded yet.
          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="min-w-full divide-y divide-gray-200">

              <thead className="bg-gray-50">

                <tr>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Intervention
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Date
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Weight
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Intake
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Outcome
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Next Review
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-200 bg-white">

                {monitoring.map((record) => {

                  const intervention =
                    interventions.find(
                      (item) =>
                        item.id === record.intervention
                    );

                  return (
                    <tr key={record.id}>

                      <td className="px-6 py-4 text-sm text-gray-900">

                        <div className="font-medium">
                          #{record.intervention}
                        </div>

                        {intervention && (
                          <div className="mt-1 text-xs text-gray-500">
                            {intervention.intervention_type}
                          </div>
                        )}

                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                        {new Date(
                          record.monitoring_date
                        ).toLocaleDateString()}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                        {record.weight ?? "—"} kg
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                        {record.intake_percent ?? "—"}%
                      </td>

                      <td className="max-w-md px-6 py-4 text-sm text-gray-700">
                        {record.outcome}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                        {record.next_review
                          ? new Date(
                              record.next_review
                            ).toLocaleDateString()
                          : "—"}
                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>
  );
}