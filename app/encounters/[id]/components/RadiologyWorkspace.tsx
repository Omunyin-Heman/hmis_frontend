"use client";

import { useEffect, useState } from "react";

import {
  getRadiologyStudyTypes,
  getRadiologyOrders,
  createRadiologyOrder,
} from "@/app/lib/api";

import RadiologyOrderCard from "./RadiologyOrderCard";
import RadiologyOrderDetails from "./RadiologyOrderDetails";

interface StudyType {
  id: number;
  name: string;
  modality: string;
}

interface RadiologyOrder {
  id: number;

  patient?: any;

  encounter?: number;

  study_type?: {
    id: number;
    name: string;
    modality?: string;
  };

  priority: string;

  status: string;

  indication: string;

  notes?: string;

  scheduled_date?: string;

  performed_date?: string;

  created_at?: string;

  report?: any;

  images?: any[];
}

interface Props {
  patientId: number;
  encounterId: number;
}

export default function RadiologyWorkspace({
  patientId,
  encounterId,
}: Props) {
  const [studyTypes, setStudyTypes] = useState<StudyType[]>([]);

  const [orders, setOrders] = useState<RadiologyOrder[]>([]);

  const [selectedOrder, setSelectedOrder] =
    useState<RadiologyOrder | null>(null);

  const [loading, setLoading] = useState(false);

  const [request, setRequest] = useState({
    study_type: "",

    priority: "Routine",

    indication: "",

    notes: "",
  });

  useEffect(() => {
    loadStudyTypes();

    loadOrders();
  }, []);

  async function loadStudyTypes() {
    try {
      const data = await getRadiologyStudyTypes();

      setStudyTypes(data.results ?? data);
    } catch (err) {
      console.error(err);
    }
  }

  async function loadOrders() {
    try {
      const data = await getRadiologyOrders(encounterId);

      const list = data.results ?? data;

      setOrders(list);

      if (list.length > 0) {
        setSelectedOrder(list[0]);
      }
    } catch (err) {
      console.error(err);
    }
  }

  function update(field: string, value: string) {
    setRequest((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function saveRadiologyRequest() {
    if (!request.study_type) {
      alert("Select a study.");

      return;
    }

    try {
      setLoading(true);

      await createRadiologyOrder({
        patient: patientId,

        encounter: encounterId,

        study_type: Number(request.study_type),

        priority: request.priority,

        clinical_indication: request.indication,

        notes: request.notes,
      });

      await loadOrders();

      setRequest({
        study_type: "",

        priority: "Routine",

        indication: "",

        notes: "",
      });

      alert("Radiology order created.");
    } catch (err) {
      console.error(err);

      alert("Unable to create order.");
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

        <div className="mt-6 grid md:grid-cols-2 gap-5">

          <div>

            <label className="block mb-2 font-semibold">
              Imaging Study
            </label>

            <select
              className="w-full rounded-lg border p-3"
              value={request.study_type}
              onChange={(e) =>
                update("study_type", e.target.value)
              }
            >
              <option value="">
                Select Study
              </option>

              {studyTypes.map((study) => (
                <option
                  key={study.id}
                  value={study.id}
                >
                  {study.name} ({study.modality})
                </option>
              ))}
            </select>

          </div>

          <div>

            <label className="block mb-2 font-semibold">
              Priority
            </label>

            <select
              className="w-full rounded-lg border p-3"
              value={request.priority}
              onChange={(e) =>
                update("priority", e.target.value)
              }
            >
              <option>Routine</option>

              <option>Urgent</option>

              <option>STAT</option>

            </select>

          </div>

        </div>

        <div className="mt-5">

          <label className="block mb-2 font-semibold">
            Clinical Indication
          </label>

          <textarea
            rows={4}
            className="w-full rounded-lg border p-3"
            value={request.indication}
            onChange={(e) =>
              update("indication", e.target.value)
            }
          />

        </div>

        <div className="mt-5">

          <label className="block mb-2 font-semibold">
            Notes
          </label>

          <textarea
            rows={3}
            className="w-full rounded-lg border p-3"
            value={request.notes}
            onChange={(e) =>
              update("notes", e.target.value)
            }
          />

        </div>

        <div className="mt-6 flex justify-end">

          <button
            disabled={loading}
            onClick={saveRadiologyRequest}
            className="rounded-lg bg-blue-700 px-8 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
          >
            {loading
              ? "Saving..."
              : "Create Order"}
          </button>

        </div>

      </div>

      {/* WORKSPACE */}

      <div className="grid lg:grid-cols-5 gap-6">

        {/* LEFT */}

        <div className="lg:col-span-2 space-y-4 max-h-[700px] overflow-y-auto">

          <h3 className="font-bold text-lg">
            Radiology Orders
          </h3>

          {orders.length === 0 ? (
            <div className="rounded-xl border bg-white p-6 text-gray-500">
              No orders for this encounter.
            </div>
          ) : (
            orders.map((order) => (
              <RadiologyOrderCard
                key={order.id}
                order={order}
                selected={
                  selectedOrder?.id === order.id
                }
                onClick={() =>
                  setSelectedOrder(order)
                }
              />
            ))
          )}

        </div>

        {/* RIGHT */}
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