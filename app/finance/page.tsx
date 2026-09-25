"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "../lib/api";

export default function FinancePage() {
  const [bills, setBills] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [dashboard, setDashboard] = useState<any>({});

  useEffect(() => {
    async function loadFinance() {
      try {
        const billsRes = await fetchWithAuth(
          "http://localhost:8000/api/v1/finance/bills/"
        );

        const billsData = await billsRes.json();

        setBills(
          Array.isArray(billsData)
            ? billsData
            : billsData.results || []
        );

        const paymentsRes = await fetchWithAuth(
          "http://localhost:8000/api/v1/finance/payments/"
        );

        const paymentsData = await paymentsRes.json();

        setPayments(
          Array.isArray(paymentsData)
            ? paymentsData
            : paymentsData.results || []
        );

        const dashboardRes = await fetchWithAuth(
          "http://localhost:8000/api/v1/finance/dashboard/"
        );

        const dashboardData = await dashboardRes.json();

        setDashboard(dashboardData);

      } catch (error) {
        console.error("Finance error:", error);
      }
    }

    loadFinance();
  }, []);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      <h1 className="text-3xl font-bold mb-6">
        Financial Management
      </h1>

      <div className="grid grid-cols-4 gap-6 mb-8">

        <Card
          title="Total Revenue"
          value={dashboard?.total_revenue || 0}
        />

        <Card
          title="Profit"
          value={dashboard?.profit || 0}
        />

        <Card
          title="Bills"
          value={bills.length}
        />

        <Card
          title="Payments"
          value={payments.length}
        />

      </div>

      <div className="bg-white rounded-2xl shadow p-6">

        <h2 className="text-xl font-bold mb-4">
          Recent Bills
        </h2>

        <table className="w-full">

          <thead>
            <tr className="border-b">
              <th className="text-left py-3">Patient</th>
              <th className="text-left">Amount</th>
              <th className="text-left">Status</th>
            </tr>
          </thead>

          <tbody>

            {bills.map((bill) => (
              <tr
                key={bill.id}
                className="border-b hover:bg-gray-50"
              >
                <td className="py-3">
                  {bill.patient_name || bill.patient}
                </td>

                <td>{bill.amount}</td>

                <td>{bill.status}</td>
              </tr>
            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}

function Card({ title, value }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow">
      <p className="text-gray-500">{title}</p>
      <h2 className="text-3xl font-bold mt-2">
        {value}
      </h2>
    </div>
  );
}