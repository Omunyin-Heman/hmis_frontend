"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import { createVital } from "@/app/lib/api";

export default function TriagePage() {
  const params = useSearchParams();

  const encounter = Number(params.get("encounter"));

  const [saving, setSaving] = useState(false);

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
    setForm((prev) => ({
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

      await createVital({
        encounter,
        ...form,
        bmi,
      });

      alert("Vitals saved successfully.");
    } catch (error) {
      console.error(error);

      alert("Unable to save vitals.");
    } finally {
      setSaving(false);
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

      </div>

    </div>
  );
}