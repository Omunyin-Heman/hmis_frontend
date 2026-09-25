"use client";

interface Props {
  form: any;
  updateField: (name: string, value: string) => void;
}

export default function InsuranceStep({
  form,
  updateField,
}: Props) {
  return (
    <div className="space-y-8">

      <div>

        <h2 className="text-3xl font-bold text-slate-800">
          Insurance Information
        </h2>

        <p className="mt-2 text-slate-500">
          Record the patient's insurance coverage and billing information.
        </p>

      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

        <div>

          <label className="mb-2 block font-medium">
            Insurance Provider
          </label>

          <select
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.insurance_provider}
            onChange={(e) =>
              updateField("insurance_provider", e.target.value)
            }
          >
            <option value="">Self Pay</option>
            <option>SHA</option>
            <option>NHIF Legacy</option>
            <option>Britam</option>
            <option>Jubilee</option>
            <option>AAR</option>
            <option>APA</option>
            <option>Madison</option>
            <option>CIC</option>
            <option>Other</option>
          </select>

        </div>

        <div>

          <label className="mb-2 block font-medium">
            Membership Number
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.insurance_number}
            onChange={(e) =>
              updateField("insurance_number", e.target.value)
            }
          />

        </div>

        <div>

          <label className="mb-2 block font-medium">
            Scheme / Plan
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.insurance_scheme}
            onChange={(e) =>
              updateField("insurance_scheme", e.target.value)
            }
          />

        </div>

        <div>

          <label className="mb-2 block font-medium">
            Employer / Sponsor
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.employer}
            onChange={(e) =>
              updateField("employer", e.target.value)
            }
          />

        </div>

        <div>

          <label className="mb-2 block font-medium">
            Employer Number
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.employer_number}
            onChange={(e) =>
              updateField("employer_number", e.target.value)
            }
          />

        </div>

        <div>

          <label className="mb-2 block font-medium">
            Policy Expiry
          </label>

          <input
            type="date"
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.policy_expiry}
            onChange={(e) =>
              updateField("policy_expiry", e.target.value)
            }
          />

        </div>

        <div className="xl:col-span-3">

          <label className="mb-2 block font-medium">
            Insurance Notes
          </label>

          <textarea
            rows={4}
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.insurance_notes}
            onChange={(e) =>
              updateField("insurance_notes", e.target.value)
            }
          />

        </div>

      </div>

      <div className="rounded-2xl border border-green-200 bg-green-50 p-5">

        <h3 className="font-semibold text-green-700">
          Enterprise HMIS Integration
        </h3>

        <ul className="mt-3 space-y-2 text-sm text-slate-700">

          <li>✓ SHA eligibility verification</li>

          <li>✓ Claim pre-authorization</li>

          <li>✓ Benefits validation</li>

          <li>✓ Corporate account billing</li>

          <li>✓ Insurance utilization tracking</li>

        </ul>

      </div>

    </div>
  );
}