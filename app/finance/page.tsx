"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "../lib/api";

type RecordItem = {
  id: number | string;
  patient?: number | string | { first_name?: string; last_name?: string; name?: string } | null;
  patient_name?: string | null;
  amount?: number | string | null;
  total_amount?: number | string | null;
  status?: string | null;
};

type Dashboard = {
  total_revenue?: number | string | null;
  total_collections?: number | string | null;
  profit?: number | string | null;
  profit_is_estimate?: boolean;
};

function money(value: unknown): string {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

async function readList(response: Response, label: string): Promise<RecordItem[]> {
  if (!response.ok) throw new Error(`${label} request failed (HTTP ${response.status}).`);
  const data: unknown = await response.json();
  if (Array.isArray(data)) return data as RecordItem[];
  if (data && typeof data === "object" && "results" in data) {
    const results = (data as { results?: unknown }).results;
    if (Array.isArray(results)) return results as RecordItem[];
  }
  throw new Error(`${label} returned an unexpected response format.`);
}

export default function FinancePage() {
  const [bills, setBills] = useState<RecordItem[]>([]);
  const [payments, setPayments] = useState<RecordItem[]>([]);
  const [dashboard, setDashboard] = useState<Dashboard>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadFinance() {
      try {
        setError("");
        const [billData, paymentData, dashboardData] = await Promise.all([
          fetchWithAuth("/finance/bills/").then((data) => {
            if (!Array.isArray(data) && (!data || typeof data !== "object" || !("results" in data))) {
              throw new Error("Bills returned an unexpected response format.");
            }
            const list = Array.isArray(data) ? data : (data as { results?: unknown }).results;
            if (!Array.isArray(list)) throw new Error("Bills response does not contain a results list.");
            return list as RecordItem[];
          }),
          fetchWithAuth("/finance/payments/").then((data) => {
            if (!Array.isArray(data) && (!data || typeof data !== "object" || !("results" in data))) {
              throw new Error("Payments returned an unexpected response format.");
            }
            const list = Array.isArray(data) ? data : (data as { results?: unknown }).results;
            if (!Array.isArray(list)) throw new Error("Payments response does not contain a results list.");
            return list as RecordItem[];
          }),
          fetchWithAuth("/finance/dashboard/").then((data) => {
            if (!data || typeof data !== "object" || Array.isArray(data)) {
              throw new Error("Dashboard returned an unexpected response format.");
            }
            return data as Dashboard;
          }),
        ]);
        if (!dashboardData || typeof dashboardData !== "object" || Array.isArray(dashboardData)) {
          throw new Error("Dashboard returned an unexpected response format.");
        }

        if (!cancelled) {
          setBills(billData);
          setPayments(paymentData);
          setDashboard(dashboardData as Dashboard);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to load finance data.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadFinance();
    return () => { cancelled = true; };
  }, []);

  const collections = dashboard.total_collections ?? dashboard.total_revenue;
  const profitLabel = dashboard.profit_is_estimate ? "Estimated Profit" : "Profit";

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Financial Management</h1>

      {loading && <p role="status" className="mb-4 text-gray-600">Loading finance data…</p>}
      {error && (
        <div role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          Finance data could not be loaded: {error}
        </div>
      )}

      <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <Card title="Total Collections" value={money(collections)} />
        <Card title={profitLabel} value={money(dashboard.profit)} />
        <Card title="Bills Loaded" value={loading ? "—" : bills.length} />
        <Card title="Payments Loaded" value={loading ? "—" : payments.length} />
      </div>

      {dashboard.profit_is_estimate && !loading && !error && (
        <p className="mb-6 text-sm text-gray-600">
          Profit is an estimate based on recorded collections less recorded stock issue costs,
          not a complete accounting profit figure.
        </p>
      )}

      <section className="overflow-x-auto rounded-2xl bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-bold text-gray-900">Recent Bills</h2>
        <table className="w-full min-w-[480px] text-left">
          <thead>
            <tr className="border-b text-gray-600">
              <th scope="col" className="py-3 pr-4">Patient</th>
              <th scope="col" className="py-3 pr-4">Amount (KES)</th>
              <th scope="col" className="py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {!loading && !error && bills.length === 0 && (
              <tr><td colSpan={3} className="py-8 text-center text-gray-500">No bills found.</td></tr>
            )}
            {bills.map((bill) => {
              const patient = bill.patient;
              const nestedName = patient && typeof patient === "object"
                ? [patient.first_name, patient.last_name].filter(Boolean).join(" ") || patient.name
                : null;
              const patientLabel = bill.patient_name?.trim() || nestedName ||
                (patient == null ? "—" : String(patient));

              return (
                <tr key={bill.id} className="border-b last:border-b-0 hover:bg-gray-50">
                  <td className="py-3 pr-4">{patientLabel}</td>
                  <td className="py-3 pr-4">{money(bill.amount ?? bill.total_amount)}</td>
                  <td className="py-3">{bill.status || "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!loading && !error && bills.length > 0 && (
          <p className="mt-4 text-sm text-gray-500">Showing {bills.length} bills returned by the API.</p>
        )}
        <p className="mt-2 text-sm text-gray-500">
          {payments.length} payment records loaded.
        </p>
      </section>
    </main>
  );
}

function Card({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow">
      <p className="text-sm text-gray-500">{title}</p>
      <h2 className="mt-2 break-words text-2xl font-bold text-gray-900">{value}</h2>
    </div>
  );
}
