"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "../lib/api";

export default function LabPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      try {
        const res = await fetchWithAuth(
          "http://localhost:8000/api/v1/laboratory/orders/"
        );

        const data = await res.json();

        console.log("LAB ORDERS:", data);

        // ✅ Handle DRF pagination
        const normalizedData = Array.isArray(data)
          ? data
          : data.results || [];

        setOrders(normalizedData);

      } catch (error) {
        console.error("Failed to load lab orders:", error);
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        Loading laboratory data...
      </div>
    );
  }

  return (
    <div className="p-6">

      <h1 className="text-2xl font-bold mb-6">
        Laboratory Orders
      </h1>

      {orders.length === 0 ? (
        <div className="bg-white p-6 rounded-xl shadow">
          No laboratory orders found.
        </div>
      ) : (
        <div className="space-y-4">

          {orders.map((o: any) => (
            <div
              key={o.id}
              className="bg-white border rounded-xl p-4 shadow-sm"
            >

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <p className="text-gray-500 text-sm">
                    Patient
                  </p>

                  <p className="font-semibold">
                    {o.patient_name || o.patient}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-sm">
                    Test
                  </p>

                  <p className="font-semibold">
                    {o.test_name || o.test}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-sm">
                    Status
                  </p>

                  <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm">
                    {o.status || "Pending"}
                  </span>
                </div>

                <div>
                  <p className="text-gray-500 text-sm">
                    Date
                  </p>

                  <p>
                    {o.created_at || "—"}
                  </p>
                </div>

              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}