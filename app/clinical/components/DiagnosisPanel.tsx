"use client";

import { useEffect, useState } from "react";
import {
    Search,
    Plus,
    Trash2,
    Loader2,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";
import { fetchWithAuth } from "../../lib/api";

interface Props {
    encounterId: number;
}

interface ICDResult {
    code: string;
    title: string;
    uri: string;
    is_leaf: boolean;
    release: string;
}

interface Diagnosis {
    id: number;
    encounter?: number;
    code: string;
    name: string;
    coding_system?: string;
    coding_uri?: string;
    coding_release?: string;
    is_primary?: boolean;
    created_at?: string;
}

export default function DiagnosisPanel({
    encounterId,
}: Props) {
    const [query, setQuery] = useState("");

    const [results, setResults] = useState<ICDResult[]>([]);

    const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);

    const [loadingSearch, setLoadingSearch] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);

    const [loadingDiagnoses, setLoadingDiagnoses] =
        useState(false);

    const [addingDiagnosis, setAddingDiagnosis] =
        useState(false);

    const [deletingId, setDeletingId] =
        useState<number | null>(null);

    const [error, setError] = useState<string | null>(null);

    /* ==========================================================
       LOAD EXISTING DIAGNOSES
    ========================================================== */

    useEffect(() => {
        if (!encounterId) {
            return;
        }

        async function loadDiagnoses() {
            try {
                setLoadingDiagnoses(true);
                setError(null);

                const data = await fetchWithAuth(
                    `/clinical/diagnosis/?encounter=${encounterId}`
                );

                /*
                 * Django REST Framework may return either:
                 *
                 * [
                 *   {...},
                 * ]
                 *
                 * or:
                 *
                 * {
                 *   count: 1,
                 *   results: [...]
                 * }
                 */

                if (Array.isArray(data)) {
                    setDiagnoses(data);
                } else if (
                    data &&
                    Array.isArray(data.results)
                ) {
                    setDiagnoses(data.results);
                } else {
                    setDiagnoses([]);
                }
            } catch (err) {
                console.error(
                    "Failed to load diagnoses:",
                    err
                );

                setDiagnoses([]);

                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load diagnoses."
                );
            } finally {
                setLoadingDiagnoses(false);
            }
        }

        loadDiagnoses();
    }, [encounterId]);

    /* ==========================================================
       WHO ICD-11 MMS SEARCH
    ========================================================== */

    useEffect(() => {
        setSearchError(null);

        if (query.trim().length < 1) {
            setResults([]);
            setLoadingSearch(false);
            return;
        }

        let cancelled = false;

        const timer = setTimeout(async () => {
            try {
                setLoadingSearch(true);

                const data = await fetchWithAuth(
                    `/clinical/icd11/?q=${encodeURIComponent(
                        query.trim()
                    )}`
                );

                if (cancelled) {
                    return;
                }

                if (!data || !Array.isArray(data.results)) {
                    throw new Error("Unexpected ICD-11 search response.");
                }

                setResults(
                    data.results.map((item: any) => ({
                        code: item.code,
                        title: item.title,
                        uri: item.uri,
                        is_leaf: item.is_leaf,
                        release: data.release,
                    }))
                );
            } catch (err) {
                if (cancelled) {
                    return;
                }

                console.error(
                    "Failed to search ICD-11:",
                    err
                );

                setResults([]);
                setSearchError(
                    "ICD-11 search is temporarily unavailable. Please try again."
                );
            } finally {
                if (!cancelled) {
                    setLoadingSearch(false);
                }
            }
        }, 120);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [query]);

    /* ==========================================================
       ADD DIAGNOSIS
    ========================================================== */

    async function addDiagnosis(icd: ICDResult) {
        if (!encounterId) {
            return;
        }

        if (!icd.is_leaf) {
            setError(
                "Select a specific ICD-11 MMS diagnosis, not a category."
            );
            return;
        }

        /*
         * Prevent duplicate diagnosis in the current encounter.
         */

        const alreadyExists = diagnoses.some(
            (diagnosis) =>
                diagnosis.code === icd.code &&
                diagnosis.coding_system === "ICD11_MMS"
        );

        if (alreadyExists) {
            setQuery("");
            setResults([]);

            setError(
                `${icd.code} - ${icd.title} has already been added.`
            );

            return;
        }

        try {
            setAddingDiagnosis(true);
            setError(null);


            const diagnosis = await fetchWithAuth(
                `/clinical/diagnosis/`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",
                    },

                    body: JSON.stringify({
                        encounter: encounterId,
                        code: icd.code,
                        name: icd.title,
                        coding_system: "ICD11_MMS",
                        coding_uri: icd.uri,
                        coding_release: icd.release,

                        /*
                         * First diagnosis becomes primary.
                         */
                        is_primary:
                            diagnoses.length === 0,
                    }),
                }
            );

            if (!diagnosis) {
                throw new Error(
                    "The server did not return the created diagnosis."
                );
            }

            /*
             * Add the newly created diagnosis
             * immediately to the UI.
             */

            setDiagnoses((prev) => [
                ...prev,
                diagnosis,
            ]);

            setQuery("");
            setResults([]);
        } catch (err) {
            console.error(
                "Failed to add diagnosis:",
                err
            );

            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to add diagnosis."
            );
        } finally {
            setAddingDiagnosis(false);
        }
    }

    /* ==========================================================
       DELETE DIAGNOSIS
    ========================================================== */

    async function removeDiagnosis(
        diagnosis: Diagnosis
    ) {
        if (!diagnosis.id) {
            return;
        }

        const confirmed = window.confirm(
            `Remove ${diagnosis.code} - ${diagnosis.name} from this encounter?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setDeletingId(diagnosis.id);
            setError(null);

            await fetchWithAuth(
                `/clinical/diagnosis/${diagnosis.id}/`,
                {
                    method: "DELETE",
                }
            );

            /*
             * Remove it from the local UI after
             * successful backend deletion.
             */

            setDiagnoses((prev) =>
                prev.filter(
                    (item) =>
                        item.id !== diagnosis.id
                )
            );
        } catch (err) {
            console.error(
                "Failed to delete diagnosis:",
                err
            );

            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to remove diagnosis."
            );
        } finally {
            setDeletingId(null);
        }
    }

    /* ==========================================================
       SET PRIMARY DIAGNOSIS
    ========================================================== */

    async function setPrimaryDiagnosis(
        diagnosis: Diagnosis
    ) {
        if (!diagnosis.id) {
            return;
        }

        try {
            setError(null);

            const updated = await fetchWithAuth(
                `/clinical/diagnosis/${diagnosis.id}/`,
                {
                    method: "PATCH",

                    headers: {
                        "Content-Type":
                            "application/json",
                    },

                    body: JSON.stringify({
                        is_primary: true,
                    }),
                }
            );

            /*
             * If backend returns the updated object,
             * use it. Otherwise update locally.
             */

            if (updated) {
                setDiagnoses((prev) =>
                    prev.map((item) => ({
                        ...item,
                        is_primary:
                            item.id ===
                            diagnosis.id,
                    }))
                );
            } else {
                setDiagnoses((prev) =>
                    prev.map((item) => ({
                        ...item,
                        is_primary:
                            item.id ===
                            diagnosis.id,
                    }))
                );
            }
        } catch (err) {
            console.error(
                "Failed to set primary diagnosis:",
                err
            );

            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to set primary diagnosis."
            );
        }
    }

    /* ==========================================================
       RENDER
    ========================================================== */

    return (
        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

            {/* ==================================================
                HEADER
            ================================================== */}

            <div className="border-b p-6">

                <div className="flex items-start justify-between gap-4">

                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Diagnosis
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            ICD-11 MMS Diagnosis Entry
                        </p>
                    </div>

                    {diagnoses.length > 0 && (
                        <div className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                            {diagnoses.length}{" "}
                            {diagnoses.length === 1
                                ? "Diagnosis"
                                : "Diagnoses"}
                        </div>
                    )}

                </div>

            </div>

            {/* ==================================================
                ERROR
            ================================================== */}

            {error && (
                <div className="mx-6 mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">

                    <AlertCircle
                        size={20}
                        className="mt-0.5 shrink-0 text-red-600"
                    />

                    <div className="text-sm text-red-700">
                        <div className="font-semibold">
                            Diagnosis Error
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
                CONTENT
            ================================================== */}

            <div className="space-y-6 p-6">

                {/* ==================================================
                    ICD SEARCH
                ================================================== */}

                <div>

                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Search ICD-11 MMS Diagnosis
                    </label>

                    <div className="relative">

                        <Search
                            className="absolute left-3 top-3.5 text-slate-400"
                            size={18}
                        />

                        <input
                            type="text"
                            value={query}
                            onChange={(e) =>
                                setQuery(
                                    e.target.value
                                )
                            }
                            placeholder="Search diagnosis by name or ICD-11 code..."
                            className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        {loadingSearch && (
                            <Loader2
                                size={18}
                                className="absolute right-4 top-3.5 animate-spin text-blue-600"
                            />
                        )}

                    </div>

                    {/* ==================================================
                        SEARCH RESULTS
                    ================================================== */}

                    {results.length > 0 && (
                        <div className="relative z-50">

                            <div className="absolute mt-2 max-h-80 w-full overflow-auto rounded-2xl border border-slate-200 bg-white shadow-xl">

                                {results.map((item) => {

                                    const alreadyAdded =
                                        diagnoses.some(
                                            (diagnosis) =>
                                                diagnosis.code ===
                                                item.code
                                        );

                                    return (
                                        <button
                                            key={item.code}
                                            type="button"
                                            disabled={
                                                addingDiagnosis ||
                                                alreadyAdded ||
                                                !item.is_leaf
                                            }
                                            onClick={() =>
                                                addDiagnosis(
                                                    item
                                                )
                                            }
                                            className={`flex w-full items-center justify-between border-b border-slate-100 px-4 py-4 text-left last:border-b-0 ${
                                                alreadyAdded || !item.is_leaf
                                                    ? "cursor-not-allowed bg-slate-50 opacity-60"
                                                    : "hover:bg-blue-50"
                                            }`}
                                        >

                                            <div className="min-w-0">

                                                <div className="font-semibold text-slate-900">
                                                    {item.title}
                                                </div>

                                                <div className="mt-1 text-xs font-medium text-slate-500">
                                                    ICD-11:{" "}
                                                    {item.code}
                                                </div>

                                            </div>

                                            <div className="ml-4 shrink-0">

                                                {alreadyAdded ? (
                                                    <CheckCircle2
                                                        size={
                                                            20
                                                        }
                                                        className="text-green-600"
                                                    />
                                                ) : (
                                                    <Plus
                                                        size={
                                                            20
                                                        }
                                                        className="text-blue-600"
                                                    />
                                                )}

                                            </div>

                                        </button>
                                    );
                                })}

                            </div>

                        </div>
                    )}

                    {/* ==================================================
                        NO SEARCH RESULTS
                    ================================================== */}

                    {query.trim().length >= 1 &&
                        !loadingSearch &&
                        results.length === 0 && (
                            <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                                {searchError
                                    ? searchError
                                    : `No ICD-11 diagnosis found for "${query}".`}
                            </div>
                        )}

                </div>

                {/* ==================================================
                    EXISTING DIAGNOSES
                ================================================== */}

                <div>

                    <div className="mb-3 flex items-center justify-between">

                        <h3 className="font-semibold text-slate-800">
                            Encounter Diagnoses
                        </h3>

                        {loadingDiagnoses && (
                            <div className="flex items-center gap-2 text-sm text-slate-500">

                                <Loader2
                                    size={16}
                                    className="animate-spin"
                                />

                                Loading...
                            </div>
                        )}

                    </div>

                    {/* ==================================================
                        LOADING
                    ================================================== */}

                    {loadingDiagnoses && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">

                            <Loader2
                                size={28}
                                className="mx-auto animate-spin text-blue-600"
                            />

                            <p className="mt-3 text-sm text-slate-500">
                                Loading encounter diagnoses...
                            </p>

                        </div>
                    )}

                    {/* ==================================================
                        EMPTY
                    ================================================== */}

                    {!loadingDiagnoses &&
                        diagnoses.length === 0 && (
                            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">

                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">

                                    <Search
                                        size={22}
                                        className="text-slate-400"
                                    />

                                </div>

                                <p className="mt-3 font-medium text-slate-600">
                                    No diagnosis added.
                                </p>

                                <p className="mt-1 text-sm text-slate-500">
                                    Search the WHO ICD-11 MMS classification above to add a diagnosis to this encounter.
                                </p>

                            </div>
                        )}

                    {/* ==================================================
                        DIAGNOSIS LIST
                    ================================================== */}

                    {!loadingDiagnoses &&
                        diagnoses.length > 0 && (
                            <div className="space-y-3">

                                {diagnoses.map(
                                    (
                                        diagnosis
                                    ) => (
                                        <div
                                            key={
                                                diagnosis.id
                                            }
                                            className={`rounded-2xl border p-4 transition ${
                                                diagnosis.is_primary
                                                    ? "border-blue-300 bg-blue-50"
                                                    : "border-slate-200 bg-white"
                                            }`}
                                        >

                                            <div className="flex items-center justify-between gap-4">

                                                {/* ==================================================
                                                    DIAGNOSIS DETAILS
                                                ================================================== */}

                                                <div className="min-w-0">

                                                    <div className="flex flex-wrap items-center gap-2">

                                                        <h4 className="font-semibold text-slate-900">
                                                            {
                                                                diagnosis.name
                                                            }
                                                        </h4>

                                                        {diagnosis.is_primary && (
                                                            <span className="rounded-full bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white">
                                                                Primary
                                                            </span>
                                                        )}

                                                    </div>

                                                    <div className="mt-1 text-sm text-slate-500">
                                                        {diagnosis.coding_system === "ICD11_MMS" ? "ICD-11: " : "ICD-10: "}
                                                        <span className="font-medium text-slate-700">
                                                            {
                                                                diagnosis.code
                                                            }
                                                        </span>
                                                    </div>

                                                </div>

                                                {/* ==================================================
                                                    ACTIONS
                                                ================================================== */}

                                                <div className="flex shrink-0 items-center gap-2">

                                                    {!diagnosis.is_primary && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setPrimaryDiagnosis(
                                                                    diagnosis
                                                                )
                                                            }
                                                            className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50"
                                                        >
                                                            Set Primary
                                                        </button>
                                                    )}

                                                    <button
                                                        type="button"
                                                        disabled={
                                                            deletingId ===
                                                            diagnosis.id
                                                        }
                                                        onClick={() =>
                                                            removeDiagnosis(
                                                                diagnosis
                                                            )
                                                        }
                                                        className="rounded-lg p-2 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                        title="Remove diagnosis"
                                                    >

                                                        {deletingId ===
                                                        diagnosis.id ? (
                                                            <Loader2
                                                                size={
                                                                    18
                                                                }
                                                                className="animate-spin text-red-600"
                                                            />
                                                        ) : (
                                                            <Trash2
                                                                size={
                                                                    18
                                                                }
                                                                className="text-red-600"
                                                            />
                                                        )}

                                                    </button>

                                                </div>

                                            </div>

                                        </div>
                                    )
                                )}

                            </div>
                        )}

                </div>

            </div>

        </div>
    );
}
