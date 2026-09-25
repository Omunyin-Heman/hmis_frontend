"use client";

import { useState } from "react";

export default function TreatmentWorkspace() {
  const [form, setForm] = useState({
    treatment_type: "Medication",
    medication: "",
    dosage: "",
    frequency: "",
    duration: "",
    route: "Oral",
    instructions: "",
    nursing_orders: "",
    diet_orders: "",
    activity_orders: "",
    follow_up: "",
  });

  function update(field: string, value: string) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function saveTreatment() {
    console.log(form);

    // Next Phase:
    // POST /clinical/treatments/

    alert("Treatment saved successfully.");
  }

  return (
    <div className="space-y-6">

      <div>

        <h2 className="text-2xl font-bold">
          Treatment Plan
        </h2>

        <p className="text-gray-500">
          Document medications, nursing care and management plan.
        </p>

      </div>

      <div className="grid md:grid-cols-2 gap-5">

        <div>

          <label className="block mb-2 font-semibold">
            Treatment Type
          </label>

          <select
            className="w-full border rounded-lg p-3"
            value={form.treatment_type}
            onChange={(e) =>
              update("treatment_type", e.target.value)
            }
          >
            <option>Medication</option>
            <option>Procedure</option>
            <option>Nursing Care</option>
            <option>Nutrition</option>
            <option>Physiotherapy</option>
            <option>Observation</option>
          </select>

        </div>

        <div>

          <label className="block mb-2 font-semibold">
            Medication
          </label>

          <input
            className="w-full border rounded-lg p-3"
            placeholder="Drug name"
            value={form.medication}
            onChange={(e) =>
              update("medication", e.target.value)
            }
          />

        </div>

      </div>

      <div className="grid md:grid-cols-4 gap-4">

        <input
          className="border rounded-lg p-3"
          placeholder="Dosage"
          value={form.dosage}
          onChange={(e) =>
            update("dosage", e.target.value)
          }
        />

        <input
          className="border rounded-lg p-3"
          placeholder="Frequency"
          value={form.frequency}
          onChange={(e) =>
            update("frequency", e.target.value)
          }
        />

        <input
          className="border rounded-lg p-3"
          placeholder="Duration"
          value={form.duration}
          onChange={(e) =>
            update("duration", e.target.value)
          }
        />

        <select
          className="border rounded-lg p-3"
          value={form.route}
          onChange={(e) =>
            update("route", e.target.value)
          }
        >
          <option>Oral</option>
          <option>IV</option>
          <option>IM</option>
          <option>SC</option>
          <option>Topical</option>
          <option>Inhalation</option>
          <option>Rectal</option>
        </select>

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Medication Instructions
        </label>

        <textarea
          rows={4}
          className="w-full border rounded-lg p-4"
          value={form.instructions}
          onChange={(e) =>
            update("instructions", e.target.value)
          }
        />

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Nursing Orders
        </label>

        <textarea
          rows={4}
          className="w-full border rounded-lg p-4"
          value={form.nursing_orders}
          onChange={(e) =>
            update("nursing_orders", e.target.value)
          }
        />

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Diet Orders
        </label>

        <textarea
          rows={4}
          className="w-full border rounded-lg p-4"
          value={form.diet_orders}
          onChange={(e) =>
            update("diet_orders", e.target.value)
          }
        />

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Activity Orders
        </label>

        <textarea
          rows={3}
          className="w-full border rounded-lg p-4"
          value={form.activity_orders}
          onChange={(e) =>
            update("activity_orders", e.target.value)
          }
        />

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Review / Follow-up Plan
        </label>

        <textarea
          rows={3}
          className="w-full border rounded-lg p-4"
          value={form.follow_up}
          onChange={(e) =>
            update("follow_up", e.target.value)
          }
        />

      </div>

      <div className="flex justify-end">

        <button
          onClick={saveTreatment}
          className="bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-lg font-semibold"
        >
          Save Treatment
        </button>

      </div>

    </div>
  );
}