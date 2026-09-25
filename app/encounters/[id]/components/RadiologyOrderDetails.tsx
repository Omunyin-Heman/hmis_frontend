"use client";

import { useEffect, useState } from "react";

import { getRadiologyOrder } from "@/app/lib/api";

import RadiologyImageUpload from "./RadiologyImageUpload";
import RadiologyReportEditor from "./RadiologyReportEditor";
import RadiologyWorkflowTimeline from "./RadiologyWorkflowTimeline";

interface Props {
  orderId: number;
}

export default function RadiologyOrderDetails({
  orderId,
}: Props) {
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function loadOrder() {
    try {
      setLoading(true);

      const data = await getRadiologyOrder(orderId);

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
        Loading radiology order...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="rounded-xl border bg-white p-6">
        Unable to load radiology order.
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Order Information */}

      <div className="rounded-xl border bg-white p-6">

        <h2 className="text-xl font-bold mb-6">
          Radiology Order Details
        </h2>

        <div className="grid md:grid-cols-2 gap-5">

          <Info
            label="Study"
            value={
              order.study_name ??
              order.study_type?.name ??
              "—"
            }
          />

          <Info
            label="Priority"
            value={order.priority ?? "—"}
          />

          <Info
            label="Status"
            value={order.status ?? "—"}
          />

          <Info
            label="Patient"
            value={
              order.patient_name ??
              order.patient?.full_name ??
              "—"
            }
          />

          <Info
            label="Scheduled"
            value={
              order.scheduled_date ??
              "Not Scheduled"
            }
          />

          <Info
            label="Performed"
            value={
              order.performed_date ??
              "Pending"
            }
          />

        </div>

        <div className="mt-6">

          <div className="font-semibold mb-2">
            Clinical Indication
          </div>

          <div className="rounded-lg bg-gray-50 p-4">
            {order.indication || "None"}
          </div>

        </div>

      </div>

      {/* Upload Images */}

      <RadiologyImageUpload
        orderId={order.id}
        onUploaded={loadOrder}
      />

      {/* Uploaded Images */}

      <div className="rounded-xl border bg-white">

        <div className="border-b px-6 py-4">

          <h3 className="font-bold">
            Uploaded Images
          </h3>

        </div>

        {order.images?.length ? (

          <div className="divide-y">

            {order.images.map((image: any) => (

              <div
                key={image.id}
                className="flex items-center justify-between px-6 py-4"
              >

                <div>

                  <div className="font-medium">
                    {image.description || "Radiology Image"}
                  </div>

                  <div className="text-sm text-gray-500">
                    Uploaded{" "}
                    {image.uploaded_at
                      ? new Date(
                          image.uploaded_at
                        ).toLocaleString()
                      : ""}
                  </div>

                </div>

                {image.image && (

                  <a
                    href={image.image}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
                  >
                    View Image
                  </a>

                )}

              </div>

            ))}

          </div>

        ) : (

          <div className="p-8 text-center text-gray-500">
            No images uploaded yet.
          </div>

        )}

      </div>

      {/* Radiology Report */}

      <RadiologyReportEditor
        orderId={order.id}
      />

      {/* Workflow */}

      <RadiologyWorkflowTimeline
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