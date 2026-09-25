"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { CurrentMedication } from "../../types/medication";
import MedicationHistoryCard from "../MedicationHistoryCard";
import { fetchWithAuth } from "../../../lib/api";

import {
    Search,
    Pill,
    Plus,
    AlertTriangle,
    ShieldCheck,
} from "lucide-react";

/* ==========================================================
   TYPES
========================================================== */

interface Props {
    encounterId: number;
}

interface MedicationDraft {
    drug: string;
    strength: string;
    dose: string;
    unit: string;
    route: string;
    frequency: string;
    duration: string;
    quantity: number;
    indication: string;
    instructions: string;
}

interface AlternativeDrug {
    id: number;
    name: string;
    generic_name: string;
    strength: string;
    form: string;
    stock: number;
    price: number;
}

interface MedicationIntelligence {
    stock: number;
    estimatedCost: number;
    interactionRisk: string;
    allergyRisk: string;
    pregnancy: string;
    renal: string;
    recommendedDose: string;
    generic: string;
    alternatives: AlternativeDrug[];
}

/* ==========================================================
   BASIC DRUG SEARCH LIST
========================================================== */

const DRUGS = [
    "Paracetamol 500mg Tablet",
    "Paracetamol Suspension",
    "Amoxicillin 500mg Capsule",
    "Co-Amoxiclav 625mg",
    "Azithromycin 500mg",
    "Metformin 500mg",
    "Losartan 50mg",
    "Insulin Regular",
    "Ceftriaxone 1g Injection",
    "Diclofenac Injection",
    "Pantoprazole 40mg",
];

/* ==========================================================
   MAIN COMPONENT
========================================================== */

export default function MedicationOrders({
    encounterId,
}: Props) {
    const [search, setSearch] = useState("");

    const [selectedDrug, setSelectedDrug] = useState<
        MedicationDraft[]
    >([]);

    const [medications, setMedications] = useState<
        CurrentMedication[]
    >([]);

    const [loadingMedications, setLoadingMedications] =
        useState(false);

    /* ======================================================
       FILTER DRUGS
    ====================================================== */

    const filtered = useMemo(() => {
        const value = search.trim().toLowerCase();

        if (!value) {
            return [];
        }

        return DRUGS.filter((drug) =>
            drug.toLowerCase().includes(value)
        );
    }, [search]);

    /* ======================================================
       ADD DRUG
    ====================================================== */

    function addDrug(drug: string) {
        if (
            selectedDrug.some(
                (item) => item.drug === drug
            )
        ) {
            toast.info("Medication already selected.");
            return;
        }

        setSelectedDrug((prev) => [
            ...prev,
            {
                drug,
                strength: "",
                dose: "",
                unit: "Tablet",
                route: "PO",
                frequency: "BD",
                duration: "",
                quantity: 0,
                indication: "",
                instructions: "",
            },
        ]);

        setSearch("");
    }

    /* ======================================================
       LOAD EXISTING PRESCRIPTIONS
       
       IMPORTANT:
       fetchWithAuth() already:
       - adds Bearer token
       - refreshes token when necessary
       - parses JSON
       
       Therefore DO NOT use response.ok or response.json()
       here.
    ====================================================== */

    async function loadEncounterMedications() {
        if (!encounterId) {
            return;
        }

        try {
            setLoadingMedications(true);

            const data = await fetchWithAuth(
                `/clinical/prescriptions/?encounter=${encounterId}`,
                {
                    method: "GET",
                }
            );

            /*
             * Support both:
             *
             * [...]
             *
             * and Django REST Framework pagination:
             *
             * {
             *   count: 1,
             *   results: [...]
             * }
             */

            if (Array.isArray(data)) {
                setMedications(data);
            } else if (
                data &&
                Array.isArray(data.results)
            ) {
                setMedications(data.results);
            } else {
                setMedications([]);
            }
        } catch (error) {
            console.error(
                "Unable to load encounter medications:",
                error
            );

            toast.error(
                "Unable to load encounter medications.",
                {
                    description:
                        error instanceof Error
                            ? error.message
                            : "Please try again.",
                }
            );
        } finally {
            setLoadingMedications(false);
        }
    }

    /* ======================================================
       LOAD MEDICATIONS WHEN ENCOUNTER CHANGES
    ====================================================== */

    useEffect(() => {
        if (!encounterId) {
            return;
        }

        loadEncounterMedications();
    }, [encounterId]);

    /* ======================================================
       REMOVE SELECTED DRUG
    ====================================================== */

    function removeSelectedDrug(index: number) {
        setSelectedDrug((prev) =>
            prev.filter((_, i) => i !== index)
        );
    }

    /* ======================================================
       REFRESH AFTER PRESCRIPTION
    ====================================================== */

    async function handlePrescriptionSaved() {
        await loadEncounterMedications();
    }

    /* ======================================================
       RENDER
    ====================================================== */

    return (
        <div className="space-y-6">

            {/* ==================================================
                MEDICATION SEARCH
            ================================================== */}

            <div>
                <label className="mb-2 block font-medium">
                    Search Medication
                </label>

                <div className="relative">
                    <Search
                        className="absolute left-3 top-3 text-slate-400"
                        size={18}
                    />

                    <input
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                        placeholder="Search medication..."
                    />
                </div>

                {search && (
                    <div className="mt-2 max-h-72 overflow-auto rounded-xl border border-slate-200 bg-white shadow-lg">

                        {filtered.length === 0 ? (
                            <div className="p-4 text-sm text-slate-500">
                                No medications found.
                            </div>
                        ) : (
                            filtered.map((drug) => (
                                <button
                                    key={drug}
                                    type="button"
                                    onClick={() =>
                                        addDrug(drug)
                                    }
                                    className="flex w-full items-center justify-between border-b border-slate-100 px-4 py-3 text-left hover:bg-slate-50"
                                >
                                    <div className="flex items-center gap-2">
                                        <Pill
                                            size={16}
                                            className="text-blue-600"
                                        />

                                        <span>
                                            {drug}
                                        </span>
                                    </div>

                                    <Plus size={16} />
                                </button>
                            ))
                        )}

                    </div>
                )}
            </div>

            {/* ==================================================
                SELECTED MEDICATIONS
            ================================================== */}

            {selectedDrug.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
                    No medication selected.
                </div>
            )}

            {selectedDrug.map(
                (drug, index) => (
                    <MedicationCard
                        key={`${drug.drug}-${index}`}
                        encounterId={encounterId}
                        draft={drug}
                        index={index}
                        onSaved={handlePrescriptionSaved}
                        onRemove={() =>
                            removeSelectedDrug(index)
                        }
                    />
                )
            )}

            {/* ==================================================
                CURRENT MEDICATIONS
            ================================================== */}

            <div className="mt-10">

                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">
                            Current Medications
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Prescriptions already created for
                            this encounter.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={loadEncounterMedications}
                        disabled={loadingMedications}
                        className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loadingMedications
                            ? "Refreshing..."
                            : "Refresh"}
                    </button>
                </div>

                {loadingMedications && (
                    <div className="rounded-xl border bg-slate-50 p-6 text-center text-sm text-slate-500">
                        Loading medications...
                    </div>
                )}

                {!loadingMedications &&
                    medications.length === 0 && (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">

                            <Pill
                                className="mx-auto mb-3 text-slate-400"
                                size={32}
                            />

                            <p className="font-medium text-slate-600">
                                No medications prescribed.
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                                Prescriptions created for this
                                encounter will appear here.
                            </p>

                        </div>
                    )}

                {!loadingMedications &&
                    medications.map((medication) => (
                        <MedicationHistoryCard
                            key={medication.id}
                            medication={medication}
                        />
                    ))}

            </div>

        </div>
    );
}

/* ==========================================================
   MEDICATION CARD
========================================================== */

function MedicationCard({
    draft,
    index,
    encounterId,
    onSaved,
    onRemove,
}: {
    draft: MedicationDraft;
    index: number;
    encounterId: number;
    onSaved: () => Promise<void>;
    onRemove: () => void;
}) {
    const [form, setForm] =
        useState<MedicationDraft>(draft);

    const [saving, setSaving] =
        useState(false);

    const [intelligence, setIntelligence] =
        useState<MedicationIntelligence>({
            generic: "",
            stock: 0,
            estimatedCost: 0,
            interactionRisk: "Unknown",
            allergyRisk: "Unknown",
            pregnancy: "Unknown",
            renal: "Unknown",
            recommendedDose: "",
            alternatives: [],
        });

    const [estimatedCost, setEstimatedCost] =
        useState(0);

    const [recommendedDose, setRecommendedDose] =
        useState("");

    const [doseWarning, setDoseWarning] =
        useState("");

    const [doseSeverity, setDoseSeverity] =
        useState<
            "info" | "warning" | "critical" | null
        >(null);

    const [renalWarning, setRenalWarning] =
        useState("");

    const [pregnancyWarning, setPregnancyWarning] =
        useState("");

    const [pregnancyAlternative, setPregnancyAlternative] =
        useState("");

    const [lactationWarning, setLactationWarning] =
        useState("");

    const [lactationAlternative, setLactationAlternative] =
        useState("");

    const [requiresApproval, setRequiresApproval] =
        useState(false);

    const [approvalCode, setApprovalCode] =
        useState("");

    const [formularyMessage, setFormularyMessage] =
        useState("");

    const [patientWeight, setPatientWeight] =
        useState<number | null>(null);

    const [selectedAlternative, setSelectedAlternative] =
        useState<AlternativeDrug | null>(null);

    /* ======================================================
       UPDATE FORM
    ====================================================== */

    function update(
        field: keyof MedicationDraft,
        value: string | number
    ) {
        const updated: MedicationDraft = {
            ...form,
            [field]: value,
        };

        const dosesPerDay: Record<
            string,
            number
        > = {
            OD: 1,
            BD: 2,
            TDS: 3,
            QID: 4,
            PRN: 1,
        };

        const perDay =
            dosesPerDay[updated.frequency] ?? 1;

        const duration =
            parseInt(
                String(updated.duration || "0"),
                10
            ) || 0;

        updated.quantity =
            perDay * duration;

        setForm(updated);

        /*
         * Cost is treated as the estimated total cost
         * returned by the backend.
         */

        if (updated.quantity > 0) {
            setEstimatedCost(
                intelligence.estimatedCost
            );
        } else {
            setEstimatedCost(0);
        }
    }

    /* ======================================================
       RECOMMENDED DOSE
    ====================================================== */

    function calculateRecommendedDose() {
        if (!patientWeight) {
            return;
        }

        const drug =
            form.drug.toLowerCase();

        if (drug.includes("paracetamol")) {
            setRecommendedDose(
                `${Math.round(
                    patientWeight * 15
                )} mg (15 mg/kg per dose)`
            );
            return;
        }

        if (drug.includes("ibuprofen")) {
            setRecommendedDose(
                `${Math.round(
                    patientWeight * 10
                )} mg (10 mg/kg per dose)`
            );
            return;
        }

        if (drug.includes("amoxicillin")) {
            setRecommendedDose(
                `${Math.round(
                    patientWeight * 25
                )} mg (25 mg/kg per dose)`
            );
            return;
        }

        if (
            intelligence.recommendedDose
        ) {
            setRecommendedDose(
                intelligence.recommendedDose
            );
        }
    }

    /* ======================================================
       DOSE VALIDATION
    ====================================================== */

    function validateDose() {
        if (
            !recommendedDose ||
            !form.dose
        ) {
            setDoseWarning("");
            setDoseSeverity(null);
            return;
        }

        /*
         * Extract first numeric value from strings such as:
         *
         * "500 mg"
         * "500"
         */

        const recommendedMatch =
            recommendedDose.match(
                /[\d.]+/
            );

        const enteredMatch =
            form.dose.match(
                /[\d.]+/
            );

        if (
            !recommendedMatch ||
            !enteredMatch
        ) {
            setDoseWarning("");
            setDoseSeverity(null);
            return;
        }

        const recommended =
            parseFloat(
                recommendedMatch[0]
            );

        const entered =
            parseFloat(
                enteredMatch[0]
            );

        if (
            !recommended ||
            !entered
        ) {
            setDoseWarning("");
            setDoseSeverity(null);
            return;
        }

        if (entered > recommended) {
            const excessPercentage =
                ((entered - recommended) /
                    recommended) *
                100;

            if (excessPercentage <= 20) {
                setDoseSeverity("info");
            } else if (
                excessPercentage <= 100
            ) {
                setDoseSeverity("warning");
            } else {
                setDoseSeverity(
                    "critical"
                );
            }

            setDoseWarning(
                `Entered dose (${entered} mg) exceeds the recommended dose (${recommended} mg).`
            );
        } else {
            setDoseSeverity(null);
            setDoseWarning("");
        }
    }

    /* ======================================================
       MEDICATION INTELLIGENCE
    ====================================================== */

    async function loadMedicationIntelligence() {
        if (!form.drug) {
            return;
        }

        try {
            const data =
                await fetchWithAuth(
                    "/pharmacy/generic-substitution/",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type":
                                "application/json",
                        },
                        body: JSON.stringify({
                            drug: form.drug,
                            encounter:
                                encounterId,
                        }),
                    }
                );

            const result =
                data || {};

            setIntelligence({
                generic:
                    result.generic_name ??
                    "",
                stock:
                    Number(
                        result.stock ?? 0
                    ),
                estimatedCost:
                    Number(
                        result.estimated_cost ??
                            0
                    ),
                interactionRisk:
                    result.interaction_risk ??
                    "None",
                allergyRisk:
                    result.allergy_risk ??
                    "None",
                pregnancy:
                    result.pregnancy ??
                    "Unknown",
                renal:
                    result.renal ??
                    "Normal",
                recommendedDose:
                    result.recommended_dose ??
                    "",
                alternatives:
                    Array.isArray(
                        result.alternatives
                    )
                        ? result.alternatives
                        : [],
            });

            setEstimatedCost(
                Number(
                    result.estimated_cost ??
                        0
                )
            );

            setRecommendedDose(
                result.recommended_dose ??
                    ""
            );

            setPatientWeight(
                result.patient_weight ??
                    null
            );

            setRenalWarning(
                result.renal_recommendation ??
                    ""
            );

            setPregnancyWarning(
                result.pregnancy_warning ??
                    ""
            );

            setPregnancyAlternative(
                result.pregnancy_alternative ??
                    ""
            );

            setLactationWarning(
                result.lactation_warning ??
                    ""
            );

            setLactationAlternative(
                result.lactation_alternative ??
                    ""
            );

            setRequiresApproval(
                Boolean(
                    result.requires_approval
                )
            );

            setFormularyMessage(
                result.formulary_message ??
                    ""
            );
        } catch (error) {
            console.error(
                "Medication intelligence error:",
                error
            );

            /*
             * Do not prevent prescription simply
             * because the intelligence endpoint is
             * unavailable.
             */
        }
    }

    /* ======================================================
       SAFETY WARNINGS
    ====================================================== */

    function getSafetyWarnings(): string[] {
        const result: string[] = [];

        const interaction =
            intelligence.interactionRisk
                .toLowerCase();

        const allergy =
            intelligence.allergyRisk
                .toLowerCase();

        const pregnancy =
            intelligence.pregnancy
                .toLowerCase();

        const renal =
            intelligence.renal
                .toLowerCase();

        if (
            interaction.includes("critical") ||
            interaction.includes("high")
        ) {
            result.push(
                `High interaction risk: ${intelligence.interactionRisk}`
            );
        }

        if (
            allergy.includes("critical") ||
            allergy.includes("high")
        ) {
            result.push(
                `High allergy risk: ${intelligence.allergyRisk}`
            );
        }

        if (
            pregnancy.includes(
                "contraindicated"
            ) ||
            pregnancy.includes("avoid")
        ) {
            result.push(
                `Pregnancy warning: ${intelligence.pregnancy}`
            );
        }

        if (
            renal.includes("severe") ||
            renal.includes("contraindicated")
        ) {
            result.push(
                `Renal warning: ${intelligence.renal}`
            );
        }

        if (
            doseSeverity ===
            "critical"
        ) {
            result.push(
                doseWarning
            );
        }

        return result;
    }

    /* ======================================================
       SAVE PRESCRIPTION
    ====================================================== */

    async function savePrescription() {
        if (saving) {
            return;
        }

        /* --------------------------------------------------
           BASIC VALIDATION
        -------------------------------------------------- */

        if (!form.drug) {
            toast.error(
                "Please select a medication."
            );
            return;
        }

        if (!form.dose) {
            toast.error(
                "Please enter the prescribed dose."
            );
            return;
        }

        if (!form.route) {
            toast.error(
                "Please select the administration route."
            );
            return;
        }

        if (!form.frequency) {
            toast.error(
                "Please select the dosing frequency."
            );
            return;
        }

        if (!form.duration) {
            toast.error(
                "Please enter the treatment duration."
            );
            return;
        }

        if (
            Number(form.duration) <= 0
        ) {
            toast.error(
                "Treatment duration must be greater than zero."
            );
            return;
        }

        if (form.quantity <= 0) {
            toast.error(
                "Medication quantity must be greater than zero."
            );
            return;
        }

        /* --------------------------------------------------
           APPROVAL
        -------------------------------------------------- */

        if (
            requiresApproval &&
            approvalCode.trim() === ""
        ) {
            toast.error(
                "Consultant approval required.",
                {
                    description:
                        "Enter a valid consultant approval code before prescribing.",
                }
            );

            return;
        }

        /* --------------------------------------------------
           SAFETY CHECKS
        -------------------------------------------------- */

        const warnings =
            getSafetyWarnings();

        const criticalWarning =
            warnings.find(
                (warning) =>
                    warning
                        .toLowerCase()
                        .includes(
                            "critical"
                        )
            );

        if (criticalWarning) {
            toast.error(
                "Critical medication safety issue detected.",
                {
                    description:
                        criticalWarning,
                }
            );

            return;
        }

        setSaving(true);

        try {
            const payload = {
                encounter: encounterId,

                drug: form.drug,

                strength: form.strength,

                dose: form.dose,

                unit: form.unit,

                route: form.route,

                frequency: form.frequency,

                duration:
                    Number(
                        form.duration
                    ),

                quantity:
                    Number(
                        form.quantity
                    ),

                indication:
                    form.indication,

                instructions:
                    form.instructions,

                approval_code:
                    approvalCode,

                generic_substitution:
                    selectedAlternative !==
                    null,
            };

            console.log(
                "Saving prescription:",
                payload
            );

            /*
             * IMPORTANT:
             *
             * fetchWithAuth() already handles:
             * Authorization header
             * token refresh
             * JSON parsing
             */

            const result =
                await fetchWithAuth(
                    "/clinical/prescriptions/",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type":
                                "application/json",
                        },
                        body: JSON.stringify(
                            payload
                        ),
                    }
                );

            console.log(
                "Prescription saved:",
                result
            );

            toast.success(
                "Prescription saved successfully.",
                {
                    description:
                        `${form.drug} has been prescribed.`,
                }
            );

            /* ------------------------------------------------
               RESET FORM
            ------------------------------------------------ */

            setForm({
                drug: "",
                strength: "",
                dose: "",
                unit: "Tablet",
                route: "PO",
                frequency: "BD",
                duration: "",
                quantity: 0,
                indication: "",
                instructions: "",
            });

            setSelectedAlternative(
                null
            );

            setApprovalCode("");

            setRecommendedDose("");

            setEstimatedCost(0);

            /*
             * Refresh the Current Medications section.
             */

            await onSaved();

            /*
             * Remove this card from the
             * selected prescription area.
             */

            onRemove();
        } catch (error) {
            console.error(
                "Unable to save prescription:",
                error
            );

            toast.error(
                "Unable to save prescription.",
                {
                    description:
                        error instanceof Error
                            ? error.message
                            : "An unexpected error occurred.",
                }
            );
        } finally {
            setSaving(false);
        }
    }

    /* ======================================================
       LOAD INTELLIGENCE WHEN DRUG CHANGES
    ====================================================== */

    useEffect(() => {
        if (!form.drug) {
            return;
        }

        loadMedicationIntelligence();
    }, [form.drug, encounterId]);

    /* ======================================================
       CALCULATE DOSE
    ====================================================== */

    useEffect(() => {
        if (
            patientWeight &&
            form.drug
        ) {
            calculateRecommendedDose();
        }
    }, [
        form.drug,
        patientWeight,
        intelligence.recommendedDose,
    ]);

    /* ======================================================
       VALIDATE DOSE
    ====================================================== */

    useEffect(() => {
        validateDose();
    }, [
        form.dose,
        recommendedDose,
    ]);

    /* ======================================================
       RENDER
    ====================================================== */

    return (
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            {/* ==================================================
                HEADER
            ================================================== */}

            <div className="flex items-center justify-between gap-4">

                <div className="flex items-center gap-3">

                    <Pill className="text-blue-600" />

                    <div>
                        <h3 className="text-lg font-semibold">
                            {form.drug}
                        </h3>

                        <p className="text-sm text-slate-500">
                            Prescription #{index + 1}
                        </p>
                    </div>

                </div>

                <button
                    type="button"
                    onClick={onRemove}
                    className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                    Remove
                </button>

            </div>

            {/* ==================================================
                BASIC PRESCRIPTION DETAILS
            ================================================== */}

            <div className="grid gap-4 md:grid-cols-4">

                {/* STRENGTH */}

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Strength
                    </label>

                    <input
                        value={form.strength}
                        onChange={(event) =>
                            update(
                                "strength",
                                event.target.value
                            )
                        }
                        className="w-full rounded-xl border border-slate-300 p-3 focus:border-blue-500 focus:outline-none"
                        placeholder="e.g. 500mg"
                    />
                </div>

                {/* DOSE */}

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Dose
                    </label>

                    <input
                        value={form.dose}
                        onChange={(event) =>
                            update(
                                "dose",
                                event.target.value
                            )
                        }
                        className="w-full rounded-xl border border-slate-300 p-3 focus:border-blue-500 focus:outline-none"
                        placeholder="e.g. 500"
                    />

                    {doseWarning && (
                        <div
                            className={`mt-2 flex items-start gap-2 rounded-lg border p-3 ${
                                doseSeverity ===
                                "critical"
                                    ? "border-red-300 bg-red-50"
                                    : doseSeverity ===
                                      "warning"
                                    ? "border-amber-300 bg-amber-50"
                                    : "border-blue-300 bg-blue-50"
                            }`}
                        >
                            <AlertTriangle
                                size={18}
                                className={
                                    doseSeverity ===
                                    "critical"
                                        ? "text-red-600"
                                        : doseSeverity ===
                                          "warning"
                                        ? "text-amber-600"
                                        : "text-blue-600"
                                }
                            />

                            <div
                                className={`text-sm ${
                                    doseSeverity ===
                                    "critical"
                                        ? "text-red-700"
                                        : doseSeverity ===
                                          "warning"
                                        ? "text-amber-700"
                                        : "text-blue-700"
                                }`}
                            >
                                <div className="mb-1 font-semibold">
                                    {doseSeverity ===
                                    "critical"
                                        ? "Critical Dose Alert"
                                        : doseSeverity ===
                                          "warning"
                                        ? "Dose Warning"
                                        : "Dose Information"}
                                </div>

                                {doseWarning}
                            </div>
                        </div>
                    )}
                </div>

                {/* UNIT */}

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Unit
                    </label>

                    <select
                        value={form.unit}
                        onChange={(event) =>
                            update(
                                "unit",
                                event.target.value
                            )
                        }
                        className="w-full rounded-xl border border-slate-300 p-3"
                    >
                        <option>
                            Tablet
                        </option>

                        <option>
                            Capsule
                        </option>

                        <option>
                            ml
                        </option>

                        <option>
                            Puff
                        </option>

                        <option>
                            Injection
                        </option>
                    </select>
                </div>

                {/* ROUTE */}

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Route
                    </label>

                    <select
                        value={form.route}
                        onChange={(event) =>
                            update(
                                "route",
                                event.target.value
                            )
                        }
                        className="w-full rounded-xl border border-slate-300 p-3"
                    >
                        <option value="PO">
                            PO
                        </option>

                        <option value="IV">
                            IV
                        </option>

                        <option value="IM">
                            IM
                        </option>

                        <option value="SC">
                            SC
                        </option>

                        <option value="Topical">
                            Topical
                        </option>

                        <option value="Inhaled">
                            Inhaled
                        </option>
                    </select>
                </div>

            </div>

            {/* ==================================================
                FREQUENCY / DURATION / QUANTITY
            ================================================== */}

            <div className="grid gap-4 md:grid-cols-3">

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Frequency
                    </label>

                    <select
                        value={form.frequency}
                        onChange={(event) =>
                            update(
                                "frequency",
                                event.target.value
                            )
                        }
                        className="w-full rounded-xl border border-slate-300 p-3"
                    >
                        <option value="OD">
                            OD
                        </option>

                        <option value="BD">
                            BD
                        </option>

                        <option value="TDS">
                            TDS
                        </option>

                        <option value="QID">
                            QID
                        </option>

                        <option value="PRN">
                            PRN
                        </option>
                    </select>
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Duration (Days)
                    </label>

                    <input
                        type="number"
                        min="1"
                        value={form.duration}
                        onChange={(event) =>
                            update(
                                "duration",
                                event.target.value
                            )
                        }
                        className="w-full rounded-xl border border-slate-300 p-3"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Quantity
                    </label>

                    <input
                        readOnly
                        value={form.quantity}
                        className="w-full rounded-xl border border-slate-300 bg-slate-100 p-3"
                    />
                </div>

            </div>

            {/* ==================================================
                INDICATION
            ================================================== */}

            <div>
                <label className="mb-1 block text-sm font-medium">
                    Indication
                </label>

                <input
                    value={form.indication}
                    onChange={(event) =>
                        update(
                            "indication",
                            event.target.value
                        )
                    }
                    className="w-full rounded-xl border border-slate-300 p-3"
                    placeholder="Reason for prescribing"
                />
            </div>

            {/* ==================================================
                INSTRUCTIONS
            ================================================== */}

            <div>
                <label className="mb-1 block text-sm font-medium">
                    Instructions
                </label>

                <textarea
                    rows={4}
                    value={form.instructions}
                    onChange={(event) =>
                        update(
                            "instructions",
                            event.target.value
                        )
                    }
                    className="w-full rounded-xl border border-slate-300 p-3"
                    placeholder="Take after meals..."
                />
            </div>

            {/* ==================================================
                RENAL WARNING
            ================================================== */}

            {renalWarning && (
                <div className="rounded-xl border border-purple-300 bg-purple-50 p-4">

                    <div className="mb-2 flex items-center gap-2">
                        <ShieldCheck
                            size={18}
                            className="text-purple-700"
                        />

                        <span className="font-semibold text-purple-700">
                            Renal Dose Adjustment
                        </span>
                    </div>

                    <p className="text-sm text-purple-700">
                        {renalWarning}
                    </p>

                </div>
            )}

            {/* ==================================================
                PREGNANCY WARNING
            ================================================== */}

            {pregnancyWarning && (
                <div className="rounded-xl border border-pink-300 bg-pink-50 p-4">

                    <div className="mb-2 flex items-center gap-2">

                        <ShieldCheck
                            size={18}
                            className="text-pink-700"
                        />

                        <span className="font-semibold text-pink-700">
                            Pregnancy Safety
                        </span>

                    </div>

                    <p className="text-sm text-pink-700">
                        {pregnancyWarning}
                    </p>

                    {pregnancyAlternative && (
                        <div className="mt-3 rounded-lg border border-pink-200 bg-white p-3">

                            <div className="text-xs font-semibold uppercase tracking-wide text-pink-600">
                                Suggested Alternative
                            </div>

                            <div className="mt-1 font-semibold text-slate-900">
                                {pregnancyAlternative}
                            </div>

                        </div>
                    )}

                </div>
            )}

            {/* ==================================================
                LACTATION WARNING
            ================================================== */}

            {lactationWarning && (
                <div className="rounded-xl border border-teal-300 bg-teal-50 p-4">

                    <div className="mb-2 flex items-center gap-2">

                        <ShieldCheck
                            size={18}
                            className="text-teal-700"
                        />

                        <span className="font-semibold text-teal-700">
                            Breastfeeding Safety
                        </span>

                    </div>

                    <p className="text-sm text-teal-700">
                        {lactationWarning}
                    </p>

                    {lactationAlternative && (
                        <div className="mt-3 rounded-lg border border-teal-200 bg-white p-3">

                            <div className="text-xs font-semibold uppercase tracking-wide text-teal-600">
                                Suggested Alternative
                            </div>

                            <div className="mt-1 font-semibold text-slate-900">
                                {lactationAlternative}
                            </div>

                        </div>
                    )}

                </div>
            )}

            {/* ==================================================
                FORMULARY APPROVAL
            ================================================== */}

            {requiresApproval && (
                <div className="rounded-xl border border-orange-300 bg-orange-50 p-4">

                    <div className="mb-2 flex items-center gap-2">

                        <ShieldCheck
                            size={18}
                            className="text-orange-700"
                        />

                        <span className="font-semibold text-orange-700">
                            Formulary Restriction
                        </span>

                    </div>

                    {formularyMessage && (
                        <p className="text-sm text-orange-700">
                            {formularyMessage}
                        </p>
                    )}

                    <div className="mt-4">

                        <label className="mb-1 block text-sm font-medium">
                            Consultant Approval Code
                        </label>

                        <input
                            value={approvalCode}
                            onChange={(event) =>
                                setApprovalCode(
                                    event.target.value
                                )
                            }
                            placeholder="Enter approval code..."
                            className="w-full rounded-xl border border-orange-200 bg-white p-3"
                        />

                    </div>

                </div>
            )}

            {/* ==================================================
                SAVE
            ================================================== */}

            <div className="flex justify-end">

                <button
                    type="button"
                    onClick={savePrescription}
                    disabled={saving}
                    className={`rounded-xl px-6 py-3 font-medium text-white transition ${
                        saving
                            ? "cursor-not-allowed bg-slate-400"
                            : "bg-blue-600 hover:bg-blue-700"
                    }`}
                >
                    {saving
                        ? "Saving..."
                        : "Save Prescription"}
                </button>

            </div>

            {/* ==================================================
                MEDICATION INTELLIGENCE
            ================================================== */}

            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6">

                <h3 className="mb-5 text-lg font-bold text-blue-900">
                    Medication Intelligence
                </h3>

                <div className="grid gap-4 md:grid-cols-2">

                    <InfoRow
                        label="Generic"
                        value={
                            intelligence.generic ||
                            "—"
                        }
                    />

                    <InfoRow
                        label="Stock Available"
                        value={
                            intelligence.stock >
                            0
                                ? `${intelligence.stock} units`
                                : "Out of Stock"
                        }
                        good={
                            intelligence.stock >
                            0
                        }
                        bad={
                            intelligence.stock <=
                            0
                        }
                    />

                    <InfoRow
                        label="Estimated Cost"
                        value={
                            estimatedCost >
                            0
                                ? `KES ${estimatedCost.toLocaleString()}`
                                : "—"
                        }
                    />

                    <InfoRow
                        label="Interaction Risk"
                        value={
                            intelligence.interactionRisk
                        }
                        good={
                            intelligence.interactionRisk ===
                            "None"
                        }
                        bad={
                            intelligence.interactionRisk !==
                                "None" &&
                            intelligence.interactionRisk !==
                                "Unknown"
                        }
                    />

                    <InfoRow
                        label="Allergy Risk"
                        value={
                            intelligence.allergyRisk
                        }
                        good={
                            intelligence.allergyRisk ===
                            "None"
                        }
                        bad={
                            intelligence.allergyRisk !==
                                "None" &&
                            intelligence.allergyRisk !==
                                "Unknown"
                        }
                    />

                    <InfoRow
                        label="Pregnancy"
                        value={
                            intelligence.pregnancy
                        }
                        good={
                            intelligence.pregnancy ===
                            "Safe"
                        }
                        bad={
                            intelligence.pregnancy ===
                                "Avoid" ||
                            intelligence.pregnancy ===
                                "Contraindicated"
                        }
                    />

                    <InfoRow
                        label="Renal"
                        value={
                            intelligence.renal
                        }
                        good={
                            intelligence.renal ===
                            "Normal"
                        }
                        bad={
                            intelligence.renal !==
                                "Normal" &&
                            intelligence.renal !==
                                "Unknown"
                        }
                    />

                    <InfoRow
                        label="Recommended Dose"
                        value={
                            recommendedDose ||
                            "—"
                        }
                    />

                    <InfoRow
                        label="Patient Weight"
                        value={
                            patientWeight !==
                            null
                                ? `${patientWeight} kg`
                                : "Not recorded"
                        }
                    />

                </div>

                {/* ==================================================
                    ALTERNATIVES
                ================================================== */}

                {intelligence.alternatives
                    .length > 0 && (
                    <div className="mt-8">

                        <h4 className="mb-3 font-semibold text-slate-800">
                            Suggested Alternatives
                        </h4>

                        <div className="space-y-3">

                            {intelligence.alternatives.map(
                                (
                                    alternative
                                ) => (
                                    <button
                                        key={
                                            alternative.id
                                        }
                                        type="button"
                                        onClick={() => {

                                            setForm(
                                                (
                                                    prev
                                                ) => ({
                                                    ...prev,
                                                    drug: alternative.name,
                                                    strength:
                                                        alternative.strength,
                                                    unit:
                                                        alternative.form,
                                                })
                                            );

                                            setSelectedAlternative(
                                                alternative
                                            );

                                        }}
                                        className={`w-full rounded-xl border bg-white p-4 text-left transition ${
                                            selectedAlternative?.id ===
                                            alternative.id
                                                ? "border-blue-600 bg-blue-50"
                                                : "hover:border-blue-400 hover:bg-slate-50"
                                        }`}
                                    >

                                        <div className="flex items-center justify-between gap-4">

                                            <div>
                                                <div className="font-semibold">
                                                    {
                                                        alternative.name
                                                    }
                                                </div>

                                                <div className="text-sm text-slate-500">
                                                    {
                                                        alternative.generic_name
                                                    }
                                                </div>

                                                <div className="mt-1 text-xs text-slate-500">
                                                    {
                                                        alternative.strength
                                                    }{" "}
                                                    ·{" "}
                                                    {
                                                        alternative.form
                                                    }
                                                </div>
                                            </div>

                                            <div className="text-right">

                                                <div className="font-semibold">
                                                    KES{" "}
                                                    {Number(
                                                        alternative.price ??
                                                            0
                                                    ).toLocaleString()}
                                                </div>

                                                <div className="text-sm text-slate-500">
                                                    Stock:{" "}
                                                    {
                                                        alternative.stock
                                                    }
                                                </div>

                                            </div>

                                        </div>

                                    </button>
                                )
                            )}

                        </div>

                    </div>
                )}

            </div>

        </div>
    );
}

/* ==========================================================
   INFORMATION ROW
========================================================== */

function InfoRow({
    label,
    value,
    good,
    bad,
}: {
    label: string;
    value: string;
    good?: boolean;
    bad?: boolean;
}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4">

            <div className="text-xs uppercase tracking-wide text-slate-500">
                {label}
            </div>

            <div
                className={`mt-2 font-semibold ${
                    good
                        ? "text-green-700"
                        : bad
                        ? "text-red-700"
                        : "text-slate-900"
                }`}
            >
                {value}
            </div>

        </div>
    );
}