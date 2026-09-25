"use client";

import { useEffect, useState } from "react";

import {
  createMealIntake,
  getMealIntake,
  getMealTickets,
} from "@/app/lib/api";

import type {
  NutritionMealIntake,
  NutritionMealIntakeFormData,
} from "./nutritionMealIntake.types";

const initialForm: NutritionMealIntakeFormData = {
  ticket: "",
  intake: "100",
  remarks: "",
};

interface MealTicketOption {
  id: number;
  production?: number;
  admission?: number;
  diet_order?: number;
  ward?: number;
  room?: number;
  bed?: number;
  status?: string;
}

export default function NutritionMealIntakePage() {
  const [intakes, setIntakes] = useState<NutritionMealIntake[]>([]);
  const [tickets, setTickets] = useState<MealTicketOption[]>([]);

  const [form, setForm] =
    useState<NutritionMealIntakeFormData>(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [intakeData, ticketData] = await Promise.all([
        getMealIntake(),
        getMealTickets(),
      ]);

      setIntakes(intakeData);
      setTickets(ticketData);
    } catch (err) {
      console.error(err);
      setError("Failed to load meal intake data.");
    } finally {
      setLoading(false);
    }
  };

  const updateField = (
    field: keyof NutritionMealIntakeFormData,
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

    if (!form.ticket) {
      setError("Meal ticket is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await createMealIntake({
        ticket: form.ticket,
        intake: form.intake,
        remarks: form.remarks,
      });

      setForm(initialForm);

      await loadData();
    } catch (err) {
      console.error(err);
      setError("Failed to record meal intake.");
    } finally {
      setSaving(false);
    }
  };

  const getTicketLabel = (ticket: MealTicketOption) => {
    return `#${ticket.id} | Admission #${ticket.admission ?? "-"} | Diet #${ticket.diet_order ?? "-"} | Bed #${ticket.bed ?? "-"}`;
  };

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Meal Intake
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Record the percentage of each scheduled meal consumed by
          the patient.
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
            Record Meal Intake
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Select the meal ticket and document how much of the
            meal was consumed.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
          {/* MEAL TICKET */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Meal Ticket
            </label>

            <select
              value={form.ticket}
              onChange={(e) =>
                updateField(
                  "ticket",
                  e.target.value === ""
                    ? ""
                    : Number(e.target.value)
                )
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            >
              <option value="">Select meal ticket</option>

              {tickets.map((ticket) => (
                <option
                  key={ticket.id}
                  value={ticket.id}
                >
                  {getTicketLabel(ticket)}
                </option>
              ))}
            </select>
          </div>

          {/* INTAKE */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Intake
            </label>

            <select
              value={form.intake}
              onChange={(e) =>
                updateField(
                  "intake",
                  e.target.value as NutritionMealIntakeFormData["intake"]
                )
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            >
              <option value="0">0% � None consumed</option>
              <option value="25">25% � Minimal</option>
              <option value="50">50% � Half consumed</option>
              <option value="75">75% � Most consumed</option>
              <option value="100">100% � Fully consumed</option>
            </select>
          </div>

          {/* REMARKS */}
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Remarks
            </label>

            <textarea
              value={form.remarks}
              onChange={(e) =>
                updateField("remarks", e.target.value)
              }
              rows={4}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              placeholder="e.g. Patient tolerated meal well, refused vegetables, complained of nausea..."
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
            {saving ? "Saving..." : "Record Intake"}
          </button>
        </div>
      </form>

      {/* EXISTING INTAKES */}
      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Meal Intake Records
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Previously recorded patient meal consumption.
          </p>
        </div>

        {loading ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            Loading meal intake records...
          </div>
        ) : intakes.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            No meal intake records yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Record
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Meal Ticket
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Intake
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Remarks
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Nurse
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Recorded
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200 bg-white">
                {intakes.map((intake) => (
                  <tr key={intake.id}>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                      #{intake.id}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      #{intake.ticket}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-gray-900">
                      {intake.intake}%
                    </td>

                    <td className="max-w-md px-6 py-4 text-sm text-gray-700">
                      {intake.remarks || "�"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {intake.nurse
                        ? `#${intake.nurse}`
                        : "Not assigned"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      {new Date(
                        intake.recorded_at
                      ).toLocaleString()}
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
