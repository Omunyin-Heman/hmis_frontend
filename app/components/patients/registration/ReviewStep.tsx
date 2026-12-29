"use client";

interface Props {
  form: any;
}

export default function ReviewStep({ form }: Props) {
  const sections = [
    {
      title: "Personal Information",
      fields: [
        ["First Name", form.first_name],
        ["Middle Name", form.middle_name],
        ["Last Name", form.last_name],
        ["Gender", form.gender],
        ["Date of Birth", form.date_of_birth],
        ["National ID", form.national_id],
      ],
    },
    {
      title: "Contact Information",
      fields: [
        ["Phone Number", form.phone_number],
        ["Email", form.email],
        ["Address", form.address],
        ["County", form.county],
        ["Sub County", form.sub_county],
        ["Ward", form.ward],
      ],
    },
    {
      title: "Next of Kin",
      fields: [
        ["Name", form.next_of_kin_name],
        ["Relationship", form.next_of_kin_relationship],
        ["Phone", form.next_of_kin_phone],
        ["Address", form.next_of_kin_address],
      ],
    },
    {
      title: "Insurance",
      fields: [
        ["Provider", form.insurance_provider],
        ["Membership Number", form.insurance_number],
        ["Employer / Sponsor", form.employer],
        ["Scheme / Plan", form.insurance_scheme],
        ["Employer Number", form.employer_number],
        ["Policy Expiry", form.policy_expiry],
        ["Insurance Notes", form.insurance_notes],
      ],
    },
    {
      title: "Medical Information",
      fields: [
        ["Blood Group", form.blood_group],
        ["Rhesus Factor", form.rhesus_factor],
        ["Allergies", form.allergies],
        ["Chronic Conditions", form.chronic_conditions],
        ["Current Medications", form.current_medications],
        ["Surgical History", form.surgical_history],
        ["Family History", form.family_history],
        ["Clinical Notes", form.clinical_notes],
      ],
    },
  ];

  return (
    <div className="space-y-8">

      <div>

        <h2 className="text-3xl font-bold text-slate-800">
          Review Patient Registration
        </h2>

        <p className="mt-2 text-slate-500">
          Please review all information carefully before creating the patient
          record.
        </p>

      </div>

      {sections.map((section) => (
        <div
          key={section.title}
          className="rounded-2xl border border-slate-200 bg-white shadow-sm"
        >

          <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">

            <h3 className="text-lg font-semibold text-slate-800">
              {section.title}
            </h3>

          </div>

          <div className="grid gap-4 p-6 md:grid-cols-2">

            {section.fields.map(([label, value]) => (
              <div key={label}>

                <p className="text-sm font-medium text-slate-500">
                  {label}
                </p>

                <p className="mt-1 rounded-lg bg-slate-50 px-3 py-2 text-slate-800">
                  {value || (
                    <span className="italic text-slate-400">
                      Not Provided
                    </span>
                  )}
                </p>

              </div>
            ))}

          </div>

        </div>
      ))}

      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">

        <h3 className="text-lg font-semibold text-emerald-700">
          Registration Ready
        </h3>

        <p className="mt-2 text-sm text-slate-700">
          After clicking <strong>Create Patient</strong>, the system will:
        </p>

        <ul className="mt-4 list-disc space-y-2 pl-6 text-sm text-slate-700">
          <li>Create the Master Patient Index (MPI) record.</li>
          <li>Generate a unique Hospital Number.</li>
          <li>Create an Electronic Medical Record (EMR).</li>
          <li>Initialize the patient's clinical timeline.</li>
          <li>Prepare the patient for appointments and encounters.</li>
          <li>Enable laboratory, pharmacy, billing and insurance modules.</li>
          <li>Synchronize with the Enterprise Dashboard.</li>
        </ul>

      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">

        <h3 className="font-semibold text-amber-700">
          Important
        </h3>

        <p className="mt-2 text-sm text-slate-700">
          Ensure the patient's identity has been verified before submitting.
          Incorrect demographic information can affect clinical care,
          insurance processing, and legal documentation.
        </p>

      </div>

    </div>
  );
}