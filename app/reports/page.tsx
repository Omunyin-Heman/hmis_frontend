"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "../lib/api";

export default function ReportingPage() {
  const [dashboard, setDashboard] = useState<any>({});

  useEffect(() => {
    async function loadReports() {
      try {
        const res = await fetchWithAuth(
          "http://localhost:8000/api/v1/reporting/dashboard/"
        );

        const data = await res.json();

        setDashboard(data);

      } catch (err) {
        console.error(err);
      }
    }

    loadReports();
  }, []);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      <h1 className="text-3xl font-bold mb-6">
        Reports & Analytics
      </h1>

      <div className="grid grid-cols-4 gap-6">

        <Card
          title="Patients"
          value={dashboard?.patients || 0}
        />

        <Card
          title="Admissions"
          value={dashboard?.admissions || 0}
        />

        <Card
          title="Revenue"
          value={dashboard?.revenue || 0}
        />

        <Card
          title="Claims"
          value={dashboard?.claims || 0}
        />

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