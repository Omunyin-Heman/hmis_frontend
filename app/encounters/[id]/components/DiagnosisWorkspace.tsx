"use client";

import { useState } from "react";

export default function DiagnosisWorkspace() {
  const [search, setSearch] = useState("");

  const diagnoses = [
    {
      code: "A09",
      description: "Acute Gastroenteritis",
    },
    {
      code: "B50",
      description: "Malaria",
    },
    {
      code: "I10",
      description: "Essential Hypertension",
    },
    {
      code: "E11",
      description: "Type 2 Diabetes Mellitus",
    },
    {
      code: "J18",
      description: "Pneumonia",
    },
  ];

  const filtered = diagnoses.filter(
    (d) =>
      d.code.toLowerCase().includes(search.toLowerCase()) ||
      d.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">

      <div>

        <h2 className="text-2xl font-bold">

          Diagnosis

        </h2>

        <p className="text-gray-500">

          Record provisional and confirmed diagnoses.

        </p>

      </div>

      {/* Search */}

      <input
        className="w-full rounded-lg border p-3"
        placeholder="Search ICD-10 diagnosis..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Results */}

      <div className="rounded-lg border divide-y">

        {filtered.length === 0 && (

          <div className="p-5 text-gray-500">

            No diagnosis found.

          </div>

        )}

        {filtered.map((item) => (

          <div
            key={item.code}
            className="flex justify-between items-center p-4 hover:bg-gray-50"
          >

            <div>

              <div className="font-semibold">

                {item.code}

              </div>

              <div className="text-gray-500">

                {item.description}

              </div>

            </div>

            <button
              className="rounded-lg bg-blue-700 px-4 py-2 text-white"
            >
              Select
            </button>

          </div>

        ))}

      </div>

      {/* Selected */}

      <div className="rounded-xl bg-blue-50 border p-5">

        <h3 className="font-bold mb-4">

          Selected Diagnoses

        </h3>

        <p className="text-gray-500">

          No diagnosis selected.

        </p>

      </div>

      {/* Diagnosis Type */}

      <div className="grid md:grid-cols-2 gap-6">

        <div>

          <label className="block mb-2 font-semibold">

            Diagnosis Type

          </label>

          <select className="w-full rounded-lg border p-3">

            <option>Primary</option>

            <option>Secondary</option>

            <option>Comorbidity</option>

            <option>Differential</option>

          </select>

        </div>

        <div>

          <label className="block mb-2 font-semibold">

            Status

          </label>

          <select className="w-full rounded-lg border p-3">

            <option>Provisional</option>

            <option>Confirmed</option>

            <option>Ruled Out</option>

          </select>

        </div>

      </div>

      <textarea
        rows={5}
        className="w-full rounded-lg border p-4"
        placeholder="Clinical reasoning / remarks..."
      />

      <div className="flex justify-end">

        <button
          className="rounded-lg bg-blue-700 px-8 py-3 text-white font-semibold"
        >

          Save Diagnosis

        </button>

      </div>

    </div>
  );
}