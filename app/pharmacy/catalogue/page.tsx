"use client";

import { useCallback, useEffect, useState } from "react";
import { getDrugs, registerDrug, retireDrug } from "../../lib/api";

interface Drug {
  drug_id: number;
  name: string;
  generic_name: string;
  strength: string;
  form: string;
  manufacturer: string;
  atc_code: string;
  is_formulary: boolean;
  requires_approval: boolean;
  is_active: boolean;
}

const emptyForm = {
  name: "",
  generic_name: "",
  strength: "",
  form: "",
  manufacturer: "",
  atc_code: "",
  is_formulary: true,
  requires_approval: false,
};

export default function DrugCataloguePage() {
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadDrugs = useCallback(async () => {
    setError("");
    try {
      const result = await getDrugs();
      setDrugs(Array.isArray(result) ? result : result?.results || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load the drug catalogue.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDrugs();
  }, [loadDrugs]);

  function updateField<K extends keyof typeof emptyForm>(
    key: K,
    value: (typeof emptyForm)[K]
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await registerDrug(form);
      setForm(emptyForm);
      setMessage("Drug registered successfully.");
      await loadDrugs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Drug registration failed. Administrator access is required.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRetire(drug: Drug) {
    if (!window.confirm('Retire "' + drug.name + '"? It will remain in historical records.')) return;
    setError("");
    setMessage("");
    try {
      await retireDrug(drug.drug_id);
      setMessage(drug.name + " has been retired.");
      await loadDrugs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Retirement failed. Administrator access is required.");
    }
  }

  const filteredDrugs = drugs.filter((drug) =>
    [drug.name, drug.generic_name, drug.strength, drug.form]
      .some((value) => value?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Drug Catalogue</h1>
        <p className="mt-1 text-sm text-gray-600">
          Shared clinical medicine reference. Stock and facility mappings are managed separately in Supply Chain.
        </p>
      </header>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Register a drug</h2>
        <p className="mb-4 text-sm text-gray-500">
          Administrator access is required. Registration does not create stock or set a selling price.
        </p>
        <form onSubmit={handleRegister} className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-medium text-gray-700">
            Drug name *
            <input required maxLength={255} value={form.name} onChange={(e) => updateField("name", e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 p-2.5" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Generic name *
            <input required maxLength={255} value={form.generic_name} onChange={(e) => updateField("generic_name", e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 p-2.5" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Strength *
            <input required maxLength={100} placeholder="e.g. 500 mg" value={form.strength} onChange={(e) => updateField("strength", e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 p-2.5" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Dosage form *
            <input required maxLength={100} placeholder="e.g. Tablet" value={form.form} onChange={(e) => updateField("form", e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 p-2.5" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            Manufacturer
            <input maxLength={255} value={form.manufacturer} onChange={(e) => updateField("manufacturer", e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 p-2.5" />
          </label>
          <label className="text-sm font-medium text-gray-700">
            ATC code
            <input maxLength={100} value={form.atc_code} onChange={(e) => updateField("atc_code", e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 p-2.5" />
          </label>
          <div className="flex flex-wrap items-center gap-5 text-sm text-gray-700 md:col-span-2 lg:col-span-3">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.is_formulary} onChange={(e) => updateField("is_formulary", e.target.checked)} />
              Facility formulary reference
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.requires_approval} onChange={(e) => updateField("requires_approval", e.target.checked)} />
              Requires approval
            </label>
          </div>
          <div className="md:col-span-2 lg:col-span-3">
            <button disabled={saving} type="submit" className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
              {saving ? "Registering..." : "Register drug"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Active catalogue</h2>
            <p className="text-sm text-gray-500">{filteredDrugs.length} active record(s)</p>
          </div>
          <input
            aria-label="Search drug catalogue"
            placeholder="Search name, generic, strength or form..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-2.5 text-sm sm:max-w-sm"
          />
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-gray-500">Loading catalogue...</p>
        ) : filteredDrugs.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500">No active drugs found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="p-3">Drug</th>
                  <th className="p-3">Generic</th>
                  <th className="p-3">Strength / Form</th>
                  <th className="p-3">Manufacturer</th>
                  <th className="p-3">Flags</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredDrugs.map((drug) => (
                  <tr key={drug.drug_id}>
                    <td className="p-3 font-medium text-gray-900">{drug.name}</td>
                    <td className="p-3">{drug.generic_name || "?"}</td>
                    <td className="p-3">{[drug.strength, drug.form].filter(Boolean).join(" / ") || "?"}</td>
                    <td className="p-3">{drug.manufacturer || "?"}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {drug.is_formulary && <span className="rounded bg-blue-50 px-2 py-1 text-xs text-blue-700">Formulary</span>}
                        {drug.requires_approval && <span className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-700">Approval</span>}
                      </div>
                    </td>
                    <td className="p-3">
                      <button type="button" onClick={() => void handleRetire(drug)} className="text-sm font-medium text-red-700 hover:underline">
                        Retire
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
