"use client";

import { useState } from "react";
import {
  ArrowRightCircle,
  Plus,
} from "lucide-react";

interface Props {
  encounterId: number;
}

export default function ReferralOrders({
  encounterId,
}: Props) {
  const [department, setDepartment] =
    useState("");

  const [reason, setReason] =
    useState("");

  function handleSubmit(
    event: React.FormEvent
  ) {
    event.preventDefault();

    /*
     * Backend integration will be added once
     * the Referral Order API is available.
     */

    console.log("Referral order", {
      encounterId,
      department,
      reason,
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <ArrowRightCircle size={20} />
          </div>

          <div>
            <h3 className="text-lg font-semibold">
              Referral Orders
            </h3>

            <p className="text-sm text-slate-500">
              Refer the patient to another service
              or specialist.
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-5"
      >
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Referral Department / Specialist
          </label>

          <input
            type="text"
            value={department}
            onChange={(event) =>
              setDepartment(event.target.value)
            }
            placeholder="e.g. Nutrition, Surgery, Cardiology"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Reason for Referral
          </label>

          <textarea
            value={reason}
            onChange={(event) =>
              setReason(event.target.value)
            }
            placeholder="Enter clinical reason for referral"
            rows={4}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            required
          />
        </div>

        <button
          type="submit"
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Referral
        </button>
      </form>

      <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center">
        <p className="text-sm text-slate-500">
          No referral orders have been added
          for this encounter.
        </p>
      </div>
    </div>
  );
}