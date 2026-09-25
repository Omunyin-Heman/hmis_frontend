"use client";

import { useState } from "react";

export default function ReferralWorkspace() {
  const [referral, setReferral] = useState({
    referralType: "Internal",
    department: "",
    facility: "",
    clinician: "",
    priority: "Routine",
    reason: "",
    summary: "",
    notes: "",
  });

  function update(field: string, value: string) {
    setReferral((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function saveReferral() {
    console.log(referral);

    // Future:
    // POST /clinical/referrals/

    alert("Referral created successfully.");
  }

  return (
    <div className="space-y-6">

      <div>

        <h2 className="text-2xl font-bold">
          Patient Referral
        </h2>

        <p className="text-gray-500">
          Refer the patient internally or externally.
        </p>

      </div>

      <div className="grid md:grid-cols-2 gap-5">

        <div>

          <label className="block mb-2 font-semibold">
            Referral Type
          </label>

          <select
            className="w-full border rounded-lg p-3"
            value={referral.referralType}
            onChange={(e) =>
              update("referralType", e.target.value)
            }
          >
            <option>Internal</option>
            <option>External</option>
          </select>

        </div>

        <div>

          <label className="block mb-2 font-semibold">
            Priority
          </label>

          <select
            className="w-full border rounded-lg p-3"
            value={referral.priority}
            onChange={(e) =>
              update("priority", e.target.value)
            }
          >
            <option>Routine</option>
            <option>Urgent</option>
            <option>Emergency</option>
          </select>

        </div>

      </div>

      <div className="grid md:grid-cols-2 gap-5">

        <div>

          <label className="block mb-2 font-semibold">
            Receiving Department
          </label>

          <input
            className="w-full border rounded-lg p-3"
            placeholder="Cardiology"
            value={referral.department}
            onChange={(e) =>
              update("department", e.target.value)
            }
          />

        </div>

        <div>

          <label className="block mb-2 font-semibold">
            Receiving Facility
          </label>

          <input
            className="w-full border rounded-lg p-3"
            placeholder="National Referral Hospital"
            value={referral.facility}
            onChange={(e) =>
              update("facility", e.target.value)
            }
          />

        </div>

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Receiving Clinician
        </label>

        <input
          className="w-full border rounded-lg p-3"
          placeholder="Dr. Jane Doe"
          value={referral.clinician}
          onChange={(e) =>
            update("clinician", e.target.value)
          }
        />

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Reason for Referral
        </label>

        <textarea
          rows={3}
          className="w-full border rounded-lg p-4"
          value={referral.reason}
          onChange={(e) =>
            update("reason", e.target.value)
          }
        />

      </div>

      <div>

        <label className="block mb-2 font-semibold">
          Clinical Summary
        </label>

        <textarea
          rows={5}
          className="w-full border rounded-lg p-4"
          value={referral.summary}
          onChange={(e) =>
            update("summary", e.target.value)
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
          value={referral.notes}
          onChange={(e) =>
            update("notes", e.target.value)
          }
        />

      </div>

      <div className="rounded-xl border">

        <div className="border-b px-5 py-4 font-semibold">
          Referral History
        </div>

        <div className="p-5 text-gray-500">
          No referrals recorded.
        </div>

      </div>

      <div className="flex justify-end">

        <button
          onClick={saveReferral}
          className="bg-blue-700 hover:bg-blue-800 text-white px-8 py-3 rounded-lg font-semibold"
        >
          Save Referral
        </button>

      </div>

    </div>
  );
}