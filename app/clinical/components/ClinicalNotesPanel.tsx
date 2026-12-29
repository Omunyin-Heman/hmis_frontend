"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import {
    fetchWithAuth,
    getClinicalNotes,
    createClinicalNote,
    updateClinicalNote,
} from "../../lib/api";

interface Props {
    encounterId: number;
}

export default function ClinicalNotesPanel({
    encounterId,
}: Props) {

    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [noteId, setNoteId] = useState<number | null>(null);

    const [form, setForm] = useState({
        chiefComplaint: "",
        historyPresentingIllness: "",
        pastMedicalHistory: "",
        drugHistory: "",
        familyHistory: "",
        socialHistory: "",
        reviewOfSystems: "",
        physicalExamination: "",
        assessment: "",
        plan: "",
    });

    useEffect(() => {
        let cancelled = false;

        async function loadNotes() {
            try {
                setLoading(true);

                const data = await getClinicalNotes(encounterId);

                if (cancelled) {
                    return;
                }

                const notes = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.results)
                        ? data.results
                        : [];

                if (notes.length === 0) {
                    setNoteId(null);
                    return;
                }

                const latest = notes[0];

                setNoteId(latest.id);

                if (latest.note) {
                    try {
                        const parsed = JSON.parse(latest.note);

                        setForm(prev => ({
                            ...prev,
                            ...parsed,
                        }));
                    } catch {
                        setForm(prev => ({
                            ...prev,
                            assessment: latest.note,
                        }));
                    }
                }

            } catch (error) {
                console.error("Failed to load clinical notes:", error);
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadNotes();

        return () => {
            cancelled = true;
        };
    }, [encounterId]);

    function update(field: string, value: string) {
        setForm(prev => ({
            ...prev,
            [field]: value,
        }));
    }

    async function saveNotes() {

        try {

            setSaving(true);

            const payload = {
                encounter: encounterId,
                note: JSON.stringify(form),
            };

            if (noteId) {
                await updateClinicalNote(noteId, {
                    note: payload.note,
                });
            } else {
                const created = await createClinicalNote(payload);
                setNoteId(created.id);
            }

            alert("Clinical notes saved.");

        } catch (error) {

            console.error("Failed to save clinical notes:", error);
            alert("Failed to save clinical notes.");

        } finally {

            setSaving(false);

        }

    }

    return (

        <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b p-6 flex justify-between items-center">

                <div>

                    <h2 className="text-xl font-bold">
                        Clinical Documentation
                    </h2>

                    <p className="text-sm text-slate-500">
                        Doctor consultation notes
                    </p>

                </div>

                <button
                    onClick={saveNotes}
                    disabled={saving || loading}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
                >
                    <Save size={18} />

                    {saving ? "Saving..." : "Save Notes"}

                </button>

            </div>

            <div className="grid gap-6 p-6">

                <Section
                    title="Chief Complaint"
                    value={form.chiefComplaint}
                    onChange={(v:string)=>update("chiefComplaint",v)}
                />

                <Section
                    title="History of Presenting Illness"
                    value={form.historyPresentingIllness}
                    onChange={(v:string)=>update("historyPresentingIllness",v)}
                />

                <Section
                    title="Past Medical History"
                    value={form.pastMedicalHistory}
                    onChange={(v:string)=>update("pastMedicalHistory",v)}
                />

                <Section
                    title="Drug History"
                    value={form.drugHistory}
                    onChange={(v:string)=>update("drugHistory",v)}
                />

                <Section
                    title="Family History"
                    value={form.familyHistory}
                    onChange={(v:string)=>update("familyHistory",v)}
                />

                <Section
                    title="Social History"
                    value={form.socialHistory}
                    onChange={(v:string)=>update("socialHistory",v)}
                />

                <Section
                    title="Review of Systems"
                    value={form.reviewOfSystems}
                    onChange={(v:string)=>update("reviewOfSystems",v)}
                />

                <Section
                    title="Physical Examination"
                    value={form.physicalExamination}
                    onChange={(v:string)=>update("physicalExamination",v)}
                />

                <Section
                    title="Assessment"
                    value={form.assessment}
                    onChange={(v:string)=>update("assessment",v)}
                />

                <Section
                    title="Plan"
                    value={form.plan}
                    onChange={(v:string)=>update("plan",v)}
                />

            </div>

        </div>

    );

}

function Section({
    title,
    value,
    onChange,
}:{
    title:string;
    value:string;
    onChange:(v:string)=>void;
}){

    return(

        <div>

            <label className="mb-2 block font-semibold">

                {title}

            </label>

            <textarea

                rows={4}

                value={value}

                onChange={(e)=>onChange(e.target.value)}

                className="w-full rounded-xl border border-slate-300 p-4 focus:border-blue-500 focus:outline-none"

            />

        </div>

    );

}