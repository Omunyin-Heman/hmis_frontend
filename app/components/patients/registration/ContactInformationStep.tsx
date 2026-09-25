"use client";

interface Props {
  form: any;
  updateField: (name: string, value: string) => void;
}

export default function ContactInformationStep({
  form,
  updateField,
}: Props) {
  return (
    <div className="space-y-8">

      <div>

        <h2 className="text-3xl font-bold text-slate-800">
          Contact Information
        </h2>

        <p className="mt-2 text-slate-500">
          Capture the patient's contact details and residential address.
        </p>

      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

        <div>
          <label className="mb-2 block font-medium">
            Phone Number *
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            placeholder="+254..."
            value={form.phone_number}
            onChange={(e) =>
              updateField("phone_number", e.target.value)
            }
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Alternative Phone
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.alternative_phone}
            onChange={(e) =>
              updateField("alternative_phone", e.target.value)
            }
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Email Address
          </label>

          <input
            type="email"
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.email}
            onChange={(e) =>
              updateField("email", e.target.value)
            }
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            County
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.county}
            onChange={(e) =>
              updateField("county", e.target.value)
            }
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Sub County
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.sub_county}
            onChange={(e) =>
              updateField("sub_county", e.target.value)
            }
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Ward
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.ward}
            onChange={(e) =>
              updateField("ward", e.target.value)
            }
          />
        </div>

        <div className="xl:col-span-3">

          <label className="mb-2 block font-medium">
            Village / Estate
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.village}
            onChange={(e) =>
              updateField("village", e.target.value)
            }
          />

        </div>

        <div className="xl:col-span-3">

          <label className="mb-2 block font-medium">
            Physical Address
          </label>

          <textarea
            rows={4}
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.address}
            onChange={(e) =>
              updateField("address", e.target.value)
            }
          />

        </div>

      </div>

    </div>
  );
}