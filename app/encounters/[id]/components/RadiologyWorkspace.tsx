"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getRadiologyStudyTypes,
  getRadiologyOrders,
  createRadiologyOrder,
} from "@/app/lib/api";

import type {
  RadiologyOrder,
  RadiologyPriority,
  RadiologyStudyType,
} from "@/app/types/radiology-api";

import RadiologyOrderCard from "./RadiologyOrderCard";
import RadiologyOrderDetails from "./RadiologyOrderDetails";

interface Props {
  patientId: number;
  encounterId: number;
}

interface RadiologyRequest {
  study_type: string;
  priority: RadiologyPriority;
  indication: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isStudyType(value: unknown): value is RadiologyStudyType {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.name === "string" &&
    typeof value.modality === "string"
  );
}

function isRadiologyOrder(value: unknown): value is RadiologyOrder {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.patient === "number" &&
    typeof value.clinical_indication === "string" &&
    typeof value.priority === "string" &&
    typeof value.status === "string"
  );
}

function asList<T>(
  value: unknown,
  guard: (item: unknown) => item is T
): T[] {
  let items: unknown[] = [];

  if (Array.isArray(value)) {
    items = value;
  } else if (isRecord(value) && Array.isArray(value.results)) {
    items = value.results;
  }

  return items.filter(guard);
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "The operation could not be completed.";
}

export default function RadiologyWorkspace({
  patientId,
  encounterId,
}: Props) {
  const [studyTypes, setStudyTypes] = useState<RadiologyStudyType[]>([]);
  const [orders, setOrders] = useState<RadiologyOrder[]>([]);
  const [selectedOrder, setSelectedOrder] =
    useState<RadiologyOrder | null>(null);

  const [loading, setLoading] = useState(false);
  const [studyTypesError, setStudyTypesError] = useState("");
  const [ordersError, setOrdersError] = useState("");
  const [saveError, setSaveError] = useState("");

  const [request, setRequest] = useState<RadiologyRequest>({
    study_type: "",
    priority: "Routine",
    indication: "",
  });

  const loadStudyTypes = useCallback(
    async (active: () => boolean = () => true) => {
      try {
        const response: unknown = await getRadiologyStudyTypes();

        if (!active()) return;

        setStudyTypes(asList(response, isStudyType));
        setStudyTypesError("");
      } catch (error) {
        if (active()) {
          console.error("Unable to load radiology study types:", error);
          setStudyTypesError(errorMessage(error));
        }
      }
    },
    []
  );

  const loadOrders = useCallback(
    async (active: () => boolean = () => true) => {
      try {
        const response: unknown = await getRadiologyOrders(encounterId);

        if (!active()) return;

        const list = asList(response, isRadiologyOrder);

        setOrders(list);

        setSelectedOrder((previous) => {
          if (previous) {
            const refreshed = list.find(
              (order) => order.id === previous.id
            );

            if (refreshed) return refreshed;
          }

          return list[0] ?? null;
        });

        setOrdersError("");
      } catch (error) {
        if (active()) {
          console.error("Unable to load radiology orders:", error);
          setOrdersError(errorMessage(error));
        }
      }
    },
    [encounterId]
  );

  useEffect(() => {
    let mounted = true;

    void Promise.resolve().then(() => {
      void loadStudyTypes(() => mounted);
      void loadOrders(() => mounted);
    });

    return () => {
      mounted = false;
    };
  }, [loadStudyTypes, loadOrders]);

  function update(
    field: keyof RadiologyRequest,
    value: string
  ) {
    setRequest((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function saveRadiologyRequest() {
    if (!request.study_type) {
      alert("Select a study.");
      return;
    }

    if (!request.indication.trim()) {
      alert("Enter the clinical indication.");
      return;
    }

    try {
      setLoading(true);
      setSaveError("");

      await createRadiologyOrder({
        patient: patientId,
        encounter: encounterId,
        study_type: Number(request.study_type),
        priority: request.priority,
        clinical_indication: request.indication.trim(),
      });

      await loadOrders();

      setRequest({
        study_type: "",
        priority: "Routine",
        indication: "",
      });

      alert("Radiology order created.");
    } catch (error) {
      console.error("Unable to create radiology order:", error);
      setSaveError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* CREATE ORDER */}
      <div className="rounded-xl border bg-white p-6">
        <h2 className="text-2xl font-bold">
          New Radiology Order
        </h2>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block font-semibold">
              Imaging Study
            </label>

            <select
              className="w-full rounded-lg border p-3"
              value={request.study_type}
              onChange={(event) =>
                update("study_type", event.target.value)
              }
            >
              <option value="">Select Study</option>

              {studyTypes.map((study) => (
                <option key={study.id} value={study.id}>
                  {study.name} ({study.modality})
                </option>
              ))}
            </select>

            {studyTypesError && (
              <p className="mt-2 text-sm text-red-600">
                Unable to load study types: {studyTypesError}
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block font-semibold">
              Priority
            </label>

            <select
              className="w-full rounded-lg border p-3"
              value={request.priority}
              onChange={(event) =>
                update("priority", event.target.value)
              }
            >
              <option value="Routine">Routine</option>
              <option value="Urgent">Urgent</option>
              <option value="STAT">STAT</option>
            </select>
          </div>
        </div>

        <div className="mt-5">
          <label className="mb-2 block font-semibold">
            Clinical Indication
          </label>

          <textarea
            rows={4}
            className="w-full rounded-lg border p-3"
            value={request.indication}
            onChange={(event) =>
              update("indication", event.target.value)
            }
          />
        </div>

        {saveError && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            Unable to create order: {saveError}
          </p>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            disabled={loading || studyTypes.length === 0}
            onClick={saveRadiologyRequest}
            className="rounded-lg bg-blue-700 px-8 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Create Order"}
          </button>
        </div>
      </div>

      {/* WORKSPACE */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="max-h-[700px] space-y-4 overflow-y-auto lg:col-span-2">
          <h3 className="text-lg font-bold">
            Radiology Orders
          </h3>

          {ordersError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              Unable to load orders: {ordersError}
            </div>
          )}

          {orders.length === 0 ? (
            <div className="rounded-xl border bg-white p-6 text-gray-500">
              No orders for this encounter.
            </div>
          ) : (
            orders.map((order) => (
              <RadiologyOrderCard
                key={order.id}
                order={order}
                selected={selectedOrder?.id === order.id}
                onClick={() => setSelectedOrder(order)}
              />
            ))
          )}
        </div>

        <div className="lg:col-span-3">
          {selectedOrder ? (
            <RadiologyOrderDetails
              orderId={selectedOrder.id}
            />
          ) : (
            <div className="rounded-xl border bg-white p-8 text-center text-gray-500">
              Select a radiology order to view details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
