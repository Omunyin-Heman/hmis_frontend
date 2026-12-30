"use client";

import { useCallback, useEffect, useState } from "react";

import { getLabOrder } from "@/app/lib/api";

import LaboratorySampleCollection from "./../components/LaboratorySampleCollection";
import LaboratoryResultEditor from "./../components/LaboratoryResultEditor";
import LaboratoryWorkflowTimeline from "./../components/LaboratoryWorkflowTimeline";
import type { LabOrderDetail } from "./LaboratoryTypes";

interface Props {
  orderId: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isLabOrderDetail(value: unknown): value is LabOrderDetail {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.status === "string" &&
    typeof value.priority === "string"
  );
}

export default function LaboratoryOrderDetails({
  orderId,
}: Props) {
  const [order, setOrder] = useState<LabOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOrder = useCallback(
    async (active: () => boolean = () => true) => {
      try {
        setLoading(true);

        const response: unknown = await getLabOrder(orderId);

        if (!active()) return;

        if (!isLabOrderDetail(response)) {
          setOrder(null);
          console.error("Unexpected laboratory order response.");
          return;
        }

        setOrder(response);
      } catch (error) {
        if (!active()) return;

        console.error(error);
        setOrder(null);
      } finally {
        if (active()) {
          setLoading(false);
        }
      }
    },
    [orderId]
  );

  useEffect(() => {
    let mounted = true;

    void Promise.resolve().then(() => {
      if (orderId) {
        void loadOrder(() => mounted);
      } else {
        setOrder(null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
    };
  }, [orderId, loadOrder]);

  if (loading) {
    return (
      <div className="rounded-xl border bg-white p-6">
        Loading laboratory order...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="rounded-xl border bg-white p-6">
        Unable to load laboratory order.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-white p-6">
        <h2 className="mb-6 text-xl font-bold">
          Laboratory Order Details
        </h2>

        <div className="grid gap-5 md:grid-cols-2">
          <Info
            label="Patient"
            value={order.patient_name ?? "—"}
          />

          <Info
            label="Priority"
            value={order.priority}
          />

          <Info
            label="Status"
            value={order.status}
          />

          <Info
            label="Ordered By"
            value={order.ordered_by_name ?? "—"}
          />

          <Info
            label="Created"
            value={
              order.created_at
                ? new Date(order.created_at).toLocaleString()
                : "—"
            }
          />
        </div>

        <div className="mt-8">
          <div className="mb-3 font-semibold">
            Requested Tests
          </div>

          {order.items?.length ? (
            <div className="space-y-2">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border p-3"
                >
                  <div className="font-medium">
                    {item.test_detail?.name ?? item.test?.name ?? "Unnamed test"}
                  </div>

                  <div className="text-sm text-gray-500">
                    {item.test_detail?.category ?? ""}

                    {item.test_detail?.specimen_type
                      ? ` • ${item.test_detail.specimen_type}`
                      : ""}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-gray-500">
              No requested tests.
            </div>
          )}
        </div>
      </div>

      <LaboratorySampleCollection
        order={order}
        onUpdated={loadOrder}
      />

      <LaboratoryResultEditor
        order={order}
        onSaved={loadOrder}
      />

      <LaboratoryWorkflowTimeline
        status={order.status}
      />
    </div>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <div className="text-sm text-gray-500">
        {label}
      </div>

      <div className="font-semibold">
        {value}
      </div>
    </div>
  );
}
