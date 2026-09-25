"use client";

import { useState } from "react";

import { createSample } from "@/app/lib/api";

interface Props {
  order: any;
  onUpdated: () => void;
}

export default function LaboratorySampleCollection({
  order,
  onUpdated,
}: Props) {
  const [loading, setLoading] = useState(false);

  const [specimenId, setSpecimenId] = useState("");

  async function collectSample() {
    if (!specimenId.trim()) {
      alert("Please enter specimen ID.");
      return;
    }

    try {
      setLoading(true);

      await createSample({
        order: order.id,
        specimen_id: specimenId,
        collected_at: new Date().toISOString(),
      });

      alert("Sample collected successfully.");

      setSpecimenId("");

      onUpdated();
    } catch (error) {
      console.error(error);
      alert("Unable to collect sample.");
    } finally {
      setLoading(false);
    }
  }

  const alreadyCollected =
    order.status === "collected" ||
    order.status === "processing" ||
    order.status === "completed";

  return (
    <div className="rounded-xl border bg-white p-6">

      <h2 className="text-xl font-bold">
        Sample Collection
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Record specimen collection for this laboratory order.
      </p>

      {alreadyCollected ? (
        <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4">

          <div className="font-semibold text-green-700">
            ✓ Sample already collected
          </div>

          <div className="mt-2 text-sm text-gray-600">
            This laboratory order has already moved beyond
            sample collection.
          </div>

        </div>
      ) : (
        <>
          <div className="mt-6">

            <label className="mb-2 block font-semibold">
              Specimen ID
            </label>

            <input
              className="w-full rounded-lg border p-3"
              placeholder="Example: SPEC-000123"
              value={specimenId}
              onChange={(e) =>
                setSpecimenId(e.target.value)
              }
            />

          </div>

          <div className="mt-6 flex justify-end">

            <button
              onClick={collectSample}
              disabled={loading}
              className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              {loading
                ? "Collecting..."
                : "Collect Sample"}
            </button>

          </div>
        </>
      )}

    </div>
  );
}