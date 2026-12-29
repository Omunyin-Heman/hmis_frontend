"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  approveDrugMapping,
  createDrugMapping,
  deactivateDrugMapping,
  getDrugs,
  getDrugMappings,
  getPharmacyMappingInventoryItems,
} from "../../lib/api";

interface Drug {
  drug_id: number;
  name: string;
  generic_name?: string;
  strength?: string;
  form?: string;
}

interface InventoryItem {
  id: number;
  name: string;
  category: string;
  unit?: string;
}

interface DrugMapping {
  id: number;
  drug_id: number;
  drug_name: string;
  generic_name?: string;
  strength?: string;
  form?: string;
  inventory_item_id: number;
  inventory_item_name: string;
  inventory_item_unit?: string;
  is_active: boolean;
  approved_by_id: number | null;
  approved_at: string | null;
}

function listFrom(data: unknown): any[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object" && Array.isArray((data as any).results)) {
    return (data as any).results;
  }
  return [];
}

export default function PharmacyMappingsPage() {
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [mappings, setMappings] = useState<DrugMapping[]>([]);
  const [drugId, setDrugId] = useState("");
  const [inventoryItemId, setInventoryItemId] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [drugResponse, inventoryResponse, mappingResponse] =
        await Promise.all([getDrugs(), getPharmacyMappingInventoryItems(), getDrugMappings()]);

      setDrugs(listFrom(drugResponse));
      setInventory(
        listFrom(inventoryResponse).filter(
          (item: InventoryItem) => String(item.category).toLowerCase() === "drug"
        )
      );
      setMappings(listFrom(mappingResponse));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load mapping data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredMappings = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return mappings;
    return mappings.filter((mapping) =>
      [
        mapping.drug_name,
        mapping.generic_name,
        mapping.strength,
        mapping.inventory_item_name,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [mappings, search]);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!drugId || !inventoryItemId) {
      setError("Select both a catalogue drug and a Supply Chain drug item.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");
    try {
      await createDrugMapping({
        drug_id: Number(drugId),
        inventory_item_id: Number(inventoryItemId),
      });
      setDrugId("");
      setInventoryItemId("");
      setMessage("Mapping created. It remains inactive until approved.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create mapping.");
    } finally {
      setSaving(false);
    }
  }

  async function handleApprove(mapping: DrugMapping) {
    if (!window.confirm(`Approve the mapping for "${mapping.drug_name}"?`)) return;
    setError("");
    setMessage("");
    try {
      await approveDrugMapping(mapping.id);
      setMessage("Mapping approved.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to approve mapping.");
    }
  }

  async function handleDeactivate(mapping: DrugMapping) {
    if (!window.confirm(`Deactivate the mapping for "${mapping.drug_name}"?`)) return;
    setError("");
    setMessage("");
    try {
      await deactivateDrugMapping(mapping.id);
      setMessage("Mapping deactivated. Its approval history is retained.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to deactivate mapping.");
    }
  }

  const activeCount = mappings.filter((mapping) => mapping.is_active).length;

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
      <header>
        <h1 className="text-2xl font-semibold text-gray-900">Drug Mappings</h1>
        <p className="mt-1 text-sm text-gray-600">
          Link Pharmacy catalogue drugs to the authoritative Supply Chain drug
          inventory. New mappings remain inactive until approved by an authorised
          pharmacist.
        </p>
      </header>

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div role="status" className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          {message}
        </div>
      )}

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Create a mapping</h2>
        <form onSubmit={handleCreate} className="mt-4 grid gap-4 md:grid-cols-3">
          <label className="block text-sm font-medium text-gray-700">
            Pharmacy catalogue drug
            <select
              value={drugId}
              onChange={(event) => setDrugId(event.target.value)}
              required
              className="mt-1 w-full rounded-md border border-gray-300 p-2"
            >
              <option value="">Select a drug</option>
              {drugs.map((drug) => (
                <option key={drug.drug_id} value={drug.drug_id}>
                  {[drug.name, drug.strength, drug.form].filter(Boolean).join(" — ")}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-gray-700">
            Supply Chain drug item
            <select
              value={inventoryItemId}
              onChange={(event) => setInventoryItemId(event.target.value)}
              required
              className="mt-1 w-full rounded-md border border-gray-300 p-2"
            >
              <option value="">Select an inventory item</option>
              {inventory.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}{item.unit ? ` (${item.unit})` : ""}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={saving || loading}
              className="w-full rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create inactive mapping"}
            </button>
          </div>
        </form>
        <p className="mt-3 text-xs text-gray-500">
          Creating a mapping does not approve it, create stock, or change prices.
        </p>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Existing mappings</h2>
            <p className="text-sm text-gray-500">
              {mappings.length} total · {activeCount} active · {mappings.length - activeCount} inactive
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search drug or inventory item..."
          className="w-full rounded-md border border-gray-300 p-2 md:max-w-md"
        />

        {loading ? (
          <p className="py-8 text-center text-sm text-gray-500">Loading mappings...</p>
        ) : filteredMappings.length === 0 ? (
          <p className="rounded-lg border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
            No mappings found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-4 py-3">Catalogue drug</th>
                  <th className="px-4 py-3">Supply Chain item</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Approval record</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredMappings.map((mapping) => (
                  <tr key={mapping.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{mapping.drug_name}</div>
                      <div className="text-xs text-gray-500">
                        {[mapping.generic_name, mapping.strength, mapping.form]
                          .filter(Boolean)
                          .join(" · ") || "—"}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {mapping.inventory_item_name}
                      {mapping.inventory_item_unit ? ` (${mapping.inventory_item_unit})` : ""}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                        mapping.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-700"
                      }`}>
                        {mapping.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {mapping.approved_by_id
                        ? `Pharmacy user #${mapping.approved_by_id}`
                        : "Not approved"}
                      {mapping.approved_at && (
                        <div>{new Date(mapping.approved_at).toLocaleString()}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {mapping.is_active ? (
                        <button
                          type="button"
                          onClick={() => void handleDeactivate(mapping)}
                          className="text-sm font-medium text-red-700 hover:underline"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleApprove(mapping)}
                          className="text-sm font-medium text-blue-700 hover:underline"
                        >
                          Approve mapping
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="text-xs text-gray-500">
        Facility scope, pharmacist permissions, and approval metadata are enforced
        by the backend. Only approved active mappings are eligible for medication
        substitution.
      </p>
    </main>
  );
}
