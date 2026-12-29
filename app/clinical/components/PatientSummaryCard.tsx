"use client";

import {
    User,
    Phone,
    Calendar,
    Shield,
    AlertTriangle,
    Heart,
    Activity,
    Droplets,
} from "lucide-react";

interface Props {
    patient: any;
}

function calculateAge(dateOfBirth?: string) {
    if (!dateOfBirth) return undefined;

    const parts = dateOfBirth.split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return undefined;

    const [year, month, day] = parts;
    const today = new Date();

    let age = today.getFullYear() - year;

    if (
        today.getMonth() + 1 < month ||
        (today.getMonth() + 1 === month && today.getDate() < day)
    ) {
        age--;
    }

    return age >= 0 ? `${age} years` : undefined;
}

export default function PatientSummaryCard({
    patient,
}: Props) {

    return (
        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-200 p-6">
                <h2 className="text-xl font-bold">
                    Patient Summary
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    Current patient demographics and clinical alerts
                </p>
            </div>

            <div className="grid gap-6 p-6 lg:grid-cols-4">

                {/* Patient Avatar */}

                <div className="flex flex-col items-center">

                    <div className="flex h-28 w-28 items-center justify-center rounded-full bg-blue-100">
                        <User
                            size={50}
                            className="text-blue-600"
                        />
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-center">
                        {patient?.full_name ||
                            patient?.name ||
                            [patient?.first_name, patient?.middle_name, patient?.last_name]
                                .filter(Boolean)
                                .join(" ") ||
                            "-"}
                    </h3>

                    <p className="text-sm text-slate-500">
                        MRN:
                        {" "}
                        {patient?.hospital_number ||
                            patient?.patient_number ||
                            patient?.mrn ||
                            "-"}
                    </p>

                </div>

                {/* Demographics */}

                <div className="space-y-4">

                    <Info
                        icon={<Calendar size={18} />}
                        title="Age"
                        value={patient?.age ?? calculateAge(patient?.date_of_birth)}
                    />

                    <Info
                        icon={<User size={18} />}
                        title="Gender"
                        value={patient?.gender}
                    />

                    <Info
                        icon={<Phone size={18} />}
                        title="Phone"
                        value={patient?.phone}
                    />

                    <Info
                        icon={<Shield size={18} />}
                        title="Insurance"
                        value={patient?.insurance}
                    />

                </div>

                {/* Clinical */}

                <div className="space-y-4">

                    <Info
                        icon={<Droplets size={18} />}
                        title="Blood Group"
                        value={patient?.blood_group}
                    />

                    <Info
                        icon={<Activity size={18} />}
                        title="BMI"
                        value={patient?.bmi}
                    />

                    <Info
                        icon={<Heart size={18} />}
                        title="Last Visit"
                        value={patient?.last_visit}
                    />

                    <Info
                        icon={<Phone size={18} />}
                        title="Emergency Contact"
                        value={patient?.emergency_contact}
                    />

                </div>

                {/* Alerts */}

                <div>

                    <h3 className="mb-3 flex items-center gap-2 font-semibold text-red-700">
                        <AlertTriangle size={18} />
                        Clinical Alerts
                    </h3>

                    <div className="space-y-3">

                        <AlertBox
                            title="Allergies"
                            value={patient?.allergies}
                            color="red"
                        />

                        <AlertBox
                            title="Chronic Diseases"
                            value={patient?.chronic_conditions}
                            color="amber"
                        />

                    </div>

                </div>

            </div>

        </div>
    );
}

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
                {title}
            </div>

            <div className="mt-1 font-semibold">
                {value || "-"}
            </div>

        </div>
    );
}

function AlertBox({
    title,
    value,
    color,
}: {
    title: string;
    value: any;
    color: "red" | "amber";
}) {

    const styles =
        color === "red"
            ? "border-red-200 bg-red-50 text-red-700"
            : "border-amber-200 bg-amber-50 text-amber-700";

    return (
        <div className={`rounded-xl border p-4 ${styles}`}>

            <div className="font-semibold">
                {title}
            </div>

            <div className="mt-2 text-sm">
                {value || "None recorded"}
            </div>

        </div>
    );
}