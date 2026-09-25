"use client";

import { useEffect, useState } from "react";

import {
  createMealTicket,
  getAdmissions,
  getBeds,
  getDietOrders,
  getKitchenProduction,
  getMealTickets,
  getRooms,
  getWards,
} from "@/app/lib/api";

import type {
  NutritionMealTicket,
  NutritionMealTicketFormData,
} from "./nutritionMealTicket.types";

const initialForm: NutritionMealTicketFormData = {
  production: "",
  admission: "",
  diet_order: "",
  ward: "",
  room: "",
  bed: "",
  status: "PENDING",
};

interface SelectOption {
  id: number;
  name?: string;
  label?: string;
}

const getOptionLabel = (
  item: SelectOption,
  fallback: string
) => {
  return item.name || item.label || `#${item.id}` || fallback;
};

export default function NutritionMealTicketPage() {
  const [tickets, setTickets] = useState<NutritionMealTicket[]>([]);

  const [productions, setProductions] = useState<SelectOption[]>([]);
  const [admissions, setAdmissions] = useState<SelectOption[]>([]);
  const [dietOrders, setDietOrders] = useState<SelectOption[]>([]);
  const [wards, setWards] = useState<SelectOption[]>([]);
  const [rooms, setRooms] = useState<SelectOption[]>([]);
  const [beds, setBeds] = useState<SelectOption[]>([]);

  const [form, setForm] =
    useState<NutritionMealTicketFormData>(initialForm);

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

      const [
        ticketData,
        productionData,
        admissionData,
        dietOrderData,
        wardData,
        roomData,
        bedData,
      ] = await Promise.all([
        getMealTickets(),
        getKitchenProduction(),
        getAdmissions(),
        getDietOrders(),
        getWards(),
        getRooms(),
        getBeds(),
      ]);

      setTickets(ticketData);
      setProductions(productionData);
      setAdmissions(admissionData);
      setDietOrders(dietOrderData);
      setWards(wardData);
      setRooms(roomData);
      setBeds(bedData);
    } catch (err) {
      console.error(err);
      setError("Failed to load meal ticket data.");
    } finally {
      setLoading(false);
    }
  };

  const updateField = (
    field: keyof NutritionMealTicketFormData,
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

    if (!form.production) {
      setError("Kitchen production is required.");
      return;
    }

    if (!form.admission) {
      setError("Admission is required.");
      return;
    }

    if (!form.diet_order) {
      setError("Diet order is required.");
      return;
    }

    if (!form.ward) {
      setError("Ward is required.");
      return;
    }

    if (!form.room) {
      setError("Room is required.");
      return;
    }

    if (!form.bed) {
      setError("Bed is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await createMealTicket({
        production: form.production,
        admission: form.admission,
        diet_order: form.diet_order,
        ward: form.ward,
        room: form.room,
        bed: form.bed,
        status: form.status,
      });

      setForm(initialForm);

      await loadData();
    } catch (err) {
      console.error(err);
      setError("Failed to create meal ticket.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Meal Tickets
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Assign patient diet orders to scheduled meal production.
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
            New Meal Ticket
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Link a production schedule, patient admission, diet
            order and bed location.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2 lg:grid-cols-3">
          {/* PRODUCTION */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Kitchen Production
            </label>

            <select
              value={form.production}
              onChange={(e) =>
                updateField(
                  "production",
                  e.target.value === ""
                    ? ""
                    : Number(e.target.value)
                )
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            >
              <option value="">Select production</option>

              {productions.map((production) => (
                <option
                  key={production.id}
                  value={production.id}
                >
                  #{production.id}{" "}
                  {production.name ||
                    production.label ||
                    ""}
                </option>
              ))}
            </select>
          </div>

          {/* ADMISSION */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Admission
            </label>

            <select
              value={form.admission}
              onChange={(e) =>
                updateField(
                  "admission",
                  e.target.value === ""
                    ? ""
                    : Number(e.target.value)
                )
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            >
              <option value="">Select admission</option>

              {admissions.map((admission) => (
                <option
                  key={admission.id}
                  value={admission.id}
                >
                  #{admission.id}{" "}
                  {getOptionLabel(admission, "")}
                </option>
              ))}
            </select>
          </div>

          {/* DIET ORDER */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Diet Order
            </label>

            <select
              value={form.diet_order}
              onChange={(e) =>
                updateField(
                  "diet_order",
                  e.target.value === ""
                    ? ""
                    : Number(e.target.value)
                )
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            >
              <option value="">Select diet order</option>

              {dietOrders.map((order) => (
                <option
                  key={order.id}
                  value={order.id}
                >
                  #{order.id}{" "}
                  {getOptionLabel(order, "")}
                </option>
              ))}
            </select>
          </div>

          {/* WARD */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Ward
            </label>

            <select
              value={form.ward}
              onChange={(e) =>
                updateField(
                  "ward",
                  e.target.value === ""
                    ? ""
                    : Number(e.target.value)
                )
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            >
              <option value="">Select ward</option>

              {wards.map((ward) => (
                <option
                  key={ward.id}
                  value={ward.id}
                >
                  #{ward.id} {getOptionLabel(ward, "")}
                </option>
              ))}
            </select>
          </div>

          {/* ROOM */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Room
            </label>

            <select
              value={form.room}
              onChange={(e) =>
                updateField(
                  "room",
                  e.target.value === ""
                    ? ""
                    : Number(e.target.value)
                )
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            >
              <option value="">Select room</option>

              {rooms.map((room) => (
                <option
                  key={room.id}
                  value={room.id}
                >
                  #{room.id} {getOptionLabel(room, "")}
                </option>
              ))}
            </select>
          </div>

          {/* BED */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Bed
            </label>

            <select
              value={form.bed}
              onChange={(e) =>
                updateField(
                  "bed",
                  e.target.value === ""
                    ? ""
                    : Number(e.target.value)
                )
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            >
              <option value="">Select bed</option>

              {beds.map((bed) => (
                <option
                  key={bed.id}
                  value={bed.id}
                >
                  #{bed.id} {getOptionLabel(bed, "")}
                </option>
              ))}
            </select>
          </div>

          {/* STATUS */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Status
            </label>

            <select
              value={form.status}
              onChange={(e) =>
                updateField(
                  "status",
                  e.target.value as NutritionMealTicketFormData["status"]
                )
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="PENDING">Pending</option>
              <option value="PREPARED">Prepared</option>
              <option value="DELIVERED">Delivered</option>
              <option value="SERVED">Served</option>
            </select>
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
            {saving ? "Saving..." : "Create Meal Ticket"}
          </button>
        </div>
      </form>

      {/* EXISTING TICKETS */}
      <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Meal Tickets
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Previously created patient meal tickets.
          </p>
        </div>

        {loading ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            Loading meal tickets...
          </div>
        ) : tickets.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-gray-500">
            No meal tickets recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Ticket
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Production
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Admission
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Diet Order
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Ward
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Room
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Bed
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200 bg-white">
                {tickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                      #{ticket.id}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      #{ticket.production}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      #{ticket.admission}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      #{ticket.diet_order}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      #{ticket.ward}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      #{ticket.room}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-700">
                      #{ticket.bed}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                      {ticket.status}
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