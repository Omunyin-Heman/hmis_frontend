"use client";

import { useEffect, useState } from "react";

import {
  getLabTests,
  getLabOrders,
  createLabOrder,
} from "@/app/lib/api";

import LaboratoryOrderCard from "./../components/LaboratoryOrderCard";
import LaboratoryOrderDetails from "./../components/LaboratoryOrderDetails";

interface LabTest {
  id: number;
  name: string;
  category: string;
  specimen_type: string;
}

interface LabOrder {
  id: number;

  status: string;

  priority: string;

  created_at?: string;

  items?: any[];

  patient_name?: string;

  encounter?: number;
}

interface Props {
  patientId: number;
  encounterId: number;
}

export default function LaboratoryWorkspace({
  patientId,
  encounterId,
}: Props) {
  const [tests, setTests] = useState<LabTest[]>([]);

  const [orders, setOrders] = useState<LabOrder[]>([]);

  const [selectedOrder, setSelectedOrder] =
    useState<LabOrder | null>(null);

  const [loading, setLoading] = useState(false);

  const [request, setRequest] = useState({
    priority: "routine",

    tests: [] as number[],
  });

  useEffect(() => {
    loadTests();

    loadOrders();
  }, []);

  async function loadTests() {
    try {
      const data = await getLabTests();

      setTests(data.results ?? data);
    } catch (error) {
      console.error(error);
    }
  }

  async function loadOrders() {
    try {
      const data = await getLabOrders(encounterId);

      const list = data.results ?? data;

      setOrders(list);

      if (list.length) {
        setSelectedOrder(list[0]);
      }
    } catch (error) {
      console.error(error);
    }
  }

  function toggleTest(id: number) {
    setRequest((prev) => ({
      ...prev,

      tests: prev.tests.includes(id)
        ? prev.tests.filter((x) => x !== id)
        : [...prev.tests, id],
    }));
  }

  async function saveOrder() {
    if (!request.tests.length) {
      alert("Select at least one test.");

      return;
    }

    try {
      setLoading(true);

      await createLabOrder({
        patient: patientId,

        encounter: encounterId,

        priority: request.priority,

        items: request.tests.map((id) => ({
          test: id,
        })),
      });

      setRequest({
        priority: "routine",

        tests: [],
      });

      await loadOrders();

      alert("Laboratory order created.");
    } catch (error) {
      console.error(error);

      alert("Unable to create laboratory order.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">

      {/* CREATE ORDER */}

      <div className="rounded-xl border bg-white p-6">

        <h2 className="text-2xl font-bold">
          New Laboratory Order
        </h2>

        <div className="mt-6">

          <label className="mb-2 block font-semibold">
            Priority
          </label>

          <select
            className="w-full rounded-lg border p-3"
            value={request.priority}
            onChange={(e) =>
              setRequest({
                ...request,
                priority: e.target.value,
              })
            }
          >
            <option value="routine">Routine</option>

            <option value="urgent">Urgent</option>

            <option value="stat">STAT</option>

          </select>

        </div>

        <div className="mt-6">

          <label className="mb-3 block font-semibold">
            Laboratory Tests
          </label>

          <div className="grid md:grid-cols-2 gap-3 max-h-72 overflow-y-auto">

            {tests.map((test) => (

              <label
                key={test.id}
                className="flex items-start gap-3 rounded-lg border p-3 hover:bg-gray-50 cursor-pointer"
              >

                <input
                  type="checkbox"
                  checked={request.tests.includes(test.id)}
                  onChange={() => toggleTest(test.id)}
                />

                <div>

                  <div className="font-medium">
                    {test.name}
                  </div>

                  <div className="text-sm text-gray-500">
                    {test.category}
                  </div>

                  <div className="text-xs text-gray-400">
                    {test.specimen_type}
                  </div>

                </div>

              </label>

            ))}

          </div>

        </div>

        <div className="mt-6 flex justify-end">

          <button
            disabled={loading}
            onClick={saveOrder}
            className="rounded-lg bg-green-700 px-8 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
          >
            {loading
              ? "Saving..."
              : "Create Laboratory Order"}
          </button>

        </div>

      </div>

      {/* WORKSPACE */}

      <div className="grid lg:grid-cols-5 gap-6">

        {/* LEFT */}

        <div className="lg:col-span-2 space-y-4 max-h-[700px] overflow-y-auto">

          <h3 className="text-lg font-bold">
            Laboratory Orders
          </h3>

          {orders.length === 0 ? (

            <div className="rounded-xl border bg-white p-6 text-gray-500">
              No laboratory orders.
            </div>

          ) : (

            orders.map((order) => (

              <LaboratoryOrderCard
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

          {selectedOrder && (

            <LaboratoryOrderDetails
              orderId={selectedOrder.id}
            />

          )}

        </div>

      </div>

    </div>
  );
}