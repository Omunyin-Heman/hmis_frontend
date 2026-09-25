"use client";

import { useState } from "react";

export default function SOAPEditor() {
  const [soap, setSoap] = useState({
    subjective: "",
    objective: "",
    assessment: "",
    plan: "",
  });

  function update(field: string, value: string) {
    setSoap((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function saveSOAP() {
    // Next phase:
    // POST /clinical/clinical-notes/

    console.log(soap);

    alert("SOAP Note saved successfully.");
  }

  return (
    <div className="space-y-6">

      <div>

        <h2 className="text-2xl font-bold">

          SOAP Clinical Documentation

        </h2>

        <p className="text-gray-500 mt-1">

          Record the consultation using the standard SOAP format.

        </p>

      </div>

      {/* Subjective */}

      <div>

        <label className="block font-semibold mb-2">

          Subjective

        </label>

        <textarea
          rows={6}
          value={soap.subjective}
          onChange={(e) =>
            update("subjective", e.target.value)
          }
          className="w-full rounded-lg border p-4"
          placeholder="Chief complaint, history of presenting illness, symptoms..."
        />

      </div>

      {/* Objective */}

      <div>

        <label className="block font-semibold mb-2">

          Objective

        </label>

        <textarea
          rows={6}
          value={soap.objective}
          onChange={(e) =>
            update("objective", e.target.value)
          }
          className="w-full rounded-lg border p-4"
          placeholder="Physical examination, vital signs, investigations..."
        />

      </div>

      {/* Assessment */}

      <div>

        <label className="block font-semibold mb-2">

          Assessment

        </label>

        <textarea
          rows={5}
          value={soap.assessment}
          onChange={(e) =>
            update("assessment", e.target.value)
          }
          className="w-full rounded-lg border p-4"
          placeholder="Clinical impression and diagnosis..."
        />

      </div>

      {/* Plan */}

      <div>

        <label className="block font-semibold mb-2">

          Plan

        </label>

        <textarea
          rows={6}
          value={soap.plan}
          onChange={(e) =>
            update("plan", e.target.value)
          }
          className="w-full rounded-lg border p-4"
          placeholder="Treatment plan, investigations, medications, follow-up..."
        />

      </div>

      <div className="flex justify-end">

        <button
          onClick={saveSOAP}
          className="rounded-lg bg-blue-700 px-8 py-3 font-semibold text-white hover:bg-blue-800"
        >
          Save SOAP Note
        </button>

      </div>

    </div>
  );
}