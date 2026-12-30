"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import {
  createVital,
  createNursingAssessment,
  getNursingAssessment,
  updateNursingAssessment,
  getActiveDoctors,
  assignEncounterDoctor,
  type ActiveDoctor,
} from "@/app/lib/api";

export default function TriagePage() {
  const params = useSearchParams();

  const encounter = Number(params.get("encounter"));
  const hasValidEncounter = Number.isInteger(encounter) && encounter > 0;

  const [saving, setSaving] = useState(false);
  const [savingAssessment, setSavingAssessment] = useState(false);
  const [assessmentSaved, setAssessmentSaved] = useState(false);
  const [assessmentId, setAssessmentId] = useState<number | null>(null);
  const [assessmentLoadingState, setAssessmentLoadingState] = useState(true);
  const [assessmentLoadErrorState, setAssessmentLoadErrorState] = useState("");
  const assessmentLoading = hasValidEncounter && assessmentLoadingState;

  const assessmentLoadError = !hasValidEncounter
    ? "A valid encounter is required."
    : assessmentLoadErrorState;
  const [vitalsSaved, setVitalsSaved] = useState(false);

  const [doctors, setDoctors] = useState<ActiveDoctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [doctorError, setDoctorError] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [assigningDoctor, setAssigningDoctor] = useState(false);
  const [assignmentSaved, setAssignmentSaved] = useState(false);

  const [assessment, setAssessment] = useState({
    general_appearance: "",
    consciousness: "",
    mobility: "",
    hydration: "",
    nutrition_status: "",
    fall_risk: false,
    pressure_ulcer_risk: false,
    infection_risk: false,
  });

  useEffect(() => {
    let mounted = true;

    async function loadDoctors() {
      try {
        setLoadingDoctors(true);
        setDoctorError("");

        const result = await getActiveDoctors();

        if (mounted) {
          setDoctors(Array.isArray(result) ? result : []);
        }
      } catch (error) {
        console.error(error);
        if (mounted) {
          setDoctorError(
            error instanceof Error
              ? error.message
              : "Unable to load active doctors."
          );
        }
      } finally {
        if (mounted) setLoadingDoctors(false);
      }
    }

    if (Number.isInteger(encounter) && encounter > 0) {
      loadDoctors();
    }

    return () => {
      mounted = false;
    };
    }, [hasValidEncounter, encounter]);

  useEffect(() => {
    let mounted = true;

    async function loadNursingAssessment() {
      try {
        setAssessmentLoadingState(true);
        setAssessmentLoadErrorState("");

        const result = await getNursingAssessment(encounter);

        if (!mounted) return;

        const existing = result?.assessment;

        if (existing) {
          setAssessmentId(existing.id);
          setAssessment({
            general_appearance: existing.general_appearance ?? "",
            consciousness: existing.consciousness ?? "",
            mobility: existing.mobility ?? "",
            hydration: existing.hydration ?? "",
            nutrition_status: existing.nutrition_status ?? "",
            fall_risk: Boolean(existing.fall_risk),
            pressure_ulcer_risk: Boolean(existing.pressure_ulcer_risk),
            infection_risk: Boolean(existing.infection_risk),
          });
          setAssessmentSaved(true);
        } else {
          setAssessmentId(null);
          setAssessmentSaved(false);
        }
      } catch (error) {
        console.error(error);
        if (mounted) {
          setAssessmentLoadErrorState(
            error instanceof Error
              ? error.message
              : "Unable to check for an existing nursing assessment."
          );
        }
      } finally {
        if (mounted) setAssessmentLoadingState(false);
      }
    }

    if (hasValidEncounter) {
      loadNursingAssessment();
    }

    return () => {
      mounted = false;
    };
    }, [hasValidEncounter, encounter]);

  const [form, setForm] = useState({
    weight: "",
    height: "",
    temperature: "",
    systolic_bp: "",
    diastolic_bp: "",
    pulse: "",
    respiratory_rate: "",
    oxygen_saturation: "",
    blood_sugar: "",
    pain_score: "",
    chief_complaint: "",
    allergies: "",
    nurse_notes: "",
  });

  function update(field: string, value: string) {
    setVitalsSaved(false);
    setAssignmentSaved(false);
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function updateAssessment<K extends keyof typeof assessment>(
    field: K,
    value: (typeof assessment)[K]
  ) {
    setAssessmentSaved(false);
    setAssignmentSaved(false);
    setAssessment((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  /* ===========================
      BMI
  =========================== */

  const bmi = useMemo(() => {
    const weight = Number(form.weight);
    const height = Number(form.height);

    if (!weight || !height) return "";

    const h = height / 100;

    return (weight / (h * h)).toFixed(1);
  }, [form.weight, form.height]);

  /* ===========================
      TRIAGE COLOUR
  =========================== */

  const triageColour = useMemo(() => {
    const spo2 = Number(form.oxygen_saturation);
    const temp = Number(form.temperature);
    const pulse = Number(form.pulse);

    if (spo2 && spo2 < 90) return "RED";

    if (temp >= 39.5) return "ORANGE";

    if (pulse >= 130) return "ORANGE";

    if (temp >= 38) return "YELLOW";

    return "GREEN";
  }, [
    form.temperature,
    form.oxygen_saturation,
    form.pulse,
  ]);

  /* ===========================
      ALERTS
  =========================== */

  const alerts = useMemo(() => {
    const list: string[] = [];

    if (Number(form.temperature) >= 39)
      list.push("High Fever");

    if (
      Number(form.oxygen_saturation) > 0 &&
      Number(form.oxygen_saturation) < 92
    )
      list.push("Possible Hypoxia");

    if (Number(form.systolic_bp) >= 180)
      list.push("Hypertensive Crisis");

    if (Number(form.pulse) >= 140)
      list.push("Severe Tachycardia");

    if (
      Number(form.pulse) > 0 &&
      Number(form.pulse) <= 40
    )
      list.push("Severe Bradycardia");

    if (Number(form.blood_sugar) >= 11)
      list.push("Hyperglycaemia");

    if (
      Number(form.blood_sugar) > 0 &&
      Number(form.blood_sugar) <= 3
    )
      list.push("Hypoglycaemia");

    return list;
  }, [form]);

  /* ===========================
      SAVE
  =========================== */

  async function saveVitals() {
    try {
      setSaving(true);

      const { pulse, oxygen_saturation, ...vitalFields } = form;

      await createVital({
        encounter,
        ...vitalFields,
        pulse_rate: pulse,
        spo2: oxygen_saturation,
        bmi,
      });

      setVitalsSaved(true);
      setAssignmentSaved(false);
      alert("Vitals saved successfully.");
    } catch (error) {
      console.error(error);

      alert("Unable to save vitals.");
    } finally {
      setSaving(false);
    }
  }


  async function saveNursingAssessment() {
    if (!Number.isInteger(encounter) || encounter <= 0) {
      alert("A valid encounter is required before saving the assessment.");
      return;
    }

    if (assessmentLoading) {
      alert("Please wait while the existing nursing assessment is checked.");
      return;
    }

    if (assessmentLoadError) {
      alert("The existing assessment could not be checked. Please resolve the loading error before saving to avoid creating a duplicate.");
      return;
    }

    try {
      setSavingAssessment(true);

      const payload = {
        encounter,
        ...assessment,
        triage_category: triageColour,
      };

      const saved = assessmentId
        ? await updateNursingAssessment(encounter, payload)
        : await createNursingAssessment(payload);

      if (saved?.id) {
        setAssessmentId(saved.id);
      }

      setAssessmentSaved(true);
      setAssignmentSaved(false);
      alert(
        assessmentId
          ? "Nursing assessment updated successfully."
          : "Nursing assessment saved successfully."
      );
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : "Unable to save nursing assessment."
      );
    } finally {
      setSavingAssessment(false);
    }
  }

  async function assignDoctor() {
    if (!Number.isInteger(encounter) || encounter <= 0) {
      alert("A valid encounter is required before assigning a doctor.");
      return;
    }

    if (!vitalsSaved || !assessmentSaved) {
      alert("Save the triage vitals and nursing assessment before assigning the doctor.");
      return;
    }

    const doctorId = Number(selectedDoctor);
    if (!Number.isInteger(doctorId) || doctorId <= 0) {
      alert("Please select an active doctor.");
      return;
    }

    try {
      setAssigningDoctor(true);
      await assignEncounterDoctor(encounter, doctorId);
      setAssignmentSaved(true);
      alert("Patient successfully assigned to the selected doctor.");
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : "Unable to assign the doctor."
      );
    } finally {
      setAssigningDoctor(false);
    }
  }

  return (
    <div className="space-y-6">

      <h1 className="text-3xl font-bold">
        Patient Triage
      </h1>

      {/* SUMMARY */}

      <div className="grid md:grid-cols-3 gap-5">

        {/* BMI */}

        <div className="bg-blue-50 border rounded-xl p-5">

          <h2 className="font-semibold">
            BMI
          </h2>

          <p className="text-4xl font-bold mt-3">
            {bmi || "--"}
          </p>

          <div className="mt-3">

            {bmi && Number(bmi) < 18.5 && (
              <span className="text-blue-600 font-medium">
                Underweight
              </span>
            )}

            {bmi &&
              Number(bmi) >= 18.5 &&
              Number(bmi) < 25 && (
                <span className="text-green-600 font-medium">
                  Normal
                </span>
              )}

            {bmi &&
              Number(bmi) >= 25 &&
              Number(bmi) < 30 && (
                <span className="text-yellow-600 font-medium">
                  Overweight
                </span>
              )}

            {bmi &&
              Number(bmi) >= 30 && (
                <span className="text-red-600 font-medium">
                  Obese
                </span>
              )}

          </div>

        </div>

        {/* TRIAGE */}

        <div
          className={`rounded-xl text-white p-5 text-center
          ${
            triageColour === "RED"
              ? "bg-red-600"
              : triageColour === "ORANGE"
              ? "bg-orange-500"
              : triageColour === "YELLOW"
              ? "bg-yellow-500"
              : "bg-green-600"
          }`}
        >

          <h2 className="font-semibold">
            TRIAGE
          </h2>

          <p className="text-5xl font-bold mt-4">
            {triageColour}
          </p>

        </div>

        {/* ALERTS */}

        <div className="border rounded-xl p-5">

          <h2 className="font-semibold mb-3">
            Clinical Alerts
          </h2>

          {alerts.length === 0 ? (
            <p className="text-green-600">
              No alerts
            </p>
          ) : (
            alerts.map((alert) => (
              <div
                key={alert}
                className="mb-2 rounded-lg border border-red-200 bg-red-50 p-2 text-red-700"
              >
                ⚠ {alert}
              </div>
            ))
          )}

        </div>

      </div>

      {/* FORM */}

      <div className="bg-white rounded-xl shadow p-6">

        <div className="grid md:grid-cols-2 gap-4">

          <input className="border rounded-lg p-3" placeholder="Weight (kg)" value={form.weight} onChange={(e)=>update("weight",e.target.value)} />
          <input className="border rounded-lg p-3" placeholder="Height (cm)" value={form.height} onChange={(e)=>update("height",e.target.value)} />
          <input className="border rounded-lg p-3" placeholder="Temperature (°C)" value={form.temperature} onChange={(e)=>update("temperature",e.target.value)} />
          <input className="border rounded-lg p-3" placeholder="Pulse (bpm)" value={form.pulse} onChange={(e)=>update("pulse",e.target.value)} />
          <input className="border rounded-lg p-3" placeholder="Systolic BP" value={form.systolic_bp} onChange={(e)=>update("systolic_bp",e.target.value)} />
          <input className="border rounded-lg p-3" placeholder="Diastolic BP" value={form.diastolic_bp} onChange={(e)=>update("diastolic_bp",e.target.value)} />
          <input className="border rounded-lg p-3" placeholder="Respiratory Rate" value={form.respiratory_rate} onChange={(e)=>update("respiratory_rate",e.target.value)} />
          <input className="border rounded-lg p-3" placeholder="SpO₂ (%)" value={form.oxygen_saturation} onChange={(e)=>update("oxygen_saturation",e.target.value)} />
          <input className="border rounded-lg p-3" placeholder="Blood Sugar (mmol/L)" value={form.blood_sugar} onChange={(e)=>update("blood_sugar",e.target.value)} />
          <input className="border rounded-lg p-3" placeholder="Pain Score (0-10)" value={form.pain_score} onChange={(e)=>update("pain_score",e.target.value)} />

        </div>

        <textarea
          className="w-full mt-4 border rounded-lg p-3"
          placeholder="Chief Complaint"
          value={form.chief_complaint}
          onChange={(e)=>update("chief_complaint",e.target.value)}
        />

        <textarea
          className="w-full mt-4 border rounded-lg p-3"
          placeholder="Allergies"
          value={form.allergies}
          onChange={(e)=>update("allergies",e.target.value)}
        />

        <textarea
          className="w-full mt-4 border rounded-lg p-3"
          placeholder="Nurse Notes"
          value={form.nurse_notes}
          onChange={(e)=>update("nurse_notes",e.target.value)}
        />

        <button
          onClick={saveVitals}
          disabled={saving}
          className="mt-6 rounded-lg bg-blue-700 px-6 py-3 text-white hover:bg-blue-800 disabled:bg-gray-400"
        >
          {saving ? "Saving..." : "Save Vitals"}
        </button>

        <div className="mt-8 border-t pt-6 space-y-4">
          <h2 className="text-xl font-semibold">
            Nursing Assessment
          </h2>

          <textarea
            className="w-full border rounded-lg p-3"
            placeholder="General Appearance"
            value={assessment.general_appearance}
            onChange={(e) => updateAssessment("general_appearance", e.target.value)}
          />

          <div className="grid md:grid-cols-2 gap-4">
            <input
              className="border rounded-lg p-3"
              placeholder="Consciousness"
              value={assessment.consciousness}
              onChange={(e) => updateAssessment("consciousness", e.target.value)}
            />
            <input
              className="border rounded-lg p-3"
              placeholder="Mobility"
              value={assessment.mobility}
              onChange={(e) => updateAssessment("mobility", e.target.value)}
            />
            <input
              className="border rounded-lg p-3"
              placeholder="Hydration"
              value={assessment.hydration}
              onChange={(e) => updateAssessment("hydration", e.target.value)}
            />
            <input
              className="border rounded-lg p-3"
              placeholder="Nutrition Status"
              value={assessment.nutrition_status}
              onChange={(e) => updateAssessment("nutrition_status", e.target.value)}
            />
          </div>

          <div className="grid md:grid-cols-3 gap-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={assessment.fall_risk}
                onChange={(e) => updateAssessment("fall_risk", e.target.checked)}
              />
              Fall risk
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={assessment.pressure_ulcer_risk}
                onChange={(e) => updateAssessment("pressure_ulcer_risk", e.target.checked)}
              />
              Pressure ulcer risk
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={assessment.infection_risk}
                onChange={(e) => updateAssessment("infection_risk", e.target.checked)}
              />
              Infection risk
            </label>
          </div>

          <button
            onClick={saveNursingAssessment}
            disabled={savingAssessment || assessmentSaved}
            className="rounded-lg bg-green-700 px-6 py-3 text-white hover:bg-green-800 disabled:bg-gray-400"
          >
            {assessmentSaved
              ? "Assessment Saved"
              : savingAssessment
              ? "Saving Assessment..."
              : "Save Nursing Assessment"}
          </button>

          <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-5 space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-blue-950">
                Assign Patient to Doctor
              </h2>
              <p className="text-sm text-blue-900">
                Save the triage vitals and nursing assessment before assigning
                this patient to a doctor.
              </p>
            </div>

            {loadingDoctors && (
              <p className="text-sm text-gray-600">Loading active doctors...</p>
            )}

            {doctorError && (
              <p className="text-sm text-red-700">{doctorError}</p>
            )}

            <select
              value={selectedDoctor}
              onChange={(e) => {
                setSelectedDoctor(e.target.value);
                setAssignmentSaved(false);
              }}
              disabled={loadingDoctors || assigningDoctor}
              className="w-full rounded-lg border bg-white p-3"
            >
              <option value="">Select an active doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.display_name || `${doctor.first_name} ${doctor.last_name}`.trim() || doctor.email}
                </option>
              ))}
            </select>

            {!loadingDoctors && !doctorError && doctors.length === 0 && (
              <p className="text-sm text-amber-800">
                No active doctors are available for your facility.
              </p>
            )}

            <p className="text-sm text-gray-700">
              Vitals: {vitalsSaved ? "Saved" : "Not yet saved"} ? Nursing
              assessment: {assessmentSaved ? "Saved" : "Not yet saved"}
            </p>

            <button
              type="button"
              onClick={assignDoctor}
              disabled={
                assigningDoctor ||
                !vitalsSaved ||
                !assessmentSaved ||
                !selectedDoctor ||
                loadingDoctors ||
                doctors.length === 0
              }
              className="rounded-lg bg-blue-700 px-6 py-3 text-white hover:bg-blue-800 disabled:bg-gray-400"
            >
              {assigningDoctor
                ? "Assigning Doctor..."
                : assignmentSaved
                ? "Reassign to Selected Doctor"
                : "Assign to Doctor"}
            </button>

            {assignmentSaved && (
              <p className="text-sm font-medium text-green-800">
                Doctor assignment saved.
              </p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}