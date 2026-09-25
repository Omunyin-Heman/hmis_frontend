"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "../lib/api";

interface DispenseRecord {
  id: number;
  patient: string;
  drug_name: string;
  quantity: number;
  status: string;
}

export default function PharmacyPage() {
  const [records, setRecords] = useState<DispenseRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetchWithAuth(
          "http://localhost:8000/api/v1/pharmacy/dispense/"
        );

        const data = await res.json();

        console.log("API DATA:", data);

        setRecords(Array.isArray(data) ? data : data.results || []);
      } catch (error) {
        console.error("Failed to fetch dispense records:", error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return <div className="p-6">Loading pharmacy data...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        Pharmacy Dispensing
      </h1>

      {records.length === 0 ? (
        <p>No dispensing records found.</p>
      ) : (
        <div className="space-y-4">
          {records.map((r) => (
            <div
              key={r.id}
              className="border rounded-lg p-4 shadow-sm"
            >
              <p>
                <strong>Patient:</strong> {r.patient}
              </p>

              <p>
                <strong>Drug:</strong> {r.drug_name}
              </p>

              <p>
                <strong>Quantity:</strong> {r.quantity}
              </p>

              <p>
                <strong>Status:</strong> {r.status}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}