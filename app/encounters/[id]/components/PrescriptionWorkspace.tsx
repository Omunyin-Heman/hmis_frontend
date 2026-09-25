"use client";

import { useState } from "react";

export default function PrescriptionWorkspace() {
  const [prescription, setPrescription] = useState({
    drug: "",
    strength: "",
    dose: "",
    route: "Oral",
    frequency: "",
    duration: "",
    quantity: "",
    instructions: "",
  });

  const drugs = [
    "Paracetamol 500mg",
    "Amoxicillin 500mg",
    "Artemether/Lumefantrine",
    "Metformin 500mg",
    "Amlodipine 5mg",
    "Ceftriaxone 1g",
    "Ibuprofen 400mg",
    "Omeprazole 20mg",
    "Salbutamol Inhaler",
    "Insulin Actrapid",
  ];

  function update(field: string, value: string) {
    setPrescription((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function savePrescription() {
    console.log(prescription);

    // Future:
    // POST /pharmacy/prescriptions/

    alert("Prescription saved successfully.");
  }

  return (
    <div className="space-y-6">

      <div>

        <h2 className="text-2xl font-bold">
          Prescription
        </h2>

        <p className="text-gray-500">
          Prescribe medication for this encounter.
        </p>

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Drug
        </label>

        <select
          className="w-full border rounded-lg p-3"
          value={prescription.drug}
          onChange={(e) => update("drug", e.target.value)}
        >
          <option value="">Select Drug</option>

          {drugs.map((drug) => (
            <option key={drug}>{drug}</option>
          ))}
        </select>

      </div>

      <div className="grid md:grid-cols-2 gap-5">

        <div>

          <label className="block mb-2 font-semibold">
            Strength
          </label>

          <input
            className="w-full border rounded-lg p-3"
            value={prescription.strength}
            onChange={(e) =>
              update("strength", e.target.value)
            }
            placeholder="500 mg"
          />

        </div>

        <div>

          <label className="block mb-2 font-semibold">
            Dose
          </label>

          <input
            className="w-full border rounded-lg p-3"
            value={prescription.dose}
            onChange={(e) =>
              update("dose", e.target.value)
            }
            placeholder="1 Tablet"
          />

        </div>

      </div>

      <div className="grid md:grid-cols-3 gap-5">

        <div>

          <label className="block mb-2 font-semibold">
            Route
          </label>

          <select
            className="w-full border rounded-lg p-3"
            value={prescription.route}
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
            Frequency
          </label>

          <input
            className="w-full border rounded-lg p-3"
            placeholder="TDS"
            value={prescription.frequency}
            onChange={(e) =>
              update("frequency", e.target.value)
            }
          />

        </div>

        <div>

          <label className="block mb-2 font-semibold">
            Duration
          </label>

          <input
            className="w-full border rounded-lg p-3"
            placeholder="5 Days"
            value={prescription.duration}
            onChange={(e) =>
              update("duration", e.target.value)
            }
          />

        </div>

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Quantity
        </label>

        <input
          className="w-full border rounded-lg p-3"
          placeholder="20 Tablets"
          value={prescription.quantity}
          onChange={(e) =>
            update("quantity", e.target.value)
          }
        />

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Instructions
        </label>

        <textarea
          rows={4}
          className="w-full border rounded-lg p-4"
          placeholder="Take after meals..."
          value={prescription.instructions}
          onChange={(e) =>
            update("instructions", e.target.value)
          }
        />

      </div>

      <div className="rounded-xl border">

        <div className="border-b px-5 py-4 font-semibold">
          Prescribed Medications
        </div>

        <div className="p-5 text-gray-500">
          No medications prescribed yet.
        </div>

      </div>

      <div className="flex justify-end">

        <button
          onClick={savePrescription}
          className="bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-lg font-semibold"
        >
          Save Prescription
        </button>

      </div>

    </div>
  );
}