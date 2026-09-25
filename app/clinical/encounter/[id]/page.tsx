"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import PatientSummaryCard from "../../components/PatientSummaryCard";
import EncounterHeader from "../../components/EncounterHeader";
import VitalsPanel from "../../components/VitalsPanel";
import ClinicalNotesPanel from "../../components/ClinicalNotesPanel";
import DiagnosisPanel from "../../components/DiagnosisPanel";
import OrdersPanel from "../../components/OrdersPanel";

import { fetchWithAuth } from "../../../lib/api";

export default function EncounterWorkspace() {
    const params = useParams();

    const encounterId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [encounter, setEncounter] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const [actionLoading, setActionLoading] = useState(false);
    const [actionMessage, setActionMessage] = useState<string | null>(null);

    /* ==========================================================
       LOAD ENCOUNTER
    ========================================================== */

    useEffect(() => {
        async function loadEncounter() {
            try {
                setLoading(true);
                setError(null);

                const response = await fetchWithAuth(
                    `/clinical/encounters/${encounterId}/`
                );

                if (!response) {
                    throw new Error("Empty response from server.");
                }

                setEncounter(response);
            } catch (error) {
                console.error("Failed to load encounter:", error);

                setEncounter(null);

                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to load encounter."
                );
            } finally {
                setLoading(false);
            }
        }

        if (encounterId) {
            loadEncounter();
        }
    }, [encounterId]);

    /* ==========================================================
       SAVE ENCOUNTER
    ========================================================== */

    async function saveEncounter() {
        if (!encounterId) {
            setActionMessage("Encounter ID is missing.");
            return;
        }

        try {
            setActionLoading(true);
            setActionMessage(null);

            /*
             * The individual clinical panels save their own data.
             *
             * This request simply updates the encounter itself.
             */

            const updated = await fetchWithAuth(
                `/clinical/encounters/${encounterId}/`,
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        status: encounter?.status,
                    }),
                }
            );

            if (updated) {
                setEncounter((prev: any) => ({
                    ...prev,
                    ...updated,
                }));
            }

            setActionMessage("Encounter saved successfully.");
        } catch (error) {
            console.error("Failed to save encounter:", error);

            setActionMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to save encounter."
            );
        } finally {
            setActionLoading(false);
        }
    }

    /* ==========================================================
       COMPLETE / CLOSE ENCOUNTER
    ========================================================== */

    async function completeEncounter() {
        if (!encounterId) {
            setActionMessage("Encounter ID is missing.");
            return;
        }

        try {
            setActionLoading(true);
            setActionMessage(null);

            /*
             * Backend endpoint:
             *
             * POST /api/v1/clinical/encounters/<id>/close/
             */

            const response = await fetchWithAuth(
                `/clinical/encounters/${encounterId}/close/`,
                {
                    method: "POST",
                }
            );

            /*
             * Backend returns:
             *
             * {
             *     "message": "Encounter closed"
             * }
             *
             * It does not return the complete encounter object.
             */

            setEncounter((prev: any) => ({
                ...prev,
                status: "CLOSED",
                end_time: new Date().toISOString(),
            }));

            setActionMessage(
                response?.message ||
                    "Encounter completed successfully."
            );
        } catch (error) {
            console.error(
                "Failed to complete encounter:",
                error
            );

            setActionMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to complete encounter."
            );
        } finally {
            setActionLoading(false);
        }
    }

    /* ==========================================================
       ADMIT PATIENT
    ========================================================== */

    async function admitPatient() {
        if (!encounterId) {
            setActionMessage("Encounter ID is missing.");
            return;
        }

        /*
         * The backend admission endpoint requires:
         *
         * POST /api/v1/clinical/admit/
         *
         * Body:
         * {
         *     "encounter": 4,
         *     "bed": BED_ID
         * }
         *
         * We cannot admit a patient without selecting a bed.
         */

        const bedId = window.prompt(
            "Enter the Bed ID to admit this patient:"
        );

        if (!bedId) {
            setActionMessage(
                "Admission cancelled. A bed ID is required."
            );
            return;
        }

        const parsedBedId = Number(bedId);

        if (!Number.isInteger(parsedBedId) || parsedBedId <= 0) {
            setActionMessage(
                "Invalid bed ID. Please enter a valid numeric Bed ID."
            );
            return;
        }

        try {
            setActionLoading(true);
            setActionMessage(null);

            const response = await fetchWithAuth(
                `/clinical/admit/`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        encounter: Number(encounterId),
                        bed: parsedBedId,
                    }),
                }
            );

            /*
             * Backend returns:
             *
             * {
             *     message,
             *     admission_id,
             *     assignment_id,
             *     room,
             *     bed
             * }
             */

            setEncounter((prev: any) => ({
                ...prev,
                status: "ADMITTED",
            }));

            setActionMessage(
                response?.message ||
                    "Patient admitted successfully."
            );
        } catch (error) {
            console.error(
                "Failed to admit patient:",
                error
            );

            setActionMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to admit patient."
            );
        } finally {
            setActionLoading(false);
        }
    }

    /* ==========================================================
       PRINT ENCOUNTER
    ========================================================== */

    function printEncounter() {
        window.print();
    }

    /* ==========================================================
       LOADING
    ========================================================== */

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center p-10">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

                    <p className="text-sm font-medium text-slate-600">
                        Loading Encounter...
                    </p>
                </div>
            </div>
        );
    }

    /* ==========================================================
       ERROR
    ========================================================== */

    if (error) {
        return (
            <div className="p-6">
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                    <h2 className="text-lg font-bold text-red-700">
                        Unable to Load Encounter
                    </h2>

                    <p className="mt-2 whitespace-pre-wrap text-sm text-red-600">
                        {error}
                    </p>

                    <p className="mt-4 text-xs text-red-500">
                        Encounter ID: {encounterId}
                    </p>
                </div>
            </div>
        );
    }

    /* ==========================================================
       ENCOUNTER NOT FOUND
    ========================================================== */

    if (!encounter) {
        return (
            <div className="p-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <h2 className="text-lg font-bold text-slate-800">
                        Encounter Not Found
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        No encounter was found for ID{" "}
                        {encounterId}.
                    </p>
                </div>
            </div>
        );
    }

    /* ==========================================================
       WORKSPACE
    ========================================================== */

    return (
        <div className="space-y-6 p-6 print:bg-white">

            {/* ==================================================
                HEADER
            ================================================== */}

            <EncounterHeader
                encounter={encounter}
                onSave={saveEncounter}
                onComplete={completeEncounter}
                onAdmit={admitPatient}
                onPrint={printEncounter}
                actionLoading={actionLoading}
            />

            {/* ==================================================
                ACTION MESSAGE
            ================================================== */}

            {actionMessage && (
                <div
                    className={`rounded-xl border px-4 py-3 text-sm ${
                        actionMessage
                            .toLowerCase()
                            .includes("failed") ||
                        actionMessage
                            .toLowerCase()
                            .includes("error") ||
                        actionMessage
                            .toLowerCase()
                            .includes("invalid")
                            ? "border-red-200 bg-red-50 text-red-700"
                            : actionMessage
                                .toLowerCase()
                                .includes("cancelled")
                            ? "border-amber-200 bg-amber-50 text-amber-700"
                            : "border-green-200 bg-green-50 text-green-700"
                    }`}
                >
                    {actionMessage}
                </div>
            )}

            {/* ==================================================
                PATIENT SUMMARY
            ================================================== */}

            <PatientSummaryCard
                patient={encounter.patient}
            />

            {/* ==================================================
                VITALS
            ================================================== */}

            <VitalsPanel
                encounterId={encounter.id}
            />

            {/* ==================================================
                CLINICAL NOTES
            ================================================== */}

            <ClinicalNotesPanel
                encounterId={encounter.id}
            />

            {/* ==================================================
                DIAGNOSIS
            ================================================== */}

            <DiagnosisPanel
                encounterId={encounter.id}
            />

            {/* ==================================================
                ORDERS
            ================================================== */}

            <OrdersPanel
                encounterId={encounter.id}
            />

        </div>
    );
}