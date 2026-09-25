"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { fetchWithAuth } from "../../lib/api";

interface Props {
    encounterId: number;
}

export default function ClinicalNotesPanel({
    encounterId,
}: Props) {

    const [saving, setSaving] = useState(false);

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

    function update(field: string, value: string) {
        setForm(prev => ({
            ...prev,
            [field]: value,
        }));
    }

    async function saveNotes() {

        try {

            setSaving(true);

            await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/clinical/notes/`,
                {
                    method: "POST",

                    credentials: "include",

                    headers: {
                        "Content-Type": "application/json",
                    },

                    body: JSON.stringify({

                        encounter: encounterId,

                        note: JSON.stringify(form),

                    }),

                }
            );

            alert("Clinical notes saved.");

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
                    disabled={saving}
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