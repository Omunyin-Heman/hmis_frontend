"use client";

import {
    Calendar,
    Clipboard,
    Stethoscope,
    User,
    CheckCircle2,
    Building2,
    Printer,
    Save,
} from "lucide-react";

interface Props {
    encounter: any;

    onSave?: () => void;

    onComplete?: () => void;


    onPrint?: () => void;

    actionLoading?: boolean;
}

export default function EncounterHeader({
    encounter,
    onSave,
    onComplete,
    onPrint,
    actionLoading = false,
}: Props) {

    const status =
        encounter?.status || "";

    const isCompleted =
        status === "COMPLETED";

    return (
        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

            {/* ==================================================
                HEADER
            ================================================== */}

            <div className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">

                <div>

                    <h1 className="text-2xl font-bold text-slate-900">
                        Clinical Encounter
                    </h1>

                    <p className="mt-1 text-slate-500">
                        Enterprise Clinical Workspace
                    </p>

                </div>

                {/* ==================================================
                    ACTION BUTTONS
                ================================================== */}

                <div className="flex flex-wrap gap-3">

                    {/* SAVE */}

                    <button
                        type="button"
                        onClick={onSave}
                        disabled={actionLoading}
                        className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        <Save size={18} />

                        {actionLoading
                            ? "Saving..."
                            : "Save"}

                    </button>

                    {/* COMPLETE */}

                    <button
                        type="button"
                        onClick={onComplete}
                        disabled={
                            actionLoading ||
                            isCompleted
                        }
                        className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2 font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        <CheckCircle2 size={18} />

                        {isCompleted
                            ? "Completed"
                            : "Complete Encounter"}

                    </button>

                </div>

            </div>

            {/* ==================================================
                INFORMATION GRID
            ================================================== */}

            <div className="grid grid-cols-2 gap-6 border-t p-6 md:grid-cols-4 xl:grid-cols-8">

                <Info
                    icon={<Clipboard size={18} />}
                    title="Encounter"
                    value={
                        encounter.visit_number ||
                        encounter.id
                    }
                />

                <Info
                    icon={<User size={18} />}
                    title="Patient"
                    value={
                        encounter.patient_details
                            ? [
                                encounter.patient_details.first_name,
                                encounter.patient_details.middle_name,
                                encounter.patient_details.last_name,
                            ]
                                .filter(Boolean)
                                .join(" ")
                            : "-"
                    }
                />

                <Info
                    icon={<Stethoscope size={18} />}
                    title="Doctor"
                    value={
                        encounter.doctor_details
                            ? (
                                [
                                    encounter.doctor_details.first_name,
                                    encounter.doctor_details.last_name,
                                ]
                                    .filter(Boolean)
                                    .join(" ") ||
                                encounter.doctor_details.email ||
                                "-"
                            )
                            : "-"
                    }
                />

                <Info
                    icon={<Building2 size={18} />}
                    title="Type"
                    value={
                        encounter.encounter_type
                    }
                />

                <Info
                    icon={<Calendar size={18} />}
                    title="Visit Date"
                    value={
                        encounter.visit_date
                    }
                />

                <Info
                    icon={<CheckCircle2 size={18} />}
                    title="Status"
                    value={
                        encounter.status
                    }
                />
{/* ==================================================
                    PRINT
                ================================================== */}

                <button
                    type="button"
                    onClick={onPrint}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white p-3 font-medium text-slate-700 transition hover:bg-slate-50"
                >

                    <Printer size={18} />

                    Print

                </button>

            </div>

        </div>
    );
}


/* ==========================================================
   INFO ITEM
========================================================== */

function Info({
    icon,
    title,
    value,
}: {
    icon: React.ReactNode;
    title: string;
    value: any;
}) {

    return (
        <div>

            <div className="flex items-center gap-2 text-sm text-slate-500">

                {icon}

                <span>
                    {title}
                </span>

            </div>

            <div className="mt-2 truncate font-semibold text-slate-900">

                {value || "-"}

            </div>

        </div>
    );
}