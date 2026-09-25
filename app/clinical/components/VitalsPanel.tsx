"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchWithAuth } from "../../lib/api";

import {
    Activity,
    Heart,
    Thermometer,
    Wind,
    Droplets,
    Weight,
    Ruler,
    Save,
    Loader2,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";

interface Props {
    encounterId: number;
}

interface Vitals {
    temperature: string;
    pulse_rate: string;
    respiratory_rate: string;
    systolic_bp: string;
    diastolic_bp: string;
    spo2: string;
    weight: string;
    height: string;
    blood_sugar: string;
    pain_score: string;
    chief_complaint: string;
    allergies: string;
    nurse_notes: string;
}

const EMPTY_VITALS: Vitals = {
    temperature: "",
    pulse_rate: "",
    respiratory_rate: "",
    systolic_bp: "",
    diastolic_bp: "",
    spo2: "",
    weight: "",
    height: "",
    blood_sugar: "",
    pain_score: "0",
    chief_complaint: "",
    allergies: "",
    nurse_notes: "",
};

export default function VitalsPanel({
    encounterId,
}: Props) {
    const [saving, setSaving] = useState(false);

    const [loading, setLoading] = useState(true);

    const [vitals, setVitals] =
        useState<Vitals>(EMPTY_VITALS);

    const [error, setError] =
        useState<string | null>(null);

    const [success, setSuccess] =
        useState<string | null>(null);

    /* ==========================================================
       LOAD EXISTING VITALS
    ========================================================== */

    useEffect(() => {
        if (!encounterId) {
            return;
        }

        let cancelled = false;

        async function loadVitals() {
            try {
                setLoading(true);
                setError(null);

                const data = await fetchWithAuth(
                    `/clinical/vitals/${encounterId}/`
                );

                if (cancelled) {
                    return;
                }

                if (!data) {
                    setVitals(EMPTY_VITALS);
                    return;
                }

                setVitals((prev) => ({
                    ...prev,
                    ...data,
                }));
            } catch (err) {
                if (cancelled) {
                    return;
                }

                console.error(
                    "Failed to load vitals:",
                    err
                );

                /*
                 * A 404 can simply mean that this encounter
                 * does not have vitals recorded yet.
                 *
                 * We therefore don't block the form.
                 */

                setVitals(EMPTY_VITALS);

                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load existing vitals."
                );
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadVitals();

        return () => {
            cancelled = true;
        };
    }, [encounterId]);

    /* ==========================================================
       BMI
    ========================================================== */

    const bmi = useMemo(() => {
        const weight = Number(vitals.weight);

        const heightMeters =
            Number(vitals.height) / 100;

        if (
            !weight ||
            !heightMeters ||
            weight <= 0 ||
            heightMeters <= 0
        ) {
            return "";
        }

        return (
            weight /
            (heightMeters * heightMeters)
        ).toFixed(2);
    }, [
        vitals.weight,
        vitals.height,
    ]);

    /* ==========================================================
       BMI CLASSIFICATION
    ========================================================== */

    const bmiCategory = useMemo(() => {
        if (!bmi) {
            return "-";
        }

        const value = Number(bmi);

        if (value < 18.5) {
            return "Underweight";
        }

        if (value < 25) {
            return "Normal";
        }

        if (value < 30) {
            return "Overweight";
        }

        return "Obese";
    }, [bmi]);

    /* ==========================================================
       BLOOD PRESSURE
    ========================================================== */

    const bloodPressure = useMemo(() => {
        return `${vitals.systolic_bp || "-"} / ${
            vitals.diastolic_bp || "-"
        }`;
    }, [
        vitals.systolic_bp,
        vitals.diastolic_bp,
    ]);

    /* ==========================================================
       UPDATE FIELD
    ========================================================== */

    function update(
        field: keyof Vitals,
        value: string
    ) {
        setVitals((prev) => ({
            ...prev,
            [field]: value,
        }));

        /*
         * Clear previous messages as soon as
         * the user starts editing again.
         */

        setError(null);
        setSuccess(null);
    }

    /* ==========================================================
       SAVE VITALS
    ========================================================== */

    async function saveVitals() {
        if (!encounterId) {
            setError(
                "A valid encounter ID is required."
            );

            return;
        }

        try {
            setSaving(true);

            setError(null);

            setSuccess(null);

            /*
             * Convert numeric fields to numbers where
             * values have been entered.
             */

            const payload = {
                encounter: encounterId,

                temperature:
                    vitals.temperature === ""
                        ? null
                        : Number(
                              vitals.temperature
                          ),

                pulse_rate:
                    vitals.pulse_rate === ""
                        ? null
                        : Number(
                              vitals.pulse_rate
                          ),

                respiratory_rate:
                    vitals.respiratory_rate === ""
                        ? null
                        : Number(
                              vitals.respiratory_rate
                          ),

                systolic_bp:
                    vitals.systolic_bp === ""
                        ? null
                        : Number(
                              vitals.systolic_bp
                          ),

                diastolic_bp:
                    vitals.diastolic_bp === ""
                        ? null
                        : Number(
                              vitals.diastolic_bp
                          ),

                spo2:
                    vitals.spo2 === ""
                        ? null
                        : Number(vitals.spo2),

                weight:
                    vitals.weight === ""
                        ? null
                        : Number(
                              vitals.weight
                          ),

                height:
                    vitals.height === ""
                        ? null
                        : Number(
                              vitals.height
                          ),

                blood_sugar:
                    vitals.blood_sugar === ""
                        ? null
                        : Number(
                              vitals.blood_sugar
                          ),

                pain_score:
                    vitals.pain_score === ""
                        ? null
                        : Number(
                              vitals.pain_score
                          ),

                chief_complaint:
                    vitals.chief_complaint,

                allergies:
                    vitals.allergies,

                nurse_notes:
                    vitals.nurse_notes,
            };

            const data = await fetchWithAuth(
                `/clinical/vitals/`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",
                    },

                    body: JSON.stringify(payload),
                }
            );

            /*
             * If backend returns the saved object,
             * update the UI with the returned values.
             */

            if (data) {
                setVitals((prev) => ({
                    ...prev,
                    ...data,
                }));
            }

            setSuccess(
                "Vital signs saved successfully."
            );
        } catch (err) {
            console.error(
                "Failed to save vitals:",
                err
            );

            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to save vital signs."
            );
        } finally {
            setSaving(false);
        }
    }

    /* ==========================================================
       LOADING STATE
    ========================================================== */

    if (loading) {
        return (
            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b p-6">

                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Vital Signs
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Nursing assessment and physiological observations.
                        </p>
                    </div>

                </div>

                <div className="flex min-h-[220px] items-center justify-center p-6">

                    <div className="text-center">

                        <Loader2
                            size={32}
                            className="mx-auto animate-spin text-blue-600"
                        />

                        <p className="mt-3 text-sm text-slate-500">
                            Loading vital signs...
                        </p>

                    </div>

                </div>

            </div>
        );
    }

    /* ==========================================================
       MAIN UI
    ========================================================== */

    return (
        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

            {/* ==================================================
                HEADER
            ================================================== */}

            <div className="border-b p-6">

                <div className="flex items-center justify-between gap-4">

                    <div>

                        <h2 className="text-xl font-bold text-slate-900">
                            Vital Signs
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Nursing assessment and physiological observations.
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={saveVitals}
                        disabled={saving}
                        className={`flex items-center gap-2 rounded-xl px-5 py-2.5 font-medium text-white transition ${
                            saving
                                ? "cursor-not-allowed bg-slate-400"
                                : "bg-blue-600 hover:bg-blue-700"
                        }`}
                    >

                        {saving ? (
                            <Loader2
                                size={18}
                                className="animate-spin"
                            />
                        ) : (
                            <Save size={18} />
                        )}

                        {saving
                            ? "Saving..."
                            : "Save Vitals"}

                    </button>

                </div>

            </div>

            {/* ==================================================
                ERROR MESSAGE
            ================================================== */}

            {error && (
                <div className="mx-6 mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">

                    <AlertCircle
                        size={20}
                        className="mt-0.5 shrink-0 text-red-600"
                    />

                    <div className="text-sm text-red-700">

                        <div className="font-semibold">
                            Unable to save/load vitals
                        </div>

                        <div className="mt-1">
                            {error}
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            setError(null)
                        }
                        className="ml-auto text-sm font-medium text-red-600 hover:text-red-800"
                    >
                        Dismiss
                    </button>

                </div>
            )}

            {/* ==================================================
                SUCCESS MESSAGE
            ================================================== */}

            {success && (
                <div className="mx-6 mt-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4">

                    <CheckCircle2
                        size={20}
                        className="text-green-600"
                    />

                    <span className="text-sm font-medium text-green-700">
                        {success}
                    </span>

                </div>
            )}

            {/* ==================================================
                VITAL INPUTS
            ================================================== */}

            <div className="grid gap-6 p-6 md:grid-cols-2 xl:grid-cols-4">

                <Field
                    icon={
                        <Thermometer size={18} />
                    }
                    label="Temperature °C"
                    type="number"
                    step="0.1"
                    value={
                        vitals.temperature
                    }
                    onChange={(value) =>
                        update(
                            "temperature",
                            value
                        )
                    }
                />

                <Field
                    icon={
                        <Heart size={18} />
                    }
                    label="Pulse Rate (bpm)"
                    type="number"
                    value={
                        vitals.pulse_rate
                    }
                    onChange={(value) =>
                        update(
                            "pulse_rate",
                            value
                        )
                    }
                />

                <Field
                    icon={
                        <Wind size={18} />
                    }
                    label="Respiratory Rate"
                    type="number"
                    value={
                        vitals.respiratory_rate
                    }
                    onChange={(value) =>
                        update(
                            "respiratory_rate",
                            value
                        )
                    }
                />

                <Field
                    icon={
                        <Droplets size={18} />
                    }
                    label="SpO₂ (%)"
                    type="number"
                    step="0.1"
                    value={vitals.spo2}
                    onChange={(value) =>
                        update(
                            "spo2",
                            value
                        )
                    }
                />

                <Field
                    icon={
                        <Activity size={18} />
                    }
                    label="Systolic BP (mmHg)"
                    type="number"
                    value={
                        vitals.systolic_bp
                    }
                    onChange={(value) =>
                        update(
                            "systolic_bp",
                            value
                        )
                    }
                />

                <Field
                    icon={
                        <Activity size={18} />
                    }
                    label="Diastolic BP (mmHg)"
                    type="number"
                    value={
                        vitals.diastolic_bp
                    }
                    onChange={(value) =>
                        update(
                            "diastolic_bp",
                            value
                        )
                    }
                />

                <Field
                    icon={
                        <Weight size={18} />
                    }
                    label="Weight (kg)"
                    type="number"
                    step="0.1"
                    value={vitals.weight}
                    onChange={(value) =>
                        update(
                            "weight",
                            value
                        )
                    }
                />

                <Field
                    icon={
                        <Ruler size={18} />
                    }
                    label="Height (cm)"
                    type="number"
                    step="0.1"
                    value={vitals.height}
                    onChange={(value) =>
                        update(
                            "height",
                            value
                        )
                    }
                />

            </div>

            {/* ==================================================
                ADDITIONAL NURSING INFORMATION
            ================================================== */}

            <div className="border-t p-6">

                <h3 className="mb-5 text-lg font-semibold text-slate-800">
                    Additional Assessment
                </h3>

                <div className="grid gap-6 md:grid-cols-2">

                    <Field
                        label="Blood Sugar"
                        type="number"
                        step="0.1"
                        value={
                            vitals.blood_sugar
                        }
                        onChange={(value) =>
                            update(
                                "blood_sugar",
                                value
                            )
                        }
                    />

                    <Field
                        label="Pain Score (0–10)"
                        type="number"
                        min="0"
                        max="10"
                        value={
                            vitals.pain_score
                        }
                        onChange={(value) =>
                            update(
                                "pain_score",
                                value
                            )
                        }
                    />

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-600">
                            Chief Complaint
                        </label>

                        <input
                            value={
                                vitals.chief_complaint
                            }
                            onChange={(e) =>
                                update(
                                    "chief_complaint",
                                    e.target.value
                                )
                            }
                            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            placeholder="Enter chief complaint..."
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-600">
                            Allergies
                        </label>

                        <input
                            value={
                                vitals.allergies
                            }
                            onChange={(e) =>
                                update(
                                    "allergies",
                                    e.target.value
                                )
                            }
                            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            placeholder="Known allergies..."
                        />
                    </div>

                </div>

                <div className="mt-6">

                    <label className="mb-2 block text-sm font-medium text-slate-600">
                        Nursing Notes
                    </label>

                    <textarea
                        rows={4}
                        value={
                            vitals.nurse_notes
                        }
                        onChange={(e) =>
                            update(
                                "nurse_notes",
                                e.target.value
                            )
                        }
                        className="w-full rounded-xl border border-slate-300 p-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        placeholder="Additional nursing observations..."
                    />

                </div>

            </div>

            {/* ==================================================
                CALCULATED SUMMARY
            ================================================== */}

            <div className="grid gap-6 border-t p-6 md:grid-cols-3">

                <Summary
                    title="BMI"
                    value={bmi || "-"}
                />

                <Summary
                    title="WHO Classification"
                    value={bmiCategory}
                />

                <Summary
                    title="Blood Pressure"
                    value={bloodPressure}
                />

            </div>

        </div>
    );
}

/* ============================================================
   FIELD COMPONENT
============================================================ */

interface FieldProps {
    icon?: React.ReactNode;
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
    step?: string;
    min?: string;
    max?: string;
}

function Field({
    icon,
    label,
    value,
    onChange,
    type = "text",
    step,
    min,
    max,
}: FieldProps) {
    return (
        <div>

            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-600">

                {icon}

                <span>
                    {label}
                </span>

            </div>

            <input
                type={type}
                step={step}
                min={min}
                max={max}
                value={value ?? ""}
                onChange={(e) =>
                    onChange(
                        e.target.value
                    )
                }
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

        </div>
    );
}

/* ============================================================
   SUMMARY COMPONENT
============================================================ */

interface SummaryProps {
    title: string;
    value: string;
}

function Summary({
    title,
    value,
}: SummaryProps) {
    return (
        <div className="rounded-xl bg-slate-50 p-4">

            <div className="text-sm text-slate-500">
                {title}
            </div>

            <div className="mt-2 text-xl font-bold text-slate-900">
                {value}
            </div>

        </div>
    );
}