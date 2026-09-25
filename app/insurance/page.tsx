
"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "../lib/api";

export default function InsurancePage() {
  const [claims, setClaims] = useState<any[]>([]);
  const [providers, setProviders] = useState<any[]>([]);

  useEffect(() => {
    async function loadInsurance() {

      const claimsRes = await fetchWithAuth(
        "http://localhost:8000/api/v1/insurance/claims/"
      );

      const claimsData = await claimsRes.json();

      setClaims(
        Array.isArray(claimsData)
          ? claimsData
          : claimsData.results || []
      );

      const providerRes = await fetchWithAuth(
        "http://localhost:8000/api/v1/insurance/providers/"
      );

      const providerData = await providerRes.json();

      setProviders(
        Array.isArray(providerData)
          ? providerData
          : providerData.results || []
      );
    }

    loadInsurance();
  }, []);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      <h1 className="text-3xl font-bold mb-6">
        Insurance Management
      </h1>

      <div className="grid grid-cols-2 gap-6 mb-8">

        <Card
          title="Insurance Claims"
          value={claims.length}
        />

        <Card
          title="Providers"
          value={providers.length}
        />

      </div>

      <div className="bg-white rounded-2xl shadow p-6">

        <h2 className="text-xl font-bold mb-4">
          Claims
        </h2>

        {claims.map((claim) => (
          <div
            key={claim.id}
            className="border rounded-lg p-4 mb-4"
          >
            <p>
              <strong>Patient:</strong>{" "}
              {claim.patient}
            </p>

            <p>
              <strong>Provider:</strong>{" "}
              {claim.provider}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {claim.status}
            </p>
          </div>
        ))}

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