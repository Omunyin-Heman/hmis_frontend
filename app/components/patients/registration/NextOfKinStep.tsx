"use client";

interface Props {
  form: any;
  updateField: (name: string, value: string) => void;
}

export default function NextOfKinStep({
  form,
  updateField,
}: Props) {
  return (
    <div className="space-y-8">

      <div>

        <h2 className="text-3xl font-bold text-slate-800">
          Next of Kin / Emergency Contact
        </h2>

        <p className="mt-2 text-slate-500">
          Capture the patient's emergency contact information.
        </p>

      </div>

      <div className="grid gap-6 md:grid-cols-2">

        <div>

          <label className="mb-2 block font-medium">
            Full Name *
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.next_of_kin_name}
            onChange={(e) =>
              updateField("next_of_kin_name", e.target.value)
            }
          />

        </div>

        <div>

          <label className="mb-2 block font-medium">
            Relationship *
          </label>

          <select
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.next_of_kin_relationship}
            onChange={(e) =>
              updateField(
                "next_of_kin_relationship",
                e.target.value
              )
            }
          >
            <option value="">Select Relationship</option>
            <option>Parent</option>
            <option>Spouse</option>
            <option>Child</option>
            <option>Sibling</option>
            <option>Guardian</option>
            <option>Friend</option>
            <option>Relative</option>
            <option>Other</option>
          </select>

        </div>

        <div>

          <label className="mb-2 block font-medium">
            Phone Number *
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            placeholder="+254..."
            value={form.next_of_kin_phone}
            onChange={(e) =>
              updateField("next_of_kin_phone", e.target.value)
            }
          />

        </div>

        <div>

          <label className="mb-2 block font-medium">
            Alternative Phone
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.next_of_kin_alternative_phone ?? ""}
            onChange={(e) =>
              updateField(
                "next_of_kin_alternative_phone",
                e.target.value
              )
            }
          />

        </div>

        <div className="md:col-span-2">

          <label className="mb-2 block font-medium">
            Physical Address
          </label>

          <textarea
            rows={4}
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.next_of_kin_address}
            onChange={(e) =>
              updateField(
                "next_of_kin_address",
                e.target.value
              )
            }
          />

        </div>

      </div>

      <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">

        <h3 className="font-semibold text-blue-700">
          Emergency Contact Notes
        </h3>

        <p className="mt-2 text-sm text-slate-600">
          This person will be contacted during emergencies, critical
          illness, surgical consent, or when the patient cannot make
          medical decisions.
        </p>

      </div>

    </div>
  );
}