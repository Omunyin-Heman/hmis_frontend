"use client";

import { useState } from "react";

export default function ProceduresWorkspace() {
  const [procedure, setProcedure] = useState({
    procedure_name: "",
    procedure_type: "Minor",
    performer: "",
    assistant: "",
    anaesthesia: "None",
    indication: "",
    findings: "",
    complications: "",
    outcome: "",
    notes: "",
  });

  function update(field: string, value: string) {
    setProcedure((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function saveProcedure() {
    console.log(procedure);

    // Future
    // POST /clinical/procedures/

    alert("Procedure saved successfully.");
  }

  return (
    <div className="space-y-6">

      <div>

        <h2 className="text-2xl font-bold">
          Clinical Procedure
        </h2>

        <p className="text-gray-500">
          Document bedside, theatre and outpatient procedures.
        </p>

      </div>

      <div className="grid md:grid-cols-2 gap-5">

        <div>

          <label className="block mb-2 font-semibold">
            Procedure Name
          </label>

          <input
            className="w-full border rounded-lg p-3"
            placeholder="e.g. Incision & Drainage"
            value={procedure.procedure_name}
            onChange={(e) =>
              update("procedure_name", e.target.value)
            }
          />

        </div>

        <div>

          <label className="block mb-2 font-semibold">
            Procedure Type
          </label>

          <select
            className="w-full border rounded-lg p-3"
            value={procedure.procedure_type}
            onChange={(e) =>
              update("procedure_type", e.target.value)
            }
          >
            <option>Minor</option>
            <option>Major</option>
            <option>Diagnostic</option>
            <option>Therapeutic</option>
          </select>

        </div>

      </div>

      <div className="grid md:grid-cols-2 gap-5">

        <input
          className="border rounded-lg p-3"
          placeholder="Performing Clinician"
          value={procedure.performer}
          onChange={(e) =>
            update("performer", e.target.value)
          }
        />

        <input
          className="border rounded-lg p-3"
          placeholder="Assistant"
          value={procedure.assistant}
          onChange={(e) =>
            update("assistant", e.target.value)
          }
        />

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Anaesthesia
        </label>

        <select
          className="w-full border rounded-lg p-3"
          value={procedure.anaesthesia}
          onChange={(e) =>
            update("anaesthesia", e.target.value)
          }
        >
          <option>None</option>
          <option>Local</option>
          <option>Regional</option>
          <option>Spinal</option>
          <option>General</option>
          <option>Sedation</option>
        </select>

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Clinical Indication
        </label>

        <textarea
          rows={3}
          className="w-full border rounded-lg p-4"
          value={procedure.indication}
          onChange={(e) =>
            update("indication", e.target.value)
          }
        />

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Findings
        </label>

        <textarea
          rows={4}
          className="w-full border rounded-lg p-4"
          value={procedure.findings}
          onChange={(e) =>
            update("findings", e.target.value)
          }
        />

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Complications
        </label>

        <textarea
          rows={3}
          className="w-full border rounded-lg p-4"
          value={procedure.complications}
          onChange={(e) =>
            update("complications", e.target.value)
          }
        />

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Outcome / Post Procedure Plan
        </label>

        <textarea
          rows={4}
          className="w-full border rounded-lg p-4"
          value={procedure.outcome}
          onChange={(e) =>
            update("outcome", e.target.value)
          }
        />

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Additional Notes
        </label>

        <textarea
          rows={4}
          className="w-full border rounded-lg p-4"
          value={procedure.notes}
          onChange={(e) =>
            update("notes", e.target.value)
          }
        />

      </div>

      <div className="rounded-xl border">

        <div className="border-b px-5 py-4 font-semibold">

          Recorded Procedures

        </div>

        <div className="p-5 text-gray-500">

          No procedures documented.

        </div>

      </div>

      <div className="flex justify-end">

        <button
          onClick={saveProcedure}
          className="bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-lg font-semibold"
        >
          Save Procedure
        </button>

      </div>

    </div>
  );
}