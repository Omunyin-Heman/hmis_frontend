"use client";

import RegistrationWizard from "@/app/components/patients/registration/RegistrationWizard";

export default function RegisterPatientPage() {
  return (
    <div className="space-y-8">

      <div>

        <h1 className="text-4xl font-bold text-slate-800">
          Enterprise Patient Registration
        </h1>

        <p className="mt-2 text-slate-500">
          Register a new patient into the Hospital Management Information System.
        </p>

      </div>

      <RegistrationWizard />

    </div>
  );
}