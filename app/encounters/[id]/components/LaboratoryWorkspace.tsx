"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getLabTests,
  getLabOrders,
  createLabOrder,
} from "@/app/lib/api";

import LaboratoryOrderCard from "./../components/LaboratoryOrderCard";
import LaboratoryOrderDetails from "./../components/LaboratoryOrderDetails";
import type { LabOrderDetail } from "./LaboratoryTypes";

interface LabTest {
  id: number;
  name: string;
  category?: string | null;
  specimen_type?: string | null;
}

interface Props {
  patientId: number;
  encounterId: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isLabTest(value: unknown): value is LabTest {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.name === "string"
  );
}

function isLabOrder(value: unknown): value is LabOrderDetail {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.status === "string" &&
    typeof value.priority === "string"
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

export default function LaboratoryWorkspace({
  patientId,
  encounterId,
}: Props) {
  const [tests, setTests] = useState<LabTest[]>([]);
  const [orders, setOrders] = useState<LabOrderDetail[]>([]);
  const [selectedOrder, setSelectedOrder] =
    useState<LabOrderDetail | null>(null);
  const [loading, setLoading] = useState(false);

  const [request, setRequest] = useState({
    priority: "routine",
    tests: [] as number[],
  });

  const loadTests = useCallback(
    async (active: () => boolean = () => true) => {
      try {
        const response: unknown = await getLabTests();

        if (!active()) return;

        setTests(asList(response, isLabTest));
      } catch (error) {
        if (active()) {
          console.error(error);
        }
      }
    },
    []
  );

  const loadOrders = useCallback(
    async (active: () => boolean = () => true) => {
      try {
        const response: unknown = await getLabOrders(encounterId);

        if (!active()) return;

        const list = asList(response, isLabOrder);

        setOrders(list);
        setSelectedOrder(list[0] ?? null);
      } catch (error) {
        if (active()) {
          console.error(error);
        }
      }
    },
    [encounterId]
  );

  useEffect(() => {
    let mounted = true;

    void Promise.resolve().then(() => {
      void loadTests(() => mounted);
      void loadOrders(() => mounted);
    });

    return () => {
      mounted = false;
    };
  }, [loadTests, loadOrders]);

  function toggleTest(id: number) {
    setRequest((prev) => ({
      ...prev,
      tests: prev.tests.includes(id)
        ? prev.tests.filter((testId) => testId !== id)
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
            onChange={(event) =>
              setRequest((prev) => ({
                ...prev,
                priority: event.target.value,
              }))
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

          <div className="grid gap-3 max-h-72 overflow-y-auto md:grid-cols-2">
            {tests.map((test) => (
              <label
                key={test.id}
                className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 hover:bg-gray-50"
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
                    {test.category ?? ""}
                  </div>

                  <div className="text-xs text-gray-400">
                    {test.specimen_type ?? ""}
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
            {loading ? "Saving..." : "Create Laboratory Order"}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="max-h-[700px] space-y-4 overflow-y-auto lg:col-span-2">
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
                selected={selectedOrder?.id === order.id}
                onClick={() => setSelectedOrder(order)}
              />
            ))
          )}
        </div>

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
