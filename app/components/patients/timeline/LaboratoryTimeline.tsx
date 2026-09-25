"use client";

import { useEffect, useState } from "react";

import {
  FlaskConical,
  Loader2,
  CheckCircle,
  Clock,
} from "lucide-react";

import { fetchWithAuth } from "@/app/lib/api";

import TimelineEvent from "./TimelineEvent";

interface Props {
  patientId: number;
}

interface LabOrder {
  id: number;
  order_number: string;
  test_name: string;
  specimen: string;
  status: string;
  result?: string;
  verified_by?: string;
  ordered_by?: string;
  created_at: string;
}

export default function LaboratoryTimeline({
  patientId,
}: Props) {

  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, [patientId]);

  async function loadOrders() {
    try {
      setLoading(true);

      const data = await fetchWithAuth(
        `/patients/${patientId}/laboratory/`
      );

      setOrders(data);
    } catch (error) {
      console.error(error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <div className="flex items-center justify-center gap-3">

          <Loader2
            className="animate-spin text-purple-600"
            size={22}
          />

          <span>Loading laboratory history...</span>

        </div>

      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <h2 className="text-xl font-semibold">

          Laboratory History

        </h2>

        <p className="mt-3 text-slate-500">

          No laboratory records found.

        </p>

      </div>
    );
  }

  return (
    <div className="space-y-5">

      <div>

        <h2 className="text-2xl font-bold text-slate-800">

          Laboratory History

        </h2>

        <p className="text-slate-500">

          Orders • Specimens • Results • Verification

        </p>

      </div>

      {orders.map((lab) => (

        <TimelineEvent
          key={lab.id}
          title={lab.test_name}
          subtitle={`Order #${lab.order_number}`}
          description={lab.result || "Awaiting laboratory result"}
          date={new Date(
            lab.created_at
          ).toLocaleDateString()}
          time={new Date(
            lab.created_at
          ).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
          icon={<FlaskConical size={18} />}
          color="bg-purple-600"
        >

          <div className="grid gap-5 md:grid-cols-4">

            <div>

              <p className="text-xs uppercase text-slate-500">

                Specimen

              </p>

              <p className="font-medium">

                {lab.specimen}

              </p>

            </div>

            <div>

              <p className="text-xs uppercase text-slate-500">

                Ordered By

              </p>

              <p className="font-medium">

                {lab.ordered_by || "-"}

              </p>

            </div>

            <div>

              <p className="text-xs uppercase text-slate-500">

                Verified By

              </p>

              <p className="font-medium">

                {lab.verified_by || "Pending"}

              </p>

            </div>

            <div>

              <p className="text-xs uppercase text-slate-500">

                Status

              </p>

              <div className="flex items-center gap-2">

                {lab.status === "COMPLETED" ? (

                  <CheckCircle
                    className="text-green-600"
                    size={16}
                  />

                ) : (

                  <Clock
                    className="text-orange-500"
                    size={16}
                  />

                )}

                <span className="font-medium">

                  {lab.status}

                </span>

              </div>

            </div>

          </div>

          {lab.result && (

            <div className="mt-5 rounded-xl border border-purple-100 bg-purple-50 p-4">

              <p className="text-sm font-semibold text-purple-700">

                Laboratory Result

              </p>

              <p className="mt-2 text-slate-700">

                {lab.result}

              </p>

            </div>

          )}

        </TimelineEvent>

      ))}

    </div>
  );
}