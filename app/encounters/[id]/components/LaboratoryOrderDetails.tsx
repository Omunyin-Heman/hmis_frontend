"use client";

import { useEffect, useState } from "react";

import { getLabOrder } from "@/app/lib/api";

import LaboratorySampleCollection from "./../components/LaboratorySampleCollection";
import LaboratoryResultEditor from "./../components/LaboratoryResultEditor";
import LaboratoryWorkflowTimeline from "./../components/LaboratoryWorkflowTimeline";

interface Props {
  orderId: number;
}

export default function LaboratoryOrderDetails({
  orderId,
}: Props) {
  const [order, setOrder] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  async function loadOrder() {
    try {
      setLoading(true);

      const data = await getLabOrder(orderId);

      setOrder(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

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

      {/* ORDER INFORMATION */}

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
                ? new Date(
                    order.created_at
                  ).toLocaleString()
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

              {order.items.map((item: any) => (

                <div
                  key={item.id}
                  className="rounded-lg border p-3"
                >
                  <div className="font-medium">
                    {item.test_detail?.name ??
                      item.test?.name}
                  </div>

                  <div className="text-sm text-gray-500">
                    {item.test_detail?.category}

                    {item.test_detail?.specimen_type &&
                      ` • ${item.test_detail.specimen_type}`}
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

      {/* SAMPLE COLLECTION */}

      <LaboratorySampleCollection
        order={order}
        onUpdated={loadOrder}
      />

      {/* RESULT ENTRY */}

      <LaboratoryResultEditor
        order={order}
        onSaved={loadOrder}
      />

      {/* WORKFLOW */}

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