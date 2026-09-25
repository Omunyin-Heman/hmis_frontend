"use client";

import { useEffect, useState } from "react";

import {
  createKitchenProduction,
  getKitchenProduction,
} from "@/app/lib/api";

import type {
  NutritionKitchenProduction,
  NutritionKitchenProductionFormData,
} from "./nutritionKitchenProduction.types";

const initialForm: NutritionKitchenProductionFormData = {
  meal_date: "",
  meal_time: "",
};

export default function NutritionKitchenProductionPage() {
  const [productions, setProductions] = useState<
    NutritionKitchenProduction[]
  >([]);

  const [form, setForm] =
    useState<NutritionKitchenProductionFormData>(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProductions();
  }, []);

  const loadProductions = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getKitchenProduction();

      setProductions(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load kitchen production records.");
    } finally {
      setLoading(false);
    }
  };

  const updateField = (
    field: keyof NutritionKitchenProductionFormData,
    value: string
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

    if (!form.meal_date) {
      setError("Meal date is required.");
      return;
    }

    if (!form.meal_time.trim()) {
      setError("Meal time is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await createKitchenProduction({
        meal_date: form.meal_date,
        meal_time: form.meal_time,
      });

      setForm(initialForm);

      await loadProductions();
    } catch (err) {
      console.error(err);
      setError("Failed to save kitchen production record.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Kitchen Production
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Schedule and manage daily meal production for patients.
        </p>
      </div>

      {/* ERROR */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* PRODUCTION FORM */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-gray-200 bg-white shadow-sm"
      >
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            New Kitchen Production
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Create a production schedule for a specific meal date
            and meal time.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
          {/* MEAL DATE */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Meal Date
            </label>

            <input
              type="date"
              value={form.meal_date}
              onChange={(e) =>
                updateField("meal_date", e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            />
          </div>

          {/* MEAL TIME */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Meal Time
            </label>

            <input
              type="text"
              value={form.meal_time}
              onChange={(e) =>
                updateField("meal_time", e.target.value)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="e.g. Breakfast, Lunch, Dinner"
              required
            />
          </div>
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
            {saving ? "Saving..." : "Create Production"}
          </button>
        </div>
      </form>

      {/* EXISTING PRODUCTION */}
      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Kitchen Production
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Previously scheduled meal production records.
          </p>
        </div>

        {loading ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            Loading production records...
          </div>
        ) : productions.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            No kitchen production records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Date
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Meal Time
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Generated By
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Created
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200 bg-white">
                {productions.map((production) => (
                  <tr key={production.id}>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                      {production.meal_date}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                      {production.meal_time}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {production.generated_by ?? "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {new Date(
                        production.generated_at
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