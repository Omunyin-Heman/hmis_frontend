"use client";

import { useEffect, useState } from "react";

import {
  createDietOrder,
  getDietOrders,
} from "@/app/lib/api";

import type {
  NutritionDietOrder,
  NutritionDietOrderFormData,
} from "./nutritionDietOrder.types";

const initialForm: NutritionDietOrderFormData = {
  admission: "",
  intervention: "",
  diet_name: "",
  texture: "",
  fluid_consistency: "",
  calories: "",
  protein: "",
  restrictions: "",
  allergies: "",
  status: "ACTIVE",
};

export default function NutritionDietOrderPage() {
  const [orders, setOrders] = useState<NutritionDietOrder[]>([]);
  const [form, setForm] =
    useState<NutritionDietOrderFormData>(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDietOrders();

      setOrders(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load diet orders.");
    } finally {
      setLoading(false);
    }
  };

  const updateField = (
    field: keyof NutritionDietOrderFormData,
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

    if (!form.diet_name.trim()) {
      setError("Diet name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await createDietOrder({
        admission: form.admission,
        intervention:
          form.intervention === ""
            ? null
            : form.intervention,
        diet_name: form.diet_name,
        texture: form.texture,
        fluid_consistency: form.fluid_consistency,
        calories:
          form.calories === ""
            ? null
            : form.calories,
        protein:
          form.protein === ""
            ? null
            : form.protein,
        restrictions: form.restrictions,
        allergies: form.allergies,
        status: form.status,
      });

      setForm(initialForm);

      await loadOrders();
    } catch (err) {
      console.error(err);
      setError("Failed to save diet order.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Diet Orders
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Create and manage patient-specific therapeutic diet
          orders.
        </p>
      </div>

      {/* ERROR */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-gray-200 bg-white shadow-sm"
      >
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            New Diet Order
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Record the prescribed diet, texture, nutritional
            targets, restrictions and allergies.
          </p>
        </div>

        <div className="space-y-6 p-6">
          {/* PATIENT REFERENCE */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Patient Reference
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Intervention ID
                </label>

                <input
                  type="number"
                  value={form.intervention}
                  onChange={(e) =>
                    updateField(
                      "intervention",
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Optional"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Optional link to a nutrition intervention.
                </p>
              </div>
            </div>
          </section>

          {/* DIET */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Diet Prescription
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Diet Name
                </label>

                <input
                  type="text"
                  value={form.diet_name}
                  onChange={(e) =>
                    updateField(
                      "diet_name",
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="e.g. Diabetic Diet"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Texture
                </label>

                <input
                  type="text"
                  value={form.texture}
                  onChange={(e) =>
                    updateField(
                      "texture",
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="e.g. Normal, soft, puree"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Fluid Consistency
                </label>

                <input
                  type="text"
                  value={form.fluid_consistency}
                  onChange={(e) =>
                    updateField(
                      "fluid_consistency",
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="e.g. Normal, thickened"
                />
              </div>
            </div>
          </section>

          {/* NUTRITIONAL TARGETS */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Nutritional Targets
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Calories (kcal)
                </label>

                <input
                  type="number"
                  value={form.calories}
                  onChange={(e) =>
                    updateField(
                      "calories",
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="e.g. 1800"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Protein (g)
                </label>

                <input
                  type="number"
                  step="0.01"
                  value={form.protein}
                  onChange={(e) =>
                    updateField(
                      "protein",
                      e.target.value === ""
                        ? ""
                        : Number(e.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="e.g. 80"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Status
                </label>

                <select
                  value={form.status}
                  onChange={(e) =>
                    updateField(
                      "status",
                      e.target.value
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="ACTIVE">
                    Active
                  </option>
                  <option value="ON_HOLD">
                    On Hold
                  </option>
                  <option value="STOPPED">
                    Stopped
                  </option>
                  <option value="COMPLETED">
                    Completed
                  </option>
                </select>
              </div>
            </div>
          </section>

          {/* RESTRICTIONS */}
          <section>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-700">
              Dietary Safety & Restrictions
            </h3>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Dietary Restrictions
                </label>

                <textarea
                  value={form.restrictions}
                  onChange={(e) =>
                    updateField(
                      "restrictions",
                      e.target.value
                    )
                  }
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="e.g. Low sodium, diabetic, low fat..."
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Allergies
                </label>

                <textarea
                  value={form.allergies}
                  onChange={(e) =>
                    updateField(
                      "allergies",
                      e.target.value
                    )
                  }
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="List known food allergies..."
                />
              </div>
            </div>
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
            {saving ? "Saving..." : "Save Diet Order"}
          </button>
        </div>
      </form>

      {/* EXISTING ORDERS */}
      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Diet Orders
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Previously prescribed patient diet orders.
          </p>
        </div>

        {loading ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            Loading diet orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            No diet orders recorded yet.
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
                    Diet
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Texture
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Calories
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Protein
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200 bg-white">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                      #{order.admission}
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {order.diet_name}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-700">
                      {order.texture || "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {order.calories ?? "—"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {order.protein ?? "—"} g
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {order.status}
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