"use client";

import { useEffect, useState } from "react";
import {
  FileText,
  Loader2,
} from "lucide-react";

import { fetchWithAuth } from "@/app/lib/api";
import TimelineEvent from "./TimelineEvent";

interface Props {
  patientId: number;
}

interface ClinicalNote {
  id: number;
  note: string;
  author?: string | null;
  created_at: string;
  updated_at?: string;
}

export default function ClinicalNotesTimeline({
  patientId,
}: Props) {
  const [notes, setNotes] = useState<ClinicalNote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotes();
  }, [patientId]);

  async function loadNotes() {
    try {
      setLoading(true);

      /*
       * The unified patient timeline already contains
       * Clinical Notes, so we use it instead of creating
       * another backend endpoint.
       */
      const timeline = await fetchWithAuth(
        `/patients/${patientId}/timeline/`
      );

      const noteEvents = Array.isArray(timeline)
        ? timeline.filter(
            (event: any) => event.type === "Notes"
          )
        : [];

      const mappedNotes: ClinicalNote[] =
        noteEvents.map((event: any, index: number) => ({
          id: event.data?.note_id ?? index,
          note:
            event.description ??
            "No clinical note recorded.",
          author:
            event.data?.author ?? null,
          created_at: event.time,
          updated_at: event.time,
        }));

      setNotes(mappedNotes);
    } catch (error) {
      console.error(
        "Failed to load clinical notes timeline:",
        error
      );

      setNotes([]);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-center gap-3">
          <Loader2
            className="animate-spin text-blue-600"
            size={22}
          />

          <span>Loading clinical notes...</span>
        </div>
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h2 className="text-xl font-semibold">
          Clinical Notes
        </h2>

        <p className="mt-3 text-slate-500">
          No clinical notes found.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Clinical Notes
        </h2>

        <p className="text-slate-500">
          Clinical documentation and patient care notes
        </p>
      </div>

      {notes.map((note) => (
        <TimelineEvent
          key={note.id}
          title="Clinical Note"
          subtitle={`Author: ${
            note.author || "Not recorded"
          }`}
          description={note.note}
          date={new Date(
            note.created_at
          ).toLocaleDateString()}
          time={new Date(
            note.created_at
          ).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
          icon={<FileText size={18} />}
          color="bg-blue-600"
        >
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase text-slate-500">
                Author
              </p>

              <p className="font-medium">
                {note.author || "Not recorded"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-700">
                Clinical Documentation
              </p>

              <p className="mt-2 whitespace-pre-wrap text-slate-700">
                {note.note}
              </p>
            </div>
          </div>
        </TimelineEvent>
      ))}
    </div>
  );
}