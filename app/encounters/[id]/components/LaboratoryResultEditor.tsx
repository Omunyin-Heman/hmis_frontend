"use client";

import { useState } from "react";

import { createLabResult } from "@/app/lib/api";
import type { LabOrderDetail } from "./LaboratoryTypes";

interface Props {
  order: LabOrderDetail;
  onSaved: () => void;
}

export default function LaboratoryResultEditor({
  order,
  onSaved,
}: Props) {
  const [loading, setLoading] = useState(false);

  const [resultData, setResultData] = useState(
    JSON.stringify(order.result_data ?? {}, null, 2)
  );

  async function saveResult() {
    try {
      setLoading(true);

      await createLabResult({
        order: order.id,
        result_data: JSON.parse(resultData),
      });

      alert("Laboratory result saved.");
      onSaved();
    } catch (error) {
      console.error(error);
      alert("Unable to save result. Ensure the JSON is valid.");
    } finally {
      setLoading(false);
    }
  }

  const completed = order.status === "completed";

  return (
    <div className="rounded-xl border bg-white p-6">
      <h2 className="text-xl font-bold">Laboratory Results</h2>

      <p className="mt-1 text-sm text-gray-500">
        Record laboratory findings for this order.
      </p>

      <div className="mt-6">
        <label className="mb-2 block font-semibold">
          Result Data (JSON)
        </label>

        <textarea
          rows={14}
          className="w-full rounded-lg border p-3 font-mono text-sm"
          value={resultData}
          disabled={completed}
          onChange={(event) => setResultData(event.target.value)}
        />
      </div>

      <div className="mt-6 flex justify-end">
        <button
          disabled={loading || completed}
          onClick={saveResult}
          className="rounded-lg bg-green-700 px-8 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
        >
          {completed
            ? "Result Completed"
            : loading
              ? "Saving..."
              : "Save Result"}
        </button>
      </div>
    </div>
  );
}
