"use client";

import { useEffect, useMemo, useState } from "react";
import {
dispensePharmacyItem,
getPharmacyHistory,
getPharmacyQueue,
getPharmacyStock,
reviewPharmacyPrescription,
} from "../lib/api";

interface PharmacyQueueItem {
id: number;
record_type: "TREATMENT" | "PRESCRIPTION";
prescription_id?: number | null;
encounter_id: number;
patient_id: number;
patient_name: string;
drug: string;
strength?: string;
dosage: string;
unit?: string;
route?: string;
frequency: string;
duration: string;
quantity?: number;
remaining_quantity?: number;
status?: string;
instructions: string;
prescribed_by: number | null;
prescribed_at: string;
review_decision?: "APPROVED" | "QUERY" | "REJECTED" | null;
review_notes?: string | null;
reviewed_by?: number | null;
reviewed_at?: string | null;
approved_inventory_item?: number | null;
approved_item_name?: string | null;
approved_item_unit?: string | null;
is_substitution?: boolean;
substitution_reason?: string;
}

interface PharmacyStockItem {
id: number;
item: number;
item_name: string;
item_unit: string;
item_category: string;
location: number;
location_name: string;
location_code: string;
location_type: string;
batch_number: string;
expiry_date: string | null;
available_quantity: number;
selling_price: string | null;
}

interface DispensingRecord {
id: number;
treatment_id: number | null;
prescription_id: number | null;
drug: number | null;
drug_name: string | null;
inventory_item: number | null;
inventory_item_name: string | null;
stock_issue: number | null;
location: number | null;
location_name: string | null;
location_code: string | null;
quantity_dispensed: number;
selling_price: string | null;
dispensed_by: number | null;
dispensed_by_name: string | null;
dispensed_at: string;
}

type Tab = "queue" | "stock" | "history";

function formatDate(value: string | null | undefined) {
if (!value) {
return "Ã¢â‚¬â€";
}

const date = new Date(value);

if (Number.isNaN(date.getTime())) {
return value;
}

return date.toLocaleString();
}

function formatCurrency(value: string | number | null | undefined) {
if (value === null || value === undefined || value === "") {
return "Ã¢â‚¬â€";
}

const amount = Number(value);

if (Number.isNaN(amount)) {
return `KES ${value}`;
}

return `KES ${amount.toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function isExpired(expiryDate: string | null) {
if (!expiryDate) {
return false;
}

const expiry = new Date(`${expiryDate}T23:59:59`);
return expiry.getTime() < Date.now();
}

export default function PharmacyPage() {
const [activeTab, setActiveTab] = useState<Tab>("queue");

const [queue, setQueue] = useState<PharmacyQueueItem[]>([]);
const [stock, setStock] = useState<PharmacyStockItem[]>([]);
const [history, setHistory] = useState<DispensingRecord[]>([]);

const [loading, setLoading] = useState(true);
const [refreshing, setRefreshing] = useState(false);

const [error, setError] = useState("");

const [stockSearch, setStockSearch] = useState("");

const [selectedTreatment, setSelectedTreatment] =
useState<PharmacyQueueItem | null>(null);

const [selectedStock, setSelectedStock] =
useState<PharmacyStockItem | null>(null);

const [quantity, setQuantity] = useState(1);

const [dispensing, setDispensing] = useState(false);
const [dispenseError, setDispenseError] = useState("");
const [dispenseSuccess, setDispenseSuccess] = useState("");

const [showDispenseModal, setShowDispenseModal] = useState(false);

const [showReviewModal, setShowReviewModal] = useState(false);
const [selectedReviewPrescription, setSelectedReviewPrescription] =
useState<PharmacyQueueItem | null>(null);
const [reviewDecision, setReviewDecision] =
useState<"APPROVED" | "QUERY" | "REJECTED">("APPROVED");
const [reviewInventoryItemId, setReviewInventoryItemId] =
useState<number | null>(null);
const [reviewIsSubstitution, setReviewIsSubstitution] = useState(false);
const [reviewSubstitutionReason, setReviewSubstitutionReason] = useState("");
const [reviewNotes, setReviewNotes] = useState("");
const [reviewing, setReviewing] = useState(false);
const [reviewError, setReviewError] = useState("");
const [reviewSuccess, setReviewSuccess] = useState("");

const loadPharmacyData = async (showRefreshState = false) => {
try {
setError("");
  if (showRefreshState) {
    setRefreshing(true);
  } else {
    setLoading(true);
  }

  const [queueData, stockData, historyData] = await Promise.all([
    getPharmacyQueue(),
    getPharmacyStock(),
    getPharmacyHistory(),
  ]);

  setQueue(
    Array.isArray(queueData)
      ? queueData
      : queueData?.results || []
  );

  setStock(
    Array.isArray(stockData)
      ? stockData
      : stockData?.results || []
  );

  setHistory(
    Array.isArray(historyData)
      ? historyData
      : historyData?.results || []
  );
} catch (err) {
  console.error("Failed to load pharmacy data:", err);

  setError(
    err instanceof Error
      ? err.message
      : "Failed to load pharmacy data."
  );
} finally {
  setLoading(false);
  setRefreshing(false);
}

};

useEffect(() => {
void loadPharmacyData();
}, []);

const filteredStock = useMemo(() => {
const search = stockSearch.trim().toLowerCase();
if (!search) {
  return stock;
}

return stock.filter((item) => {
  return (
    item.item_name?.toLowerCase().includes(search) ||
    item.batch_number?.toLowerCase().includes(search) ||
    item.location_name?.toLowerCase().includes(search)
  );
});

}, [stock, stockSearch]);

const todayDispensingCount = useMemo(() => {
const today = new Date();
return history.filter((record) => {
  const date = new Date(record.dispensed_at);

  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
}).length;

}, [history]);

const totalAvailableUnits = useMemo(() => {
return stock.reduce(
(total, item) => total + Number(item.available_quantity || 0),
0
);
}, [stock]);

const maxDispenseQuantity = selectedStock
  ? Math.min(
      Number(selectedStock.available_quantity || 0),
      selectedTreatment?.record_type === "PRESCRIPTION"
        ? Number(selectedTreatment.remaining_quantity || 0)
        : Number(selectedStock.available_quantity || 0)
    )
  : 0;

const openDispenseModal = (treatment: PharmacyQueueItem) => {
if (
  treatment.record_type === "PRESCRIPTION" &&
  treatment.review_decision !== "APPROVED"
) {
  return;
}

setSelectedTreatment(treatment);
setSelectedStock(null);
setQuantity(1);
setDispenseError("");
setDispenseSuccess("");
setShowDispenseModal(true);
};

const closeDispenseModal = () => {
if (dispensing) {
return;
}
setShowDispenseModal(false);
setSelectedTreatment(null);
setSelectedStock(null);
setQuantity(1);
setDispenseError("");
setDispenseSuccess("");

};

const handleDispense = async () => {
if (!selectedTreatment) {
return;
}
if (!selectedStock) {
  setDispenseError(
    "Please select the Supply Chain stock item to dispense."
  );
  return;
}

if (
  selectedTreatment.record_type === "PRESCRIPTION" &&
  (
    !selectedTreatment.approved_inventory_item ||
    selectedStock.item !== selectedTreatment.approved_inventory_item
  )
) {
  setDispenseError(
    "The selected stock item is not the item approved by the pharmacist. A new review is required."
  );
  return;
}

if (quantity <= 0) {
  setDispenseError(
    "Quantity must be greater than zero."
  );
  return;
}

if (quantity > selectedStock.available_quantity) {
  setDispenseError(
    `Only ${selectedStock.available_quantity} ${selectedStock.item_unit}(s) are available.`
  );
  return;
}

if (
  selectedTreatment.record_type === "PRESCRIPTION" &&
  quantity > Number(selectedTreatment.remaining_quantity || 0)
) {
  setDispenseError(
    `Only ${selectedTreatment.remaining_quantity} prescribed unit(s) remain to be dispensed.`
  );
  return;
}

if (selectedStock.selling_price === null) {
  setDispenseError(
    "No active selling price is configured for this item in the selected Pharmacy Store."
  );
  return;
}

try {
  setDispensing(true);
  setDispenseError("");
  setDispenseSuccess("");

  const dispensePayload = {
    inventory_item: selectedStock.item,
    location: selectedStock.location,
    quantity,
  };

  if (selectedTreatment.record_type === "PRESCRIPTION") {
    await dispensePharmacyItem({
      ...dispensePayload,
      prescription_id:
        selectedTreatment.prescription_id ?? selectedTreatment.id,
    });
  } else {
    await dispensePharmacyItem({
      ...dispensePayload,
      treatment_id: selectedTreatment.id,
    });
  }

  setDispenseSuccess(
    "Dispensing completed successfully."
  );

  await loadPharmacyData(true);

  setTimeout(() => {
    setShowDispenseModal(false);
    setSelectedTreatment(null);
    setSelectedStock(null);
    setQuantity(1);
    setDispenseSuccess("");
  }, 700);
} catch (err) {
  console.error("Dispensing failed:", err);

  setDispenseError(
    err instanceof Error
      ? err.message
      : "Dispensing failed. Please try again."
  );
} finally {
  setDispensing(false);
}

};

const openReviewModal = (prescription: PharmacyQueueItem) => {
  setSelectedReviewPrescription(prescription);
  setReviewDecision("APPROVED");
  setReviewInventoryItemId(null);
  setReviewIsSubstitution(false);
  setReviewSubstitutionReason("");
  setReviewNotes("");
  setReviewError("");
  setReviewSuccess("");
  setShowReviewModal(true);
};

const closeReviewModal = () => {
  if (reviewing) {
    return;
  }
  setShowReviewModal(false);
  setSelectedReviewPrescription(null);
  setReviewInventoryItemId(null);
  setReviewSubstitutionReason("");
  setReviewNotes("");
  setReviewError("");
  setReviewSuccess("");
};

const handlePrescriptionReview = async () => {
  if (reviewing || !selectedReviewPrescription) {
    return;
  }

  const prescriptionId =
    selectedReviewPrescription.prescription_id ??
    selectedReviewPrescription.id;

  if (
    reviewDecision === "APPROVED" &&
    (!reviewInventoryItemId || reviewInventoryItemId <= 0)
  ) {
    setReviewError("Select the Pharmacy stock item to approve.");
    return;
  }

  if (
    reviewDecision === "APPROVED" &&
    reviewIsSubstitution &&
    !reviewSubstitutionReason.trim()
  ) {
    setReviewError("A reason is required when approving a substitution.");
    return;
  }

  if (
    reviewDecision !== "APPROVED" &&
    !reviewNotes.trim()
  ) {
    setReviewError("Notes are required for QUERY or REJECTED decisions.");
    return;
  }

  try {
    setReviewing(true);
    setReviewError("");
    setReviewSuccess("");

    if (reviewDecision === "APPROVED") {
      await reviewPharmacyPrescription(prescriptionId, {
        decision: "APPROVED",
        inventory_item: reviewInventoryItemId as number,
        is_substitution: reviewIsSubstitution,
        ...(reviewIsSubstitution
          ? { substitution_reason: reviewSubstitutionReason.trim() }
          : {}),
        ...(reviewNotes.trim()
          ? { notes: reviewNotes.trim() }
          : {}),
      });
    } else {
      await reviewPharmacyPrescription(prescriptionId, {
        decision: reviewDecision,
        notes: reviewNotes.trim(),
      });
    }

    setReviewSuccess("Pharmacist review recorded successfully.");
    await loadPharmacyData(true);
  } catch (err) {
    console.error("Prescription review failed:", err);
    setReviewError(
      err instanceof Error
        ? err.message
        : "Prescription review failed. Please try again."
    );
  } finally {
    setReviewing(false);
  }
};

if (loading) {
return ( <div className="min-h-screen bg-slate-50 p-6"> <div className="mx-auto max-w-7xl"> <div className="mb-6"> <div className="h-8 w-56 animate-pulse rounded bg-slate-200" /> <div className="mt-2 h-4 w-80 animate-pulse rounded bg-slate-200" /> </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((card) => (
          <div
            key={card}
            className="h-32 animate-pulse rounded-xl bg-white shadow-sm"
          />
        ))}
      </div>

      <div className="mt-6 h-96 animate-pulse rounded-xl bg-white shadow-sm" />
    </div>
  </div>
);

}

return ( <div className="min-h-screen bg-slate-50 p-4 md:p-6"> <div className="mx-auto max-w-7xl">
{/* Header */} <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"> <div> <h1 className="text-2xl font-bold text-slate-900">
Pharmacy </h1>

        <p className="mt-1 text-sm text-slate-500">
          Prescription dispensing, pharmacy stock and dispensing history
        </p>
      </div>

      <button
        type="button"
        onClick={() => void loadPharmacyData(true)}
        disabled={refreshing}
        className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {refreshing ? "Refreshing..." : "Refresh"}
      </button>
    </div>

    {/* Error */}
    {error && (
      <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        <div className="font-semibold">
          Unable to load Pharmacy data
        </div>

        <div className="mt-1">{error}</div>
      </div>
    )}

    {/* Summary cards */}
    <div className="grid gap-4 md:grid-cols-3">
      <button
        type="button"
        onClick={() => setActiveTab("queue")}
        className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-slate-300 hover:shadow"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Prescription Queue
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {queue.length}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Pending prescriptions
            </p>
          </div>

          <div className="rounded-lg bg-blue-50 px-3 py-2 text-blue-700">
            Rx
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => setActiveTab("stock")}
        className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-slate-300 hover:shadow"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Pharmacy Stock
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {stock.length}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Stock batches Ã‚Â· {totalAvailableUnits} units available
            </p>
          </div>

          <div className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-700">
            Stock
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => setActiveTab("history")}
        className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-slate-300 hover:shadow"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Dispensing History
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {todayDispensingCount}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Dispensed today Ã‚Â· {history.length} total records
            </p>
          </div>

          <div className="rounded-lg bg-violet-50 px-3 py-2 text-violet-700">
            History
          </div>
        </div>
      </button>
    </div>

    {/* Navigation tabs */}
    <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-4">
        <nav className="flex gap-6 overflow-x-auto">
          {[
            {
              id: "queue" as Tab,
              label: "Prescription Queue",
            },
            {
              id: "stock" as Tab,
              label: "Pharmacy Stock",
            },
            {
              id: "history" as Tab,
              label: "Dispensing History",
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium transition ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="p-4 md:p-6">
        {/* Prescription Queue */}
        {activeTab === "queue" && (
          <section>
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Prescription Queue
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Clinical prescriptions awaiting Pharmacy dispensing.
              </p>
            </div>

            {queue.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                <div className="text-lg font-semibold text-slate-700">
                  Queue is clear
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  There are no prescriptions currently awaiting dispensing.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead>
                    <tr className="text-left">
                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Patient
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Medicine
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Dose
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Frequency
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Duration
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Prescribed
                      </th>

                      <th className="px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {queue.map((item) => (
                      <tr
                        key={`${item.record_type}:${item.id}`}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-3 py-4">
                          <div className="font-medium text-slate-900">
                            {item.patient_name || "Unknown patient"}
                          </div>

                          <div className="mt-1 text-xs text-slate-500">
                            {item.record_type === "PRESCRIPTION" ? `Prescription #${item.prescription_id ?? item.id}` : `Treatment #${item.id}`}
                          </div>
                        </td>

                        <td className="px-3 py-4">
                          <div className="font-medium text-slate-900">
                            {item.drug || "Ã¢â‚¬â€"}
                          </div>

                          {item.instructions && (
                            <div className="mt-1 max-w-xs text-xs text-slate-500">
                              {item.instructions}
                            </div>
                          )}

                          {item.record_type === "PRESCRIPTION" &&
                            item.review_decision && (
                              <div className="mt-3 max-w-xs space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-3">
                                <div className="text-xs font-semibold text-slate-700">
                                  Pharmacist review
                                </div>

                                {item.review_notes && (
                                  <div className="text-xs text-slate-600">
                                    <span className="font-medium">Notes: </span>
                                    {item.review_notes}
                                  </div>
                                )}

                                {item.is_substitution && (
                                  <div className="text-xs text-amber-800">
                                    <span className="font-semibold">
                                      Substitution:{" "}
                                    </span>
                                    {item.substitution_reason ||
                                      "Reason not supplied"}
                                  </div>
                                )}

                                {item.reviewed_by != null && (
                                  <div className="text-xs text-slate-500">
                                    Reviewer ID: {item.reviewed_by}
                                  </div>
                                )}

                                {item.reviewed_at && (
                                  <div className="text-xs text-slate-500">
                                    Reviewed: {formatDate(item.reviewed_at)}
                                  </div>
                                )}
                              </div>
                            )}
                        </td>

                        <td className="px-3 py-4 text-sm text-slate-700">
                          {item.dosage || "Ã¢â‚¬â€"}
                        </td>

                        <td className="px-3 py-4 text-sm text-slate-700">
                          {item.frequency || "Ã¢â‚¬â€"}
                        </td>

                        <td className="px-3 py-4 text-sm text-slate-700">
                          {item.duration || "Ã¢â‚¬â€"}
                        </td>

                        <td className="px-3 py-4 text-sm text-slate-500">
                          {formatDate(item.prescribed_at)}
                        </td>

                        <td className="px-3 py-4 text-right">
                          {item.record_type === "PRESCRIPTION" ? (
                            <div className="flex min-w-[150px] flex-col items-end gap-2">
                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                  item.review_decision === "APPROVED"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : item.review_decision === "QUERY"
                                      ? "bg-amber-100 text-amber-800"
                                      : item.review_decision === "REJECTED"
                                        ? "bg-red-100 text-red-800"
                                        : "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {item.review_decision ?? "NOT REVIEWED"}
                              </span>

                              {item.approved_item_name && (
                                <span className="max-w-[180px] text-right text-xs text-slate-500">
                                  Approved: {item.approved_item_name}
                                </span>
                              )}

                              <div className="flex flex-wrap justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => openReviewModal(item)}
                                  className="rounded-lg border border-indigo-300 bg-white px-3 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50"
                                >
                                  {item.review_decision ? "Re-review" : "Review"}
                                </button>

                                {item.review_decision === "APPROVED" && (
                                  <button
                                    type="button"
                                    onClick={() => openDispenseModal(item)}
                                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                                  >
                                    Dispense
                                  </button>
                                )}
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openDispenseModal(item)}
                              className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                            >
                              Dispense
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
        )}

        {/* Pharmacy Stock */}
        {activeTab === "stock" && (
          <section>
            <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Pharmacy Stock
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Current available stock supplied by the Supply Chain module.
                </p>
              </div>

              <div className="w-full md:w-80">
                <label
                  htmlFor="stock-search"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Search stock
                </label>

                <input
                  id="stock-search"
                  type="text"
                  value={stockSearch}
                  onChange={(event) =>
                    setStockSearch(event.target.value)
                  }
                  placeholder="Search item, batch or store..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {filteredStock.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                <div className="text-lg font-semibold text-slate-700">
                  No stock found
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  {stockSearch
                    ? "Try a different search term."
                    : "There is currently no available Pharmacy stock."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead>
                    <tr className="text-left">
                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Item
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Batch
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Expiry
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Available
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Selling Price
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Store
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredStock.map((item) => {
                      const expired = isExpired(item.expiry_date);

                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-3 py-4">
                            <div className="font-medium text-slate-900">
                              {item.item_name}
                            </div>

                            <div className="mt-1 text-xs text-slate-500">
                              Unit: {item.item_unit || "Ã¢â‚¬â€"}
                            </div>
                          </td>

                          <td className="px-3 py-4 text-sm text-slate-700">
                            {item.batch_number || "Ã¢â‚¬â€"}
                          </td>

                          <td className="px-3 py-4">
                            <span
                              className={
                                expired
                                  ? "text-sm font-medium text-red-600"
                                  : "text-sm text-slate-700"
                              }
                            >
                              {item.expiry_date || "Ã¢â‚¬â€"}
                            </span>

                            {expired && (
                              <div className="mt-1 text-xs font-medium text-red-600">
                                Expired
                              </div>
                            )}
                          </td>

                          <td className="px-3 py-4">
                            <span
                              className={`text-sm font-semibold ${
                                item.available_quantity <= 0
                                  ? "text-red-600"
                                  : "text-slate-900"
                              }`}
                            >
                              {item.available_quantity}
                            </span>
                          </td>

                          <td className="px-3 py-4">
                            <span className="text-sm font-semibold text-slate-900">
                              {formatCurrency(item.selling_price)}
                            </span>
                          </td>

                          <td className="px-3 py-4">
                            <div className="text-sm text-slate-700">
                              {item.location_name || "Ã¢â‚¬â€"}
                            </div>

                            <div className="mt-1 text-xs text-slate-500">
                              {item.location_code || ""}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Dispensing History */}
        {activeTab === "history" && (
          <section>
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Dispensing History
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Historical Pharmacy dispensing transactions linked to Supply Chain.
              </p>
            </div>

            {history.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                <div className="text-lg font-semibold text-slate-700">
                  No dispensing records
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  Pharmacy dispensing transactions will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead>
                    <tr className="text-left">
                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Treatment
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Item
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Quantity
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Selling Price
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Store
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Dispensed By
                      </th>

                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Date
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {history.map((record) => (
                      <tr
                        key={record.id}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-3 py-4 text-sm font-medium text-slate-900">
                          {record.prescription_id ? `Prescription #${record.prescription_id}` : record.treatment_id ? `Treatment #${record.treatment_id}` : "—"}
                        </td>

                        <td className="px-3 py-4">
                          <div className="text-sm font-medium text-slate-900">
                            {record.inventory_item_name ||
                              record.drug_name ||
                              "Ã¢â‚¬â€"}
                          </div>

                          {record.stock_issue && (
                            <div className="mt-1 text-xs text-slate-500">
                              Stock Issue #{record.stock_issue}
                            </div>
                          )}
                        </td>

                        <td className="px-3 py-4 text-sm text-slate-700">
                          {record.quantity_dispensed}
                        </td>

                        <td className="px-3 py-4 text-sm font-medium text-slate-900">
                          {formatCurrency(record.selling_price)}
                        </td>

                        <td className="px-3 py-4 text-sm text-slate-700">
                          {record.location_name || "Ã¢â‚¬â€"}

                          {record.location_code && (
                            <div className="mt-1 text-xs text-slate-500">
                              {record.location_code}
                            </div>
                          )}
                        </td>

                        <td className="px-3 py-4 text-sm text-slate-700">
                          {record.dispensed_by_name || "Ã¢â‚¬â€"}
                        </td>

                        <td className="px-3 py-4 text-sm text-slate-500">
                          {formatDate(record.dispensed_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  </div>

  {/* Dispensing Modal */}
  {showDispenseModal && selectedTreatment && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl">
        <div className="border-b border-slate-200 px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Dispense Medicine
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {selectedTreatment.record_type === "PRESCRIPTION" ? `Prescription #${selectedTreatment.prescription_id ?? selectedTreatment.id}` : `Treatment #${selectedTreatment.id}`}
              </p>
            </div>

            <button
              type="button"
              onClick={closeDispenseModal}
              disabled={dispensing}
              className="rounded-lg px-3 py-1 text-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              aria-label="Close"
            >
              Ãƒâ€”
            </button>
          </div>
        </div>

        <div className="space-y-6 p-6">
          {/* Prescription */}
          <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
            <div className="mb-3 text-sm font-semibold uppercase tracking-wide text-blue-700">
              Prescription
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <div className="text-xs text-slate-500">Patient</div>
                <div className="mt-1 font-semibold text-slate-900">
                  {selectedTreatment.patient_name}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Medicine</div>
                <div className="mt-1 font-semibold text-slate-900">
                  {selectedTreatment.drug || "â€”"}
                </div>
              </div>
              {selectedTreatment.record_type === "PRESCRIPTION" && (
                <div className="rounded-md border border-green-200 bg-green-50 p-3">
                  <div className="text-xs font-semibold uppercase tracking-wide text-green-800">
                    Pharmacist-approved medicine
                  </div>
                  <div className="mt-1 font-semibold text-green-900">
                    {selectedTreatment.approved_item_name || "Approved item"}
                    {selectedTreatment.approved_item_unit
                      ? ` (${selectedTreatment.approved_item_unit})`
                      : ""}
                  </div>
                  {selectedTreatment.is_substitution && (
                    <div className="mt-2 text-xs text-amber-800">
                      <span className="font-semibold">Substitution reason: </span>
                      {selectedTreatment.substitution_reason ||
                        "No reason recorded"}
                    </div>
                  )}
                </div>
              )}
              {selectedTreatment.record_type === "PRESCRIPTION" && (
                <div>
                  <div className="text-xs text-slate-500">Prescribed / Remaining</div>
                  <div className="mt-1 text-sm font-semibold text-slate-800">
                    {selectedTreatment.quantity ?? "â€”"} /{" "}
                    {selectedTreatment.remaining_quantity ?? "â€”"}{" "}
                    {selectedTreatment.unit || "units"}
                  </div>
                </div>
              )}
              <div>
                <div className="text-xs text-slate-500">Dosage</div>
                <div className="mt-1 text-sm text-slate-800">
                  {selectedTreatment.dosage || "â€”"}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Frequency</div>
                <div className="mt-1 text-sm text-slate-800">
                  {selectedTreatment.frequency || "â€”"}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Duration</div>
                <div className="mt-1 text-sm text-slate-800">
                  {selectedTreatment.duration || "â€”"}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Instructions</div>
                <div className="mt-1 text-sm text-slate-800">
                  {selectedTreatment.instructions || "â€”"}
                </div>
              </div>
            </div>
          </div>

          {/* Stock selection */}
          <div>
            <div className="mb-3">
              <h3 className="font-semibold text-slate-900">
                Supply Chain Stock
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Select the actual Pharmacy Store inventory item to issue.
              </p>
            </div>

            {stock.length === 0 ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                No available Pharmacy stock exists.
              </div>
            ) : (
              <div className="space-y-3">
                {stock.map((item) => {
                  const expired = isExpired(item.expiry_date);
                  const notApprovedItem =
                    selectedTreatment.record_type === "PRESCRIPTION" &&
                    (
                      !selectedTreatment.approved_inventory_item ||
                      item.item !== selectedTreatment.approved_inventory_item
                    );

                  const unavailable =
                    item.available_quantity <= 0 ||
                    expired ||
                    item.selling_price === null ||
                    notApprovedItem;

                  const selected =
                    selectedStock?.id === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={unavailable || dispensing}
                      onClick={() => {
                        setSelectedStock(item);
                        setQuantity(1);
                        setDispenseError("");
                      }}
                      className={`w-full rounded-lg border p-4 text-left transition ${
                        selected
                          ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100"
                          : unavailable
                          ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-60"
                          : "border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                          <div className="font-semibold text-slate-900">
                            {item.item_name}
                          </div>

                          <div className="mt-1 text-xs text-slate-500">
                            Batch: {item.batch_number || "Ã¢â‚¬â€"} Ã‚Â· Store:{" "}
                            {item.location_name || "Ã¢â‚¬â€"}
                          </div>

                          <div className="mt-2 text-xs text-slate-500">
                            Expiry: {item.expiry_date || "Ã¢â‚¬â€"}
                          </div>
                        </div>

                        <div className="text-left md:text-right">
                          <div className="text-sm font-semibold text-slate-900">
                            {formatCurrency(item.selling_price)}
                          </div>

                          <div className="mt-1 text-xs text-slate-500">
                            Available: {item.available_quantity}{" "}
                            {item.item_unit || "units"}
                          </div>

                          {expired && (
                            <div className="mt-1 text-xs font-semibold text-red-600">
                              Expired
                            </div>
                          )}

                          {notApprovedItem && (
                            <div className="mt-1 text-xs font-semibold text-amber-700">
                              Not approved for this prescription
                            </div>
                          )}

                          {!expired &&
                            item.selling_price === null && (
                              <div className="mt-1 text-xs font-semibold text-red-600">
                                Price not configured
                              </div>
                            )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quantity and total */}
          {selectedStock && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="dispense-quantity"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Quantity to dispense
                  </label>

                  <input
                    id="dispense-quantity"
                    type="number"
                    min={1}
                    max={maxDispenseQuantity}
                    value={quantity}
                    onChange={(event) => {
                      const value = Number(event.target.value);

                      setQuantity(
                        Number.isFinite(value) ? value : 0
                      );

                      setDispenseError("");
                    }}
                    disabled={dispensing}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  />

                  <p className="mt-1 text-xs text-slate-500">
                    Maximum dispensable:{" "}
                    {maxDispenseQuantity}
                  </p>
                </div>

                <div>
                  <div className="text-sm font-medium text-slate-700">
                    Total
                  </div>

                  <div className="mt-2 text-2xl font-bold text-slate-900">
                    {formatCurrency(
                      Number(selectedStock.selling_price || 0) *
                        quantity
                    )}
                  </div>

                  <div className="mt-1 text-xs text-slate-500">
                    {formatCurrency(selectedStock.selling_price)} per{" "}
                    {selectedStock.item_unit || "unit"}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Feedback */}
          {dispenseError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {dispenseError}
            </div>
          )}

          {dispenseSuccess && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {dispenseSuccess}
            </div>
          )}
        </div>

        {/* Modal actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={closeDispenseModal}
            disabled={dispensing}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => void handleDispense()}
            disabled={
              dispensing ||
              !selectedStock ||
              quantity <= 0 ||
              (selectedStock
                ? quantity > maxDispenseQuantity
                : true)
            }
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {dispensing ? "Dispensing..." : "Dispense"}
          </button>
        </div>
      </div>
    </div>
  )}

  {/* Pharmacist Prescription Review Modal */}
  {showReviewModal && selectedReviewPrescription && (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Pharmacist Prescription Review
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Prescription #{selectedReviewPrescription.prescription_id ?? selectedReviewPrescription.id}
            </p>
          </div>
          <button
            type="button"
            onClick={closeReviewModal}
            disabled={reviewing}
            aria-label="Close review"
            className="rounded-lg px-3 py-1 text-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            ?
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-blue-700">
              Prescription details
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="text-xs text-slate-500">Patient</div>
                <div className="mt-1 font-semibold text-slate-900">
                  {selectedReviewPrescription.patient_name}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Prescribed medicine</div>
                <div className="mt-1 font-semibold text-slate-900">
                  {selectedReviewPrescription.drug}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Dose and route</div>
                <div className="mt-1 text-sm text-slate-800">
                  {selectedReviewPrescription.dosage}
                  {selectedReviewPrescription.route ? ` ? ${selectedReviewPrescription.route}` : ""}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Frequency / duration</div>
                <div className="mt-1 text-sm text-slate-800">
                  {selectedReviewPrescription.frequency} ? {selectedReviewPrescription.duration}
                </div>
              </div>
              {selectedReviewPrescription.review_decision && (
                <div>
                  <div className="text-xs text-slate-500">Previous decision</div>
                  <div className="mt-1 text-sm font-semibold text-slate-800">
                    {selectedReviewPrescription.review_decision}
                  </div>
                </div>
              )}
              {selectedReviewPrescription.review_notes && (
                <div>
                  <div className="text-xs text-slate-500">Previous review notes</div>
                  <div className="mt-1 text-sm text-slate-800">
                    {selectedReviewPrescription.review_notes}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="pharmacy-review-decision"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Review decision
            </label>
            <select
              id="pharmacy-review-decision"
              value={reviewDecision}
              onChange={(event) => {
                setReviewDecision(
                  event.target.value as "APPROVED" | "QUERY" | "REJECTED"
                );
                setReviewInventoryItemId(null);
                setReviewIsSubstitution(false);
                setReviewSubstitutionReason("");
                setReviewNotes("");
                setReviewError("");
                setReviewSuccess("");
              }}
              disabled={reviewing}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
            >
              <option value="APPROVED">Approve prescription</option>
              <option value="QUERY">Query prescriber</option>
              <option value="REJECTED">Reject prescription</option>
            </select>
          </div>

          {reviewDecision === "APPROVED" && (
            <>
              <div>
                <h3 className="mb-1 text-sm font-semibold text-slate-800">
                  Select approved Pharmacy stock item
                </h3>
                <p className="mb-3 text-xs text-slate-500">
                  Select the actual Supply Chain inventory item. Expired or zero-quantity stock is excluded. Selling price is checked when dispensing.
                </p>

                {stock.filter(
                  (item, index, items) =>
                    item.item_category === "drug" &&
                    item.available_quantity > 0 &&
                    !isExpired(item.expiry_date) &&
                    items.findIndex(
                      (candidate) =>
                        candidate.item === item.item &&
                        candidate.item_category === "drug" &&
                        candidate.available_quantity > 0 &&
                        !isExpired(candidate.expiry_date)
                    ) === index
                ).length === 0 ? (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    No positive-quantity, unexpired Pharmacy stock items are currently available for approval.
                  </div>
                ) : (
                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {stock
                      .filter(
                        (item, index, items) =>
                          item.item_category === "drug" &&
                          item.available_quantity > 0 &&
                          !isExpired(item.expiry_date) &&
                          items.findIndex(
                            (candidate) =>
                              candidate.item === item.item &&
                              candidate.item_category === "drug" &&
                              candidate.available_quantity > 0 &&
                              !isExpired(candidate.expiry_date)
                          ) === index
                      )
                      .map((item) => {
                        const selected =
                          reviewInventoryItemId === item.item;

                        return (
                          <button
                            key={item.item}
                            type="button"
                            disabled={reviewing}
                            onClick={() => {
                              setReviewInventoryItemId(item.item);
                              setReviewError("");
                            }}
                            className={`w-full rounded-lg border p-3 text-left transition ${
                              selected
                                ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100"
                                : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <div className="font-semibold text-slate-900">
                                  {item.item_name}
                                </div>
                                <div className="mt-1 text-xs text-slate-500">
                                  {item.item_unit || "Unit"} ? {item.location_name}
                                </div>
                                <div className="mt-1 text-xs text-slate-500">
                                  Available in listed batch: {item.available_quantity}
                                </div>
                              </div>
                              <span className="text-xs font-semibold text-indigo-700">
                                {selected ? "Selected" : "Select"}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-slate-200 p-4">
                <label className="flex items-start gap-3 text-sm font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={reviewIsSubstitution}
                    onChange={(event) => {
                      setReviewIsSubstitution(event.target.checked);
                      if (!event.target.checked) {
                        setReviewSubstitutionReason("");
                      }
                      setReviewError("");
                    }}
                    disabled={reviewing}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>
                    This approved medicine is a substitution for the prescribed medicine.
                    <span className="mt-1 block text-xs font-normal text-slate-500">
                      Declare this explicitly whenever the selected stock item differs from the prescribed medicine.
                    </span>
                  </span>
                </label>

                {reviewIsSubstitution && (
                  <div className="mt-4">
                    <label
                      htmlFor="pharmacy-substitution-reason"
                      className="mb-1 block text-sm font-medium text-slate-700"
                    >
                      Substitution reason <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      id="pharmacy-substitution-reason"
                      value={reviewSubstitutionReason}
                      onChange={(event) =>
                        setReviewSubstitutionReason(event.target.value)
                      }
                      rows={3}
                      disabled={reviewing}
                      placeholder="Document why this alternative medicine is clinically appropriate."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                    />
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="pharmacy-approval-notes"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Review notes <span className="text-xs font-normal text-slate-500">(optional)</span>
                </label>
                <textarea
                  id="pharmacy-approval-notes"
                  value={reviewNotes}
                  onChange={(event) => setReviewNotes(event.target.value)}
                  rows={2}
                  disabled={reviewing}
                  placeholder="Additional pharmacist comments..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                />
              </div>
            </>
          )}

          {reviewDecision !== "APPROVED" && (
            <div>
              <label
                htmlFor="pharmacy-review-notes"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                {reviewDecision === "QUERY" ? "Query details" : "Rejection reason"}{" "}
                <span className="text-red-600">*</span>
              </label>
              <textarea
                id="pharmacy-review-notes"
                value={reviewNotes}
                onChange={(event) => setReviewNotes(event.target.value)}
                rows={4}
                disabled={reviewing}
                placeholder={
                  reviewDecision === "QUERY"
                    ? "Explain what clarification or correction is required from the prescriber..."
                    : "Document the clinical or operational reason for rejecting this prescription..."
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
              />
            </div>
          )}

          {reviewError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {reviewError}
            </div>
          )}

          {reviewSuccess && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {reviewSuccess}
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={closeReviewModal}
            disabled={reviewing}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => void handlePrescriptionReview()}
            disabled={
              reviewing ||
              (reviewDecision === "APPROVED" &&
                (!reviewInventoryItemId ||
                  (reviewIsSubstitution && !reviewSubstitutionReason.trim()))) ||
              (reviewDecision !== "APPROVED" && !reviewNotes.trim())
            }
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {reviewing
              ? "Submitting review..."
              : reviewDecision === "APPROVED"
                ? "Approve prescription"
                : reviewDecision === "QUERY"
                  ? "Submit query"
                  : "Reject prescription"}
          </button>
        </div>
      </div>
    </div>
  )}
</div>
);
}
