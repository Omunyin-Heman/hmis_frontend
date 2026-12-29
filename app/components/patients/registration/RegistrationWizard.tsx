"use client";

import { useState } from "react";

import { createPatient } from "@/app/lib/api";

import RegistrationStepper from "./RegistrationStepper";

import PersonalInformationStep from "./PersonalInformationStep";
import ContactInformationStep from "./ContactInformationStep";
import NextOfKinStep from "./NextOfKinStep";
import InsuranceStep from "./InsuranceStep";
import MedicalInformationStep from "./MedicalInformationStep";
import ReviewStep from "./ReviewStep";

const steps = [
  "Personal",
  "Contact",
  "Next of Kin",
  "Insurance",
  "Medical",
  "Review",
];

export default function RegistrationWizard() {
  const [currentStep, setCurrentStep] = useState(0);

  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    // Personal
    first_name: "",
    middle_name: "",
    last_name: "",
    gender: "",
    date_of_birth: "",
    national_id: "",
    passport_number: "",
    marital_status: "",
    occupation: "",

    // Contact
    phone_number: "",
    alternative_phone: "",
    email: "",
    county: "",
    sub_county: "",
    ward: "",
    village: "",
    address: "",

    // Next of Kin
    next_of_kin_name: "",
    next_of_kin_relationship: "",
    next_of_kin_phone: "",
    next_of_kin_address: "",

    // Insurance
    insurance_type: "",
    insurance_number: "",
    insurance_provider: "",
    insurance_scheme: "",
    employer: "",
    employer_number: "",
    policy_expiry: "",
    insurance_notes: "",

    // Medical
    blood_group: "",
    allergies: "",
    chronic_conditions: "",
    rhesus_factor: "",
    current_medications: "",
    family_history: "",
    surgical_history: "",
    clinical_notes: "",
    disability: "",
    alerts: "",
  });

  function updateField(name: string, value: string) {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function nextStep() {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  }

  function previousStep() {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  }

  async function submitPatient() {
    if (!form.national_id.trim()) {
      setCurrentStep(0);
      alert("National ID is required. Please enter it in Personal Information.");
      return;
    }

    try {
      setSaving(true);

      await createPatient({
        ...form,
        phone: form.phone_number,
        gender: ({ Male: "M", Female: "F", Other: "O" } as Record<string, string>)[form.gender] ?? form.gender,
      });

      alert("Patient registered successfully.");

      setCurrentStep(0);

      setForm({
        first_name: "",
        middle_name: "",
        last_name: "",
        gender: "",
        date_of_birth: "",
        national_id: "",
        passport_number: "",
        marital_status: "",
        occupation: "",

        phone_number: "",
        alternative_phone: "",
        email: "",
        county: "",
        sub_county: "",
        ward: "",
        village: "",
        address: "",

        next_of_kin_name: "",
        next_of_kin_relationship: "",
        next_of_kin_phone: "",
        next_of_kin_address: "",

        insurance_type: "",
        insurance_number: "",
        insurance_provider: "",
        insurance_scheme: "",
        employer: "",
        employer_number: "",
        policy_expiry: "",
        insurance_notes: "",

        blood_group: "",
        allergies: "",
        chronic_conditions: "",
        rhesus_factor: "",
        current_medications: "",
        family_history: "",
        surgical_history: "",
        clinical_notes: "",
        disability: "",
        alerts: "",
      });
    } catch (error) {
      console.error(error);
      alert("Failed to register patient.");
    } finally {
      setSaving(false);
    }
  }

  function renderStep() {
    switch (currentStep) {
      case 0:
        return (
          <PersonalInformationStep
            form={form}
            updateField={updateField}
          />
        );

      case 1:
        return (
          <ContactInformationStep
            form={form}
            updateField={updateField}
          />
        );

      case 2:
        return (
          <NextOfKinStep
            form={form}
            updateField={updateField}
          />
        );

      case 3:
        return (
          <InsuranceStep
            form={form}
            updateField={updateField}
          />
        );

      case 4:
        return (
          <MedicalInformationStep
            form={form}
            updateField={updateField}
          />
        );

      case 5:
        return <ReviewStep form={form} />;

      default:
        return null;
    }
  }

  return (
    <div className="space-y-8">

      <RegistrationStepper
        steps={steps}
        currentStep={currentStep}
      />

      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-8">

        {renderStep()}

      </div>

      <div className="flex items-center justify-between">

        <button
          onClick={previousStep}
          disabled={currentStep === 0}
          className="rounded-xl border border-slate-300 px-6 py-3 disabled:opacity-50"
        >
          Previous
        </button>

        {currentStep === steps.length - 1 ? (
          <button
            onClick={submitPatient}
            disabled={saving}
            className="rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Registering..." : "Register Patient"}
          </button>
        ) : (
          <button
            onClick={nextStep}
            className="rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Next
          </button>
        )}

      </div>

    </div>
  );
}
