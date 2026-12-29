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
    Loader2,
    AlertCircle,
    ClipboardList,
    UserRound,
    Clock,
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
    recorded_by: string;
    recorded_by_name: string;
    recorded_at: string;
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
    pain_score: "",
    chief_complaint: "",
    allergies: "",
    nurse_notes: "",
    recorded_by: "",
    recorded_by_name: "",
    recorded_at: "",
};

export default function VitalsPanel({ encounterId }: Props) {
    const [loading, setLoading] = useState(true);
    const [vitals, setVitals] = useState<Vitals>(EMPTY_VITALS);
    const [hasRecord, setHasRecord] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!encounterId) {
            setLoading(false);
            setError("A valid encounter ID is required.");
            return;
        }

        let cancelled = false;

        async function loadVitals() {
            try {
                setLoading(true);
                setError(null);

                const data = await fetchWithAuth(
                    `/clinical/vitals/${encounterId}/`
                ) as Record<string, unknown> | null;

                if (cancelled) return;

                if (!data || data.message === "No vitals recorded") {
                    setVitals(EMPTY_VITALS);
                    setHasRecord(false);
                    return;
                }

                const toText = (value: unknown) =>
                    value === null || value === undefined ? "" : String(value);

                setVitals({
                    temperature: toText(data.temperature),
                    pulse_rate: toText(data.pulse_rate),
                    respiratory_rate: toText(data.respiratory_rate),
                    systolic_bp: toText(data.systolic_bp),
                    diastolic_bp: toText(data.diastolic_bp),
                    spo2: toText(data.spo2),
                    weight: toText(data.weight),
                    height: toText(data.height),
                    blood_sugar: toText(data.blood_sugar),
                    pain_score: toText(data.pain_score),
                    chief_complaint: toText(data.chief_complaint),
                    allergies: toText(data.allergies),
                    nurse_notes: toText(data.nurse_notes),
                    recorded_by: toText(data.recorded_by),
                    recorded_by_name: toText(data.recorded_by_name),
                    recorded_at: toText(data.recorded_at),
                });

                setHasRecord(true);
            } catch (err) {
                if (cancelled) return;

                setVitals(EMPTY_VITALS);
                setHasRecord(false);
                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load recorded observations."
                );
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        loadVitals();

        return () => {
            cancelled = true;
        };
    }, [encounterId]);

    const bmi = useMemo(() => {
        const weight = Number(vitals.weight);
        const heightMeters = Number(vitals.height) / 100;

        if (!weight || !heightMeters || weight <= 0 || heightMeters <= 0) {
            return "";
        }

        return (weight / (heightMeters * heightMeters)).toFixed(2);
    }, [vitals.weight, vitals.height]);

    const bmiCategory = useMemo(() => {
        if (!bmi) return "-";

        const value = Number(bmi);

        if (value < 18.5) return "Underweight";
        if (value < 25) return "Normal";
        if (value < 30) return "Overweight";
        return "Obese";
    }, [bmi]);

    const bloodPressure = `${vitals.systolic_bp || "-"} / ${
        vitals.diastolic_bp || "-"
    }`;

    const recordedAtLabel = useMemo(() => {
        if (!vitals.recorded_at) return "Not available";

        const date = new Date(vitals.recorded_at);

        if (Number.isNaN(date.getTime())) return vitals.recorded_at;

        return date.toLocaleString();
    }, [vitals.recorded_at]);

    if (loading) {
        return (
            <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b p-6">
                    <h2 className="text-xl font-bold text-slate-900">
                        Triage Vital Signs
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Read-only nursing observations.
                    </p>
                </div>
                <div className="flex min-h-[180px] items-center justify-center p-6">
                    <div className="text-center">
                        <Loader2
                            size={30}
                            className="mx-auto animate-spin text-blue-600"
                        />
                        <p className="mt-3 text-sm text-slate-500">
                            Loading recorded observations...
                        </p>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Triage Vital Signs
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Nursing assessment and physiological observations.
                            These records are read-only during doctor consultation.
                        </p>
                    </div>

                    <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800">
                        <ClipboardList size={15} />
                        Read-only triage record
                    </span>
                </div>
            </div>

            {error && (
                <div className="mx-6 mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                    <AlertCircle
                        size={20}
                        className="mt-0.5 shrink-0 text-red-600"
                    />
                    <div className="text-sm text-red-700">
                        <p className="font-semibold">
                            Unable to load triage observations
                        </p>
                        <p className="mt-1">{error}</p>
                    </div>
                </div>
            )}

            {!error && !hasRecord && (
                <div className="m-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
                    <p className="font-medium text-slate-700">
                        No triage observations have been recorded for this encounter.
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        The nurse can record observations from the separate triage workspace.
                    </p>
                </div>
            )}

            {hasRecord && (
                <>
                    <div className="grid gap-4 border-b p-6 sm:grid-cols-2">
                        <Metadata
                            icon={<UserRound size={17} />}
                            label="Recorded by"
                            value={
                                vitals.recorded_by_name ||
                                (vitals.recorded_by
                                    ? `User ID ${vitals.recorded_by}`
                                    : "Recorder not available")
                            }
                        />
                        <Metadata
                            icon={<Clock size={17} />}
                            label="Recorded at"
                            value={recordedAtLabel}
                        />
                    </div>

                    <div className="grid gap-4 p-6 sm:grid-cols-2 xl:grid-cols-4">
                        <Observation
                            icon={<Thermometer size={18} />}
                            label="Temperature"
                            value={vitals.temperature}
                            unit="?C"
                        />
                        <Observation
                            icon={<Heart size={18} />}
                            label="Pulse rate"
                            value={vitals.pulse_rate}
                            unit="bpm"
                        />
                        <Observation
                            icon={<Wind size={18} />}
                            label="Respiratory rate"
                            value={vitals.respiratory_rate}
                            unit="/min"
                        />
                        <Observation
                            icon={<Droplets size={18} />}
                            label="SpO2"
                            value={vitals.spo2}
                            unit="%"
                        />
                        <Observation
                            icon={<Activity size={18} />}
                            label="Systolic BP"
                            value={vitals.systolic_bp}
                            unit="mmHg"
                        />
                        <Observation
                            icon={<Activity size={18} />}
                            label="Diastolic BP"
                            value={vitals.diastolic_bp}
                            unit="mmHg"
                        />
                        <Observation
                            icon={<Weight size={18} />}
                            label="Weight"
                            value={vitals.weight}
                            unit="kg"
                        />
                        <Observation
                            icon={<Ruler size={18} />}
                            label="Height"
                            value={vitals.height}
                            unit="cm"
                        />
                        <Observation
                            label="Blood sugar"
                            value={vitals.blood_sugar}
                        />
                        <Observation
                            label="Pain score"
                            value={vitals.pain_score}
                            unit="/10"
                        />
                    </div>

                    <div className="border-t p-6">
                        <h3 className="mb-4 text-lg font-semibold text-slate-800">
                            Nursing Assessment
                        </h3>

                        <div className="grid gap-4 md:grid-cols-2">
                            <TextObservation
                                label="Chief complaint"
                                value={vitals.chief_complaint}
                            />
                            <TextObservation
                                label="Allergies"
                                value={vitals.allergies}
                            />
                        </div>

                        <div className="mt-4">
                            <TextObservation
                                label="Nursing notes"
                                value={vitals.nurse_notes}
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 border-t p-6 md:grid-cols-3">
                        <Summary title="BMI" value={bmi || "-"} />
                        <Summary
                            title="BMI classification"
                            value={bmiCategory}
                        />
                        <Summary
                            title="Blood pressure"
                            value={bloodPressure}
                        />
                    </div>
                </>
            )}
        </section>
    );
}

function Metadata({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
            <span className="mt-0.5 text-slate-500">{icon}</span>
            <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {label}
                </p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {value}
                </p>
            </div>
        </div>
    );
}

function Observation({
    icon,
    label,
    value,
    unit,
}: {
    icon?: React.ReactNode;
    label: string;
    value: string;
    unit?: string;
}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                {icon}
                <span>{label}</span>
            </div>
            <p className="mt-2 text-xl font-bold text-slate-900">
                {value || "?"}
                {value && unit ? (
                    <span className="ml-1 text-sm font-medium text-slate-500">
                        {unit}
                    </span>
                ) : null}
            </p>
        </div>
    );
}

function TextObservation({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-500">{label}</p>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-800">
                {value || "Not recorded"}
            </p>
        </div>
    );
}

function Summary({
    title,
    value,
}: {
    title: string;
    value: string;
}) {
    return (
        <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">{title}</p>
            <p className="mt-2 text-xl font-bold text-slate-900">{value}</p>
        </div>
    );
}
