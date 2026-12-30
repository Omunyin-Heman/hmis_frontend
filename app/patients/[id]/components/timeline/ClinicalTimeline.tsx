"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import TimelineItem from "./TimelineItem";
import TimelineFilters from "./TimelineFilters";

import { getPatientTimeline } from "@/app/lib/api";

interface TimelineEvent {
  type: string;
  title: string;
  description: string;
  time: string;
}

interface ClinicalTimelineProps {
  patientId: number;
}

export default function ClinicalTimeline({
  patientId,
}: ClinicalTimelineProps) {
  const [filter, setFilter] = useState("All");

  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);

  const [loading, setLoading] = useState(true);

  const loadTimeline = useCallback(async (active: () => boolean = () => true) => {
    try {
      const data = await getPatientTimeline(patientId);

      if (active()) {
        setTimeline(data);
      }
    } catch (error) {
      console.error("Failed to load timeline", error);

      if (active()) {
        setTimeline([]);
      }
    } finally {
      if (active()) {
        setLoading(false);
      }
    }
  }, [patientId]);

  useEffect(() => {
    let mounted = true;

    void Promise.resolve().then(() => loadTimeline(() => mounted));

    return () => {
      mounted = false;
    };
  }, [loadTimeline]);

  function getColor(type: string) {
    switch (type) {
      case "Vitals":
        return "bg-green-500";

      case "Notes":
        return "bg-blue-500";

      case "Diagnosis":
        return "bg-red-500";

      case "Treatment":
        return "bg-purple-500";
        
      case "Order":
        return "bg-orange-500";

      case "Lab":
        return "bg-yellow-500";

      case "Admission":
        return "bg-pink-500";

      case "Procedure":
        return "bg-indigo-500";

      case "Referral":
        return "bg-orange-500";

      default:
        return "bg-gray-500";
    }
  }

  const filteredTimeline = useMemo(() => {
    if (filter === "All") return timeline;

    return timeline.filter(
      (item) => item.type === filter
    );
  }, [timeline, filter]);

  return (
    <div className="rounded-xl bg-white shadow p-6">

      <div className="flex items-center justify-between mb-6">

        <h2 className="text-xl font-bold">

          Clinical Timeline

        </h2>

        <button
          onClick={() => {
            setLoading(true);
            void loadTimeline();
          }}
          className="text-sm text-blue-600 hover:underline"
        >
          Refresh
        </button>

      </div>

      <TimelineFilters
        selected={filter}
        onChange={setFilter}
      />

      {loading && (
        <div className="py-10 text-center text-gray-500">

          Loading timeline...

        </div>
      )}

      {!loading && filteredTimeline.length === 0 && (
        <div className="py-10 text-center text-gray-500">

          No clinical events found.

        </div>
      )}

      {!loading &&
        filteredTimeline.map((item, index) => (
          <TimelineItem
            key={index}
            title={item.title}
            description={item.description}
            time={new Date(item.time).toLocaleString()}
            color={getColor(item.type)}
          />
        ))}

    </div>
  );
}