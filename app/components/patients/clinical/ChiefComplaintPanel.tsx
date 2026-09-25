"use client";

import { useState } from "react";
import { MessageSquare, Save } from "lucide-react";

interface Props {
  value?: string;
  onSave?: (complaint: string) => void;
}

export default function ChiefComplaintPanel({
  value = "",
  onSave,
}: Props) {

  const [complaint, setComplaint] = useState(value);

  function handleSave() {
    if (onSave) {
      onSave(complaint);
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      {/* Header */}

      <div className="mb-6 flex items-center justify-between">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-blue-100 p-3">

            <MessageSquare
              className="text-blue-600"
              size={22}
            />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Chief Complaint
            </h2>

            <p className="text-sm text-slate-500">
              Patient's presenting complaint
            </p>

          </div>

        </div>

        <button
          onClick={handleSave}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
        >
          <Save size={18} />
          Save
        </button>

      </div>

      {/* Text Area */}

      <textarea
        rows={8}
        value={complaint}
        onChange={(e) => setComplaint(e.target.value)}
        placeholder="Enter patient's chief complaint..."
        className="
          w-full
          rounded-2xl
          border
          border-slate-300
          p-4
          outline-none
          focus:border-blue-500
          focus:ring-2
          focus:ring-blue-100
          resize-none
        "
      />

      {/* Footer */}

      <div className="mt-4 flex items-center justify-between text-sm text-slate-500">

        <span>
          Characters: {complaint.length}
        </span>

        <span>
          Saved during encounter
        </span>

      </div>

    </div>
  );
}