import type { CurrentMedication } from "../types/medication";

interface MedicationHistoryCardProps {
    medication: CurrentMedication;
    onRepeat?: (medication: CurrentMedication) => void;
    onEdit?: (medication: CurrentMedication) => void;
    onStop?: (medication: CurrentMedication) => void;
}

export default function MedicationHistoryCard({
    medication,
    onRepeat,
    onEdit,
    onStop,
}: MedicationHistoryCardProps) {
    const statusClass =
        medication.status === "DISPENSED"
            ? "bg-green-100 text-green-700"
            : medication.status === "PARTIALLY_DISPENSED"
            ? "bg-blue-100 text-blue-700"
            : medication.status === "CANCELLED"
            ? "bg-red-100 text-red-700"
            : "bg-amber-100 text-amber-700";

    return (
        <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-start justify-between">

                <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                        {medication.drug}
                    </h3>

                    <p className="text-sm text-slate-500">
                        {medication.strength}
                    </p>
                </div>

                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass}`}
                >
                    {medication.status}
                </span>

            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">

                <div>
                    <span className="font-medium">Dose:</span>{" "}
                    {medication.dose} {medication.unit}
                </div>

                <div>
                    <span className="font-medium">Route:</span>{" "}
                    {medication.route}
                </div>

                <div>
                    <span className="font-medium">Frequency:</span>{" "}
                    {medication.frequency}
                </div>

                <div>
                    <span className="font-medium">Duration:</span>{" "}
                    {medication.duration_days} days
                </div>

            </div>

            <div className="mt-5 flex flex-wrap gap-2">

                <button
                    type="button"
                    onClick={() => onRepeat?.(medication)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                    🔁 Repeat
                </button>

                <button
                    type="button"
                    onClick={() => onEdit?.(medication)}
                    className="rounded-lg border border-amber-500 px-4 py-2 text-sm font-medium text-amber-700 transition hover:bg-amber-50"
                >
                    ✏ Edit
                </button>

                <button
                    type="button"
                    onClick={() => onStop?.(medication)}
                    className="rounded-lg border border-red-500 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
                >
                    ⛔ Stop
                </button>

            </div>

        </div>
    );
}