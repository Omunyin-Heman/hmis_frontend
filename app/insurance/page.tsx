
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchWithAuth } from "../lib/api";

type InsuranceProvider = {
  id: number | string;
  name: string;
  code?: string;
  contact_phone?: string;
  email?: string;
  is_active?: boolean;
};

type ApiList<T> = T[] | { results?: T[] } | null;

function extractRows<T>(data: ApiList<T>): T[] {
  if (Array.isArray(data)) {
    return data;
  }

  if (data && Array.isArray(data.results)) {
    return data.results;
  }

  return [];
}

export default function InsurancePage() {
  const [providers, setProviders] = useState<InsuranceProvider[]>([]);
  const [providersError, setProvidersError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadProviders() {
      setLoading(true);
      setProvidersError("");

      try {
        const data = (await fetchWithAuth(
          "http://localhost:8000/api/v1/insurance/providers/"
        )) as ApiList<InsuranceProvider>;

        const rows = extractRows(data);

        if (!cancelled) {
          setProviders(rows);
        }
      } catch (error) {
        console.error("Failed to load insurance providers:", error);

        if (!cancelled) {
          setProvidersError(
            error instanceof Error
              ? error.message
              : "Unable to load insurance providers."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProviders();

    return () => {
      cancelled = true;
    };
  }, []);

  const activeProviders = providers.filter(
    (provider) => provider.is_active !== false
  );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Insurance Management
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Manage insurance providers and configure facility-specific tariffs.
            </p>
          </div>

          <Link
            href="/laboratory/configuration"
            className="inline-flex items-center justify-center rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Laboratory Tariff Configuration
          </Link>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Card
            title="Insurance Claims"
            value="Unavailable"
            description="Claims API is not currently registered."
          />

          <Card
            title="Active Providers"
            value={loading ? "..." : activeProviders.length}
            description="Registered active insurance providers."
          />
        </div>

        <section className="rounded-2xl bg-white p-6 shadow">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Insurance Providers
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Providers registered for this facility.
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
              {activeProviders.length} active
            </span>
          </div>

          {loading && (
            <p className="rounded-lg bg-gray-50 p-4 text-gray-600">
              Loading insurance providers...
            </p>
          )}

          {!loading && providersError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
              <p className="font-semibold">
                Unable to load providers
              </p>
              <p className="mt-1 text-sm">{providersError}</p>
            </div>
          )}

          {!loading && !providersError && providers.length === 0 && (
            <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
              <h3 className="font-semibold text-gray-800">
                No insurance providers registered
              </h3>
              <p className="mt-2 text-sm text-gray-600">
                No providers were returned for this facility.
              </p>
            </div>
          )}

          {!loading && !providersError && providers.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr className="border-b bg-gray-50 text-sm text-gray-600">
                    <th className="px-4 py-3 font-semibold">Provider</th>
                    <th className="px-4 py-3 font-semibold">Code</th>
                    <th className="px-4 py-3 font-semibold">Phone</th>
                    <th className="px-4 py-3 font-semibold">Email</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {providers.map((provider) => (
                    <tr
                      key={provider.id}
                      className="border-b last:border-b-0"
                    >
                      <td className="px-4 py-4 font-medium text-gray-900">
                        {provider.name}
                      </td>
                      <td className="px-4 py-4 text-gray-700">
                        {provider.code || "—"}
                      </td>
                      <td className="px-4 py-4 text-gray-700">
                        {provider.contact_phone || "—"}
                      </td>
                      <td className="px-4 py-4 text-gray-700">
                        {provider.email || "—"}
                      </td>
                      <td className="px-4 py-4">
                        {provider.is_active === false ? (
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                            Inactive
                          </span>
                        ) : (
                          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                            Active
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h3 className="font-semibold text-amber-900">
            Claims management
          </h3>
          <p className="mt-1 text-sm text-amber-800">
            Claims management is not connected yet. The backend does not
            currently expose the insurance claims endpoint.
          </p>
        </div>
      </div>
    </div>
  );
}

function Card({
  title,
  value,
  description,
}: {
  title: string;
  value: string | number;
  description: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h2 className="mt-2 text-3xl font-bold text-gray-900">{value}</h2>
      <p className="mt-2 text-sm text-gray-500">{description}</p>
    </div>
  );
}
