"use client";

interface Props {
  form: any;
  updateField: (name: string, value: string) => void;
}

export default function PersonalInformationStep({
  form,
  updateField,
}: Props) {
  return (
    <div className="space-y-8">

      <div>

        <h2 className="text-3xl font-bold text-slate-800">
          Personal Information
        </h2>

        <p className="mt-2 text-slate-500">
          Basic demographic information about the patient.
        </p>

      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

        <div>
          <label className="mb-2 block font-medium">
            First Name *
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.first_name}
            onChange={(e) =>
              updateField("first_name", e.target.value)
            }
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Middle Name
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.middle_name}
            onChange={(e) =>
              updateField("middle_name", e.target.value)
            }
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Last Name *
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.last_name}
            onChange={(e) =>
              updateField("last_name", e.target.value)
            }
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Gender *
          </label>

          <select
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.gender}
            onChange={(e) =>
              updateField("gender", e.target.value)
            }
          >
            <option value="">Select Gender</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Date of Birth *
          </label>

          <input
            type="date"
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.date_of_birth}
            onChange={(e) =>
              updateField("date_of_birth", e.target.value)
            }
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            National ID *
          </label>

          <input
            required aria-required="true" className="w-full rounded-xl border border-slate-300 p-3"
            value={form.national_id}
            onChange={(e) =>
              updateField("national_id", e.target.value)
            }
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Passport Number
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.passport_number}
            onChange={(e) =>
              updateField("passport_number", e.target.value)
            }
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Marital Status
          </label>

          <select
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.marital_status}
            onChange={(e) =>
              updateField("marital_status", e.target.value)
            }
          >
            <option value="">Select</option>
            <option>Single</option>
            <option>Married</option>
            <option>Divorced</option>
            <option>Widowed</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Occupation
          </label>

          <input
            className="w-full rounded-xl border border-slate-300 p-3"
            value={form.occupation}
            onChange={(e) =>
              updateField("occupation", e.target.value)
            }
          />
        </div>

      </div>

    </div>
  );
}