"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { fetchWithAuth } from "@/app/lib/api";

interface Props {
  patientId: number;
}

interface TimelineEvent {
  type: string;
  title: string;
  description?: string;
  time: string;
}

export default function LiveTimeline({
  patientId,
}: Props) {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadTimeline();

    const interval = window.setInterval(() => {
      loadTimeline(true);
    }, 30000);

    return () => {
      window.clearInterval(interval);
    };
  }, [patientId]);

  async function loadTimeline(
    backgroundRefresh = false
  ) {
    try {
      if (backgroundRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await fetchWithAuth(
        `/patients/${patientId}/timeline/`
      );

      if (Array.isArray(data)) {
        setEvents(data);
      } else {
        setEvents([]);
      }
    } catch (error) {
      console.error(
        "Failed to load live timeline:",
        error
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <Loader2
            className="animate-spin text-emerald-600"
            size={22}
          />

          <div>
            <h2 className="font-semibold text-slate-800">
              Live Clinical Timeline
            </h2>

            <p className="text-sm text-slate-500">
              Loading the latest patient events...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-emerald-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-600 p-2 text-white">
            <Activity size={20} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Live Clinical Timeline
            </h2>

            <p className="text-sm text-slate-500">
              Latest clinical activity
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => loadTimeline(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={
              refreshing ? "animate-spin" : ""
            }
          />

          Refresh
        </button>
      </div>

      <div className="p-5">
        {events.length === 0 ? (
          <p className="text-sm text-slate-500">
            No clinical activity found.
          </p>
        ) : (
          <div className="space-y-3">
            {events.slice(0, 5).map((event, index) => (
              <div
                key={`${event.time}-${event.type}-${index}`}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-800">
                      {event.title}
                    </p>

                    <p className="mt-1 text-sm text-slate-600">
                      {event.description ||
                        "Clinical event recorded."}
                    </p>
                  </div>

                  <span className="whitespace-nowrap rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                    {event.type}
                  </span>
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  {new Date(
                    event.time
                  ).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}