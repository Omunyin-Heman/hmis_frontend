"use client";

interface Props {
  form: any;
  updateField: (name: string, value: string) => void;
}

export default function MedicalInformationStep({
  form,
  updateField,
}: Props) {
  return (
    <div className="space-y-8">

      <div>

        <h2 className="text-3xl font-bold text-slate-800">
          Medical Information
        </h2>

        <p className="mt-2 text-slate-500">
          Capture important clinical information before the first encounter.
        </p>

      </div>

      <div className="grid gap-6 md:grid-cols-2">

        <div>

          <label className="mb-2 block font-medium">
            Blood Group
          </label>

          <select
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.blood_group}
            onChange={(e) =>
              updateField("blood_group", e.target.value)
            }
          >
            <option value="">Unknown</option>
            <option>A+</option>
            <option>A-</option>
            <option>B+</option>
            <option>B-</option>
            <option>AB+</option>
            <option>AB-</option>
            <option>O+</option>
            <option>O-</option>
          </select>

        </div>

        <div>

          <label className="mb-2 block font-medium">
            Rhesus Factor
          </label>

          <select
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.rhesus_factor}
            onChange={(e) =>
              updateField("rhesus_factor", e.target.value)
            }
          >
            <option value="">Unknown</option>
            <option>Positive</option>
            <option>Negative</option>
          </select>

        </div>

      </div>

      <div>

        <label className="mb-2 block font-medium">
          Known Allergies
        </label>

        <textarea
          rows={3}
          className="w-full rounded-xl border border-slate-300 p-3"
          placeholder="Drug, food or environmental allergies..."
          value={form.allergies}
          onChange={(e) =>
            updateField("allergies", e.target.value)
          }
        />

      </div>

      <div>

        <label className="mb-2 block font-medium">
          Chronic Medical Conditions
        </label>

        <textarea
          rows={3}
          className="w-full rounded-xl border border-slate-300 p-3"
          placeholder="Diabetes, Hypertension, Asthma..."
          value={form.chronic_conditions}
          onChange={(e) =>
            updateField("chronic_conditions", e.target.value)
          }
        />

      </div>

      <div>

        <label className="mb-2 block font-medium">
          Current Medications
        </label>

        <textarea
          rows={3}
          className="w-full rounded-xl border border-slate-300 p-3"
          placeholder="Current medications..."
          value={form.current_medications}
          onChange={(e) =>
            updateField("current_medications", e.target.value)
          }
        />

      </div>

      <div>

        <label className="mb-2 block font-medium">
          Previous Surgical History
        </label>

        <textarea
          rows={3}
          className="w-full rounded-xl border border-slate-300 p-3"
          placeholder="Previous surgeries..."
          value={form.surgical_history}
          onChange={(e) =>
            updateField("surgical_history", e.target.value)
          }
        />

      </div>

      <div>

        <label className="mb-2 block font-medium">
          Family History
        </label>

        <textarea
          rows={3}
          className="w-full rounded-xl border border-slate-300 p-3"
          placeholder="Family illnesses..."
          value={form.family_history}
          onChange={(e) =>
            updateField("family_history", e.target.value)
          }
        />

      </div>

      <div>

        <label className="mb-2 block font-medium">
          Additional Clinical Notes
        </label>

        <textarea
          rows={4}
          className="w-full rounded-xl border border-slate-300 p-3"
          placeholder="Other relevant medical information..."
          value={form.clinical_notes}
          onChange={(e) =>
            updateField("clinical_notes", e.target.value)
          }
        />

      </div>

      <div className="rounded-2xl border border-red-200 bg-red-50 p-5">

        <h3 className="font-semibold text-red-700">
          Clinical Safety
        </h3>

        <p className="mt-2 text-sm text-slate-700">
          This information will be displayed prominently throughout the
          HMIS to alert clinicians about allergies, chronic illnesses,
          and other critical patient safety information.
        </p>

      </div>

    </div>
  );
}