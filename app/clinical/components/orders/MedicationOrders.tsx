"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
    previewMode?: boolean;
}

interface CatalogueDrug {
    drug_id: number;
    name: string;
    generic_name: string;
    strength: string;
    form: string;
    manufacturer?: string;
    atc_code?: string;
    is_formulary?: boolean;
    requires_approval?: boolean;
}

interface MedicationDraft {
    drug_id: number;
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
    drug_id: number;
    name: string;
    generic_name: string;
    strength: string;
    form: string;
    stock: number;
    estimated_cost: number | null;
}

interface MedicationIntelligence {
    stock: number;
    estimatedCost: number | null;
    interactionRisk: string;
    allergyRisk: string;
    pregnancy: string;
    renal: string;
    recommendedDose: string;
    generic: string;
    alternatives: AlternativeDrug[];
}

/* ==========================================================
   MAIN COMPONENT
========================================================== */

export default function MedicationOrders({
    encounterId,
    previewMode = false,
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

    const [catalogueDrugs, setCatalogueDrugs] =
        useState<CatalogueDrug[]>([]);

    useEffect(() => {
        let active = true;

        async function loadDrugCatalogue() {
            try {
                const data = await fetchWithAuth(
                    "/pharmacy/drugs/",
                    { method: "GET" }
                );

                const records = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.results)
                        ? data.results
                        : [];

                if (active) {
                    setCatalogueDrugs(records);
                }
            } catch (error) {
                if (active) {
                    console.error(
                        "Unable to load pharmacy drug catalogue:",
                        error
                    );
                    toast.error(
                        "Unable to load the medication catalogue."
                    );
                }
            }
        }

        loadDrugCatalogue();

        return () => {
            active = false;
        };
    }, []);

    /* ======================================================
       FILTER DRUGS
    ====================================================== */

    const filtered = useMemo(() => {
        const value = search.trim().toLowerCase();

        if (!value) {
            return [];
        }

        return catalogueDrugs.filter((drug) =>
            [
                drug.name,
                drug.generic_name,
                drug.strength,
                drug.form,
            ].some((field) =>
                (field || "").toLowerCase().includes(value)
            )
        );
    }, [catalogueDrugs, search]);

    /* ======================================================
       ADD DRUG
    ====================================================== */

    function addDrug(drug: CatalogueDrug) {
        if (
            selectedDrug.some(
                (item) => item.drug_id === drug.drug_id
            )
        ) {
            toast.info("Medication already selected.");
            return;
        }

        setSelectedDrug((prev) => [
            ...prev,
            {
                drug_id: drug.drug_id,
                drug: drug.name,
                strength: drug.strength || "",
                dose: "",
                unit: drug.form || "Tablet",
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
        if (previewMode) {
            setMedications([]);
            setLoadingMedications(false);
            return;
        }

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
                                    key={drug.drug_id}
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
                                            <span className="block">
                                                {drug.name}
                                            </span>
                                            <span className="block text-xs text-slate-500">
                                                {[drug.generic_name, drug.strength, drug.form]
                                                    .filter(Boolean)
                                                    .join(" · ")}
                                            </span>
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
                        previewMode={previewMode}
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
    previewMode,
    encounterId,
    onSaved,
    onRemove,
}: {
    draft: MedicationDraft;
    previewMode: boolean;
    index: number;
    encounterId: number;
    onSaved: () => Promise<void>;
    onRemove: () => void;
}) {
    const [form, setForm] =
        useState<MedicationDraft>(draft);

    const [saving, setSaving] =
        useState(false);

    const [safetyAcknowledged, setSafetyAcknowledged] =
        useState(false);

    const intelligenceRequestId = useRef(0);

    const [intelligence, setIntelligence] =
        useState<MedicationIntelligence>({
            generic: "",
            stock: 0,
            estimatedCost: null,
            interactionRisk: "Unknown",
            allergyRisk: "Unknown",
            pregnancy: "Unknown",
            renal: "Unknown",
            recommendedDose: "",
            alternatives: [],
        });

    const [estimatedCost, setEstimatedCost] =
        useState<number | null>(null);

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
            setEstimatedCost(null);
        }
    }

    /* ======================================================
       RECOMMENDED DOSE
    ====================================================== */

    function calculateRecommendedDose() {
        setRecommendedDose(
            intelligence.recommendedDose || ""
        );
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
        const requestId = ++intelligenceRequestId.current;
        const requestedDrug = form.drug_id;

        // Clear all medication-specific information before loading.
        setSafetyAcknowledged(false);
        setIntelligence({
            generic: "",
            stock: 0,
            estimatedCost: null,
            interactionRisk: "Unknown",
            allergyRisk: "Unknown",
            pregnancy: "Unknown",
            renal: "Unknown",
            recommendedDose: "",
            alternatives: [],
        });
        setEstimatedCost(null);
        setRecommendedDose("");
        setPatientWeight(null);
        setDoseWarning("");
        setDoseSeverity(null);
        setRenalWarning("");
        setPregnancyWarning("");
        setPregnancyAlternative("");
        setLactationWarning("");
        setLactationAlternative("");
        setRequiresApproval(false);
        setApprovalCode("");
        setFormularyMessage("");

        if (!requestedDrug) {
            return;
        }

        if (previewMode) {
            return;
        }

        try {
            const data = await fetchWithAuth(
                "/pharmacy/generic-substitution/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        drug_id: requestedDrug,
                    }),
                }
            );

            // Ignore responses belonging to an older request.
            if (requestId !== intelligenceRequestId.current) {
                return;
            }

            const result = data || {};

            setIntelligence({
                generic: result.generic_name ?? "",
                stock: Number(result.stock ?? 0),
                estimatedCost: result.estimated_cost == null
                    ? null
                    : Number(result.estimated_cost),
                interactionRisk: result.interaction_risk ?? "Unknown",
                allergyRisk: result.allergy_risk ?? "Unknown",
                pregnancy: result.pregnancy ?? "Unknown",
                renal: result.renal ?? "Unknown",
                recommendedDose: result.recommended_dose ?? "",
                alternatives: Array.isArray(result.alternatives)
                    ? result.alternatives
                    : [],
            });

            setEstimatedCost(
                result.estimated_cost == null
                    ? null
                    : Number(result.estimated_cost)
            );
            setRecommendedDose(result.recommended_dose ?? "");
            setPatientWeight(result.patient_weight ?? null);
            setRenalWarning(result.renal_recommendation ?? "");
            setPregnancyWarning(result.pregnancy_warning ?? "");
            setPregnancyAlternative(result.pregnancy_alternative ?? "");
            setLactationWarning(result.lactation_warning ?? "");
            setLactationAlternative(result.lactation_alternative ?? "");
            setRequiresApproval(Boolean(result.requires_approval));
            setFormularyMessage(result.formulary_message ?? "");
        } catch (error) {
            if (requestId !== intelligenceRequestId.current) {
                return;
            }

            console.error("Medication intelligence error:", error);
            // Assessments remain Unknown; previous medication data is never reused.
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

    function getIncompleteSafetyAssessments(): string[] {
        const assessments = [
            {
                label: "Drug interactions",
                value: intelligence.interactionRisk,
            },
            {
                label: "Allergy risk",
                value: intelligence.allergyRisk,
            },
            {
                label: "Pregnancy safety",
                value: intelligence.pregnancy,
            },
            {
                label: "Renal safety",
                value: intelligence.renal,
            },
        ];

        return assessments
            .filter(({ value }) =>
                !value?.trim() ||
                value.trim().toLowerCase() === "unknown"
            )
            .map(({ label }) => label);
    }
    /* ======================================================
       SAVE PRESCRIPTION
    ====================================================== */

    async function savePrescription() {
        if (previewMode) {
            toast.info(
                "Preview only: prescription saving is disabled."
            );
            return;
        }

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

        if (!form.unit || !form.unit.trim()) {
            toast.error(
                "Please select the medication unit."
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

        const durationDays = Number(form.duration);

        if (
            !Number.isInteger(durationDays) ||
            durationDays <= 0
        ) {
            toast.error(
                "Treatment duration must be a positive whole number of days."
            );
            return;
        }

        if (
            !Number.isInteger(form.quantity) ||
            form.quantity <= 0
        ) {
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

        const warnings = getSafetyWarnings();

        const criticalWarning = warnings.find(
            (warning) =>
                warning.toLowerCase().includes("critical")
        );

        if (criticalWarning || doseSeverity === "critical") {
            toast.error(
                "Critical medication safety issue detected.",
                {
                    description:
                        criticalWarning || doseWarning,
                }
            );
            return;
        }

        const incompleteAssessments =
            getIncompleteSafetyAssessments();

        const requiresSafetyAcknowledgement =
            warnings.length > 0 ||
            incompleteAssessments.length > 0;

        if (
            requiresSafetyAcknowledgement &&
            !safetyAcknowledged
        ) {
            toast.error(
                "Prescriber safety review required.",
                {
                    description:
                        incompleteAssessments.length > 0
                            ? `Assessments unavailable or incomplete: ${incompleteAssessments.join(", ")}. Review the available information and acknowledge before proceeding.`
                            : "Review the medication safety warnings and acknowledge before proceeding.",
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

                duration_days: Number(form.duration),

                quantity:
                    Number(
                        form.quantity
                    ),

                indication:
                    form.indication,

                instructions:
                    form.instructions,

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
                drug_id: 0,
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

            setEstimatedCost(null);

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
        loadMedicationIntelligence();
    }, [form.drug_id, encounterId]);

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
                    disabled={saving || previewMode}
                    className={`rounded-xl px-6 py-3 font-medium text-white transition ${
                        saving
                            ? "cursor-not-allowed bg-slate-400"
                            : "bg-blue-600 hover:bg-blue-700"
                    }`}
                >
                    {previewMode
                        ? "Preview Only — Saving Disabled"
                        : saving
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
                            estimatedCost != null &&
                            estimatedCost > 0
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
                            "Not assessed"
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

                {form.drug &&
                    (
                        getSafetyWarnings().length > 0 ||
                        getIncompleteSafetyAssessments().length > 0
                    ) && (
                    <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4">
                        <h4 className="font-semibold text-amber-900">
                            Prescriber Safety Review Required
                        </h4>

                        {getIncompleteSafetyAssessments().length > 0 && (
                            <p className="mt-2 text-sm text-amber-900">
                                Assessments unavailable or incomplete:{" "}
                                {getIncompleteSafetyAssessments().join(", ")}.
                            </p>
                        )}

                        {getSafetyWarnings().length > 0 && (
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900">
                                {getSafetyWarnings().map((warning, index) => (
                                    <li key={index}>{warning}</li>
                                ))}
                            </ul>
                        )}

                        <label className="mt-4 flex items-start gap-3 text-sm text-amber-950">
                            <input
                                type="checkbox"
                                checked={safetyAcknowledged}
                                onChange={(event) =>
                                    setSafetyAcknowledged(event.target.checked)
                                }
                                className="mt-1 h-4 w-4"
                            />
                            <span>
                                I have reviewed the available medication safety
                                information, understand the listed warnings or
                                missing assessments, and accept responsibility
                                for proceeding with this prescription.
                            </span>
                        </label>
                    </div>
                )}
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
                                                    drug_id: alternative.drug_id,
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
                                                    {alternative.estimated_cost == null
                                                        ? "Price unavailable"
                                                        : `KES ${Number(alternative.estimated_cost).toLocaleString()}`}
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
