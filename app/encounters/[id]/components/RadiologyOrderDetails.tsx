"use client";

import { useCallback, useEffect, useState } from "react";

import { getRadiologyOrder } from "@/app/lib/api";
import type {
  RadiologyImage,
  RadiologyOrder,
} from "@/app/types/radiology-api";

import RadiologyImageUpload from "./RadiologyImageUpload";
import RadiologyReportEditor from "./RadiologyReportEditor";
import RadiologyWorkflowTimeline from "./RadiologyWorkflowTimeline";

interface Props {
  orderId: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isRadiologyImage(value: unknown): value is RadiologyImage {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.order === "number" &&
    typeof value.image === "string"
  );
}

function isRadiologyOrder(value: unknown): value is RadiologyOrder {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.study_type === "number" &&
    typeof value.priority === "string" &&
    typeof value.status === "string" &&
    typeof value.clinical_indication === "string"
  );
}

function formatDate(value: string | null | undefined, fallback: string) {
  if (!value) return fallback;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return fallback;

  return date.toLocaleString();
}

export default function RadiologyOrderDetails({ orderId }: Props) {
  const [order, setOrder] = useState<RadiologyOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrder = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data: unknown = await getRadiologyOrder(orderId);

      if (!isRadiologyOrder(data)) {
        throw new Error("The server returned an invalid radiology order.");
      }

      const images = Array.isArray(data.images)
        ? data.images.filter(isRadiologyImage)
        : [];

      setOrder({
        ...data,
        images,
      });
    } catch (err) {
      console.error("Unable to load radiology order:", err);
      setOrder(null);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load radiology order."
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (orderId) {
      void Promise.resolve().then(() => loadOrder());
    }
  }, [orderId, loadOrder]);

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
        <p className="text-red-600">
          {error || "Unable to load radiology order."}
        </p>
        <button
          type="button"
          onClick={() => void loadOrder()}
          className="mt-3 rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
        >
          Retry
        </button>
      </div>
    );
  }

  const images = order.images ?? [];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-white p-6">
        <h2 className="mb-6 text-xl font-bold">
          Radiology Order Details
        </h2>

        <div className="grid gap-5 md:grid-cols-2">
          <Info
            label="Study"
            value={order.study_name || `Study #${order.study_type}`}
          />

          <Info label="Priority" value={order.priority} />

          <Info label="Status" value={order.status} />

          <Info
            label="Patient"
            value={order.patient_name || "Unknown Patient"}
          />

          <Info
            label="Scheduled"
            value={formatDate(order.scheduled_date, "Not Scheduled")}
          />

          <Info
            label="Performed"
            value={formatDate(order.performed_date, "Pending")}
          />
        </div>

        <div className="mt-6">
          <div className="mb-2 font-semibold">
            Clinical Indication
          </div>

          <div className="rounded-lg bg-gray-50 p-4">
            {order.clinical_indication || "None provided."}
          </div>
        </div>
      </div>

      <RadiologyImageUpload
        orderId={order.id}
        onUploaded={loadOrder}
      />

      <div className="rounded-xl border bg-white">
        <div className="border-b px-6 py-4">
          <h3 className="font-bold">Uploaded Images</h3>
        </div>

        {images.length > 0 ? (
          <div className="divide-y">
            {images.map((image) => (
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
                    {formatDate(image.uploaded_at, "Date unavailable")}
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

      <RadiologyReportEditor orderId={order.id} onUpdated={loadOrder} />

      <RadiologyWorkflowTimeline
        status={order.status}
        reportStatus={order.report?.status}
        hasImages={images.length > 0}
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
      <div className="text-sm text-gray-500">{label}</div>
      <div className="font-semibold">{value}</div>
    </div>
  );
}
