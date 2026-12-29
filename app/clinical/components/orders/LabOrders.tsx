"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Trash2,
  TestTube2,
  Eye,
  X,
  FileText,
} from "lucide-react";
import { fetchWithAuth } from "../../../lib/api";

interface Props {
  encounterId: number;
}

interface LabTest {
  id: number;
  name: string;
  code: string;
  category: string;
  specimen_type: string;
  normal_range: string;
  unit: string;
  price: number | string;
}

interface SelectedTest {
  test: LabTest;
  priority: "routine" | "urgent" | "stat";
  indication: string;
}

interface LabParameterResult {
  parameter_id: number;
  parameter_name: string;
  code: string;
  input_value: string | number | null;
  unit?: string | null;
  normal_range?: string | null;
  min_value?: string | null;
  max_value?: string | null;
  flag?: "LOW" | "NORMAL" | "HIGH" | "—" | string;
}

interface LabResult {
  id: number;
  verified_by_name?: string | null;
  result_data?: Record<string, unknown> | null;
  parameter_results?: LabParameterResult[];
  created_at?: string;
  order?: number | null;
  verified_by?: number | null;
}

interface LabOrderItem {
  id: number;
  test: number;
  quantity?: number;
  test_detail?: LabTest;
}

interface LabOrder {
  id: number;
  items: LabOrderItem[];
  laboratory_result?: LabResult | null;
  status: string;
  priority: string;
  clinical_indication: string;
  created_at: string;
  encounter: number;
}

export default function LabOrders({
  encounterId,
}: Props) {
  const [search, setSearch] = useState("");
  const [labTests, setLabTests] = useState<LabTest[]>([]);
  const [selectedTests, setSelectedTests] = useState<
    SelectedTest[]
  >([]);

  const [labOrders, setLabOrders] = useState<LabOrder[]>(
    []
  );

  const [loading, setLoading] = useState(true);
  const [loadingOrders, setLoadingOrders] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  const [selectedResult, setSelectedResult] =
    useState<LabOrder | null>(null);

  useEffect(() => {
    async function loadLabTests() {
      try {
        setLoading(true);

        const data = await fetchWithAuth(
          "/laboratory/tests/"
        );

        const tests = Array.isArray(data)
          ? data
          : data?.results || [];

        setLabTests(tests);
      } catch (err) {
        console.error(err);

        setError(
          "Unable to load laboratory tests."
        );
      } finally {
        setLoading(false);
      }
    }

    loadLabTests();
  }, []);

  async function loadLabOrders() {
    try {
      setLoadingOrders(true);

      const data = await fetchWithAuth(
        "/laboratory/orders/"
      );

      const orders = Array.isArray(data)
        ? data
        : data?.results || [];

      const encounterOrders = orders.filter(
        (order: LabOrder) =>
          Number(order.encounter) ===
          Number(encounterId)
      );

      setLabOrders(encounterOrders);
    } catch (err) {
      console.error(err);

      setError(
        "Unable to load laboratory requests."
      );
    } finally {
      setLoadingOrders(false);
    }
  }

  useEffect(() => {
    loadLabOrders();
  }, [encounterId]);

  const filteredTests = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return [];
    }

    return labTests.filter(
      (test) =>
        test.name
          .toLowerCase()
          .includes(query) ||
        test.code
          .toLowerCase()
          .includes(query) ||
        test.category
          .toLowerCase()
          .includes(query)
    );
  }, [search, labTests]);

  function addTest(test: LabTest) {
    if (
      selectedTests.some(
        (selected) =>
          selected.test.id === test.id
      )
    ) {
      return;
    }

    setSelectedTests([
      ...selectedTests,
      {
        test,
        priority: "routine",
        indication: "",
      },
    ]);

    setSearch("");
  }

  function updateTest(
    index: number,
    field: "priority" | "indication",
    value: string
  ) {
    const updated = [...selectedTests];

    updated[index] = {
      ...updated[index],
      [field]: value,
    } as SelectedTest;

    setSelectedTests(updated);
  }

  function removeTest(index: number) {
    setSelectedTests(
      selectedTests.filter(
        (_, i) => i !== index
      )
    );
  }

  async function submitOrders() {
    if (
      !selectedTests.length ||
      submitting
    ) {
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      await fetchWithAuth(
        "/laboratory/orders/",
        {
          method: "POST",
          body: JSON.stringify({
            encounter: encounterId,
            priority:
              selectedTests[0].priority,
            clinical_indication:
              selectedTests
                .map((item) =>
                  item.indication.trim()
                )
                .filter(Boolean)
                .join("; "),
            items: selectedTests.map(
              (item) => ({
                test: item.test.id,
              })
            ),
          }),
        }
      );

      alert(
        `${selectedTests.length} laboratory test(s) ordered successfully.`
      );

      setSelectedTests([]);

      await loadLabOrders();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to create laboratory order."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function getOrderDescription(
    order: LabOrder
  ) {
    if (!order.items?.length) {
      return "Laboratory investigation";
    }

    return order.items
      .map(
        (item) =>
          item.test_detail?.name ||
          `Laboratory Test #${item.test}`
      )
      .join(", ");
  }

  function getOrderCost(order: LabOrder) {
    return order.items.reduce(
      (total, item) =>
        total +
        Number(item.test_detail?.price || 0),
      0
    );
  }

  function getOrderQuantity(order: LabOrder) {
    return order.items.reduce(
      (total, item) =>
        total + Number(item.quantity || 1),
      0
    );
  }

  function getLineTotal(order: LabOrder) {
    return order.items.reduce(
      (total, item) =>
        total +
        Number(item.test_detail?.price || 0) *
          Number(item.quantity || 1),
      0
    );
  }

  const grandTotal = labOrders.reduce(
    (total, order) =>
      total + getLineTotal(order),
    0
  );

  function formatDate(dateString: string) {
    if (!dateString) {
      return "-";
    }

    return new Date(
      dateString
    ).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function hasResult(order: LabOrder) {
    return Boolean(
      order.laboratory_result
    );
  }

  function isVerified(order: LabOrder) {
    return Boolean(
      order.laboratory_result
        ?.verified_by
    );
  }

  function getParameterResults(
    order: LabOrder
  ) {
    return (
      order.laboratory_result
        ?.parameter_results || []
    );
  }

  function formatFlag(
    flag?: string
  ) {
    if (!flag) {
      return "—";
    }

    return flag;
  }

  function getFlagClass(
    flag?: string
  ) {
    switch (flag) {
      case "LOW":
        return "bg-red-100 text-red-700";

      case "HIGH":
        return "bg-orange-100 text-orange-700";

      case "NORMAL":
        return "bg-green-100 text-green-700";

      default:
        return "bg-slate-100 text-slate-500";
    }
  }

  return (
    <div className="space-y-8">
      {/* ===================================================== */}
      {/* ORDER LABORATORY TEST */}
      {/* ===================================================== */}

      <div>
        <div className="mb-4">
          <h3 className="text-lg font-bold">
            Order Laboratory Test
          </h3>

          <p className="text-sm text-slate-500">
            Search and add laboratory
            investigations for this encounter.
          </p>
        </div>

        <label className="mb-2 block font-medium">
          Search Laboratory Test
        </label>

        <div className="relative">
          <Search
            className="absolute left-3 top-3 text-slate-400"
            size={18}
          />

          <input
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            className="w-full rounded-xl border py-3 pl-10 pr-4"
            placeholder="Search by test name, code or category..."
          />
        </div>

        {loading && (
          <p className="mt-2 text-sm text-slate-500">
            Loading laboratory catalog...
          </p>
        )}

        {search && !loading && (
          <div className="mt-2 max-h-60 overflow-y-auto rounded-xl border bg-white">
            {filteredTests.map((test) => {
              const alreadySelected =
                selectedTests.some(
                  (selected) =>
                    selected.test.id ===
                    test.id
                );

              return (
                <button
                  key={test.id}
                  type="button"
                  disabled={alreadySelected}
                  onClick={() =>
                    addTest(test)
                  }
                  className="flex w-full items-center justify-between border-b px-4 py-3 text-left hover:bg-slate-50 disabled:opacity-50"
                >
                  <div>
                    <div className="font-medium">
                      {test.name}
                    </div>

                    <div className="text-xs text-slate-500">
                      {test.code} •{" "}
                      {test.category} •{" "}
                      {test.specimen_type}
                    </div>
                  </div>

                  <Plus size={18} />
                </button>
              );
            })}

            {filteredTests.length === 0 && (
              <div className="p-4 text-sm text-slate-500">
                No matching laboratory
                tests.
              </div>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ===================================================== */}
      {/* SELECTED TESTS */}
      {/* ===================================================== */}

      <div className="space-y-4">
        {selectedTests.map(
          (item, index) => (
            <div
              key={item.test.id}
              className="rounded-2xl border p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TestTube2
                    size={20}
                    className="text-blue-600"
                  />

                  <div>
                    <h3 className="font-semibold">
                      {item.test.name}
                    </h3>

                    <p className="text-xs text-slate-500">
                      {item.test.code} •{" "}
                      {item.test.category} •
                      Specimen:{" "}
                      {item.test.specimen_type}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    removeTest(index)
                  }
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium">
                    Priority
                  </label>

                  <select
                    value={item.priority}
                    onChange={(e) =>
                      updateTest(
                        index,
                        "priority",
                        e.target.value
                      )
                    }
                    className="mt-1 w-full rounded-xl border p-3"
                  >
                    <option value="routine">
                      Routine
                    </option>

                    <option value="urgent">
                      Urgent
                    </option>

                    <option value="stat">
                      STAT
                    </option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium">
                    Specimen
                  </label>

                  <div className="mt-1 rounded-xl border bg-slate-50 p-3">
                    {item.test.specimen_type}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="text-sm font-medium">
                    Clinical Indication
                  </label>

                  <textarea
                    value={item.indication}
                    onChange={(e) =>
                      updateTest(
                        index,
                        "indication",
                        e.target.value
                      )
                    }
                    className="mt-1 w-full rounded-xl border p-3"
                    rows={3}
                    placeholder="Clinical reason for requesting this investigation..."
                  />
                </div>
              </div>
            </div>
          )
        )}
      </div>

      {selectedTests.length > 0 && (
        <button
          type="button"
          onClick={submitOrders}
          disabled={submitting}
          className="rounded-xl bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting
            ? "Creating Laboratory Order..."
            : `Create Laboratory Order (${selectedTests.length} test${
                selectedTests.length === 1
                  ? ""
                  : "s"
              })`}
        </button>
      )}

      {/* ===================================================== */}
      {/* ADDED LAB REQUESTS */}
      {/* ===================================================== */}

      <div className="border-t pt-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">
              Added Lab Requests
            </h3>

            <p className="text-sm text-slate-500">
              Laboratory investigations ordered
              for this encounter.
            </p>
          </div>

          <FileText
            size={22}
            className="text-blue-600"
          />
        </div>

        {loadingOrders ? (
          <div className="rounded-xl border bg-slate-50 p-6 text-center text-sm text-slate-500">
            Loading laboratory requests...
          </div>
        ) : labOrders.length === 0 ? (
          <div className="rounded-xl border bg-slate-50 p-6 text-center text-sm text-slate-500">
            No laboratory requests have been
            added to this encounter.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="bg-slate-50">
                <tr className="border-b text-left">
                  <th className="px-4 py-3 font-semibold">
                    Date
                  </th>

                  <th className="px-4 py-3 font-semibold">
                    Description
                  </th>

                  <th className="px-4 py-3 font-semibold text-right">
                    Cost
                  </th>

                  <th className="px-4 py-3 font-semibold text-center">
                    Quantity
                  </th>

                  <th className="px-4 py-3 font-semibold text-right">
                    Line Total
                  </th>

                  <th className="px-4 py-3 font-semibold text-center">
                    Status
                  </th>

                  <th className="px-4 py-3 font-semibold text-center">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {labOrders.map((order) => {
                  const cost =
                    getOrderCost(order);

                  const quantity =
                    getOrderQuantity(order);

                  const lineTotal =
                    getLineTotal(order);

                  return (
                    <tr
                      key={order.id}
                      className="border-b last:border-b-0"
                    >
                      <td className="px-4 py-4">
                        {formatDate(
                          order.created_at
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <div className="font-medium">
                          {getOrderDescription(
                            order
                          )}
                        </div>

                        {order.clinical_indication && (
                          <div className="mt-1 text-xs text-slate-500">
                            Indication:{" "}
                            {
                              order.clinical_indication
                            }
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-4 text-right">
                        {cost.toFixed(2)}
                      </td>

                      <td className="px-4 py-4 text-center">
                        {quantity}
                      </td>

                      <td className="px-4 py-4 text-right font-medium">
                        {lineTotal.toFixed(2)}
                      </td>

                      <td className="px-4 py-4 text-center">
                        <StatusBadge
                          order={order}
                        />
                      </td>

                      <td className="px-4 py-4 text-center">
                        {hasResult(order) ? (
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedResult(
                                order
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
                          >
                            <Eye
                              size={15}
                            />

                            View Result
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Awaiting Result
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              <tfoot>
                <tr className="bg-slate-50">
                  <td
                    colSpan={4}
                    className="px-4 py-4 text-right font-bold"
                  >
                    Grand Total
                  </td>

                  <td className="px-4 py-4 text-right font-bold">
                    {grandTotal.toFixed(2)}
                  </td>

                  <td colSpan={2}></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* ===================================================== */}
      {/* RESULT VIEWER */}
      {/* ===================================================== */}

      {selectedResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-6xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            {/* RESULT HEADER */}

            <div className="flex items-center justify-between border-b p-6">
              <div>
                <h2 className="text-xl font-bold">
                  Laboratory Result
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {getOrderDescription(
                    selectedResult
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedResult(null)
                }
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={22} />
              </button>
            </div>

            {/* RESULT META */}

            <div className="grid gap-4 border-b bg-slate-50 p-6 md:grid-cols-4">
              <div>
                <div className="text-xs text-slate-500">
                  Order Date
                </div>

                <div className="mt-1 font-medium">
                  {formatDate(
                    selectedResult.created_at
                  )}
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500">
                  Priority
                </div>

                <div className="mt-1 font-medium capitalize">
                  {
                    selectedResult.priority
                  }
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500">
                  Status
                </div>

                <div className="mt-1">
                  <ResultStatus
                    order={selectedResult}
                  />
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500">
                  Verification
                </div>

                <div className="mt-1 font-medium">
                  {isVerified(
                    selectedResult
                  )
                    ? `Verified by ${
                        selectedResult
                          .laboratory_result
                          ?.verified_by_name ||
                        "Laboratory"
                      }`
                    : "Awaiting Laboratory Verification"}
                </div>
              </div>
            </div>

            {/* RESULT TABLE */}

            <div className="p-6">
              {getParameterResults(
                selectedResult
              ).length > 0 ? (
                <div className="overflow-x-auto rounded-2xl border">
                  <table className="w-full min-w-[850px] text-sm">
                    <thead className="bg-slate-50">
                      <tr className="border-b text-left">
                        <th className="px-4 py-3 font-semibold">
                          Test
                        </th>

                        <th className="px-4 py-3 font-semibold">
                          Input Value
                        </th>

                        <th className="px-4 py-3 font-semibold">
                          Unit
                        </th>

                        <th className="px-4 py-3 font-semibold">
                          Normal Range
                        </th>

                        <th className="px-4 py-3 font-semibold">
                          Flag
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {getParameterResults(
                        selectedResult
                      ).map(
                        (parameter) => (
                          <tr
                            key={
                              parameter.parameter_id
                            }
                            className="border-b last:border-b-0"
                          >
                            <td className="px-4 py-3 font-medium">
                              {
                                parameter.parameter_name
                              }
                            </td>

                            <td className="px-4 py-3 font-semibold">
                              {parameter.input_value ===
                                null ||
                              parameter.input_value ===
                                undefined ||
                              parameter.input_value ===
                                ""
                                ? "-"
                                : String(
                                    parameter.input_value
                                  )}
                            </td>

                            <td className="px-4 py-3 text-slate-500">
                              {parameter.unit ||
                                "-"}
                            </td>

                            <td className="px-4 py-3 text-slate-600">
                              {parameter.normal_range ||
                                "Not configured"}
                            </td>

                            <td className="px-4 py-3">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${getFlagClass(
                                  parameter.flag
                                )}`}
                              >
                                {formatFlag(
                                  parameter.flag
                                )}
                              </span>
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <GenericResult
                  result={
                    selectedResult.laboratory_result
                  }
                />
              )}

              {typeof selectedResult
                .laboratory_result
                ?.result_data?.comments ===
                "string" &&
                selectedResult
                  .laboratory_result
                  .result_data.comments && (
                  <div className="mt-6 rounded-2xl border bg-slate-50 p-5">
                    <h3 className="font-semibold">
                      Laboratory Comments
                    </h3>

                    <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                      {
                        selectedResult
                          .laboratory_result
                          .result_data
                          .comments
                      }
                    </p>
                  </div>
                )}
            </div>

            {/* RESULT FOOTER */}

            <div className="flex justify-end border-t bg-slate-50 p-6">
              <button
                type="button"
                onClick={() =>
                  setSelectedResult(null)
                }
                className="rounded-xl border bg-white px-5 py-2.5 text-sm font-medium hover:bg-slate-100"
              >
                Close Result
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ===================================================== */
/* STATUS BADGE */
/* ===================================================== */

function StatusBadge({
  order,
}: {
  order: LabOrder;
}) {
  if (order.laboratory_result) {
    if (
      order.laboratory_result.verified_by
    ) {
      return (
        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
          Verified
        </span>
      );
    }

    return (
      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700">
        Result Entered
      </span>
    );
  }

  const status =
    order.status?.toLowerCase();

  if (status === "processing") {
    return (
      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
        Processing
      </span>
    );
  }

  if (status === "collected") {
    return (
      <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-700">
        Sample Collected
      </span>
    );
  }

  if (status === "completed") {
    return (
      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
        Completed
      </span>
    );
  }

  return (
    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 capitalize">
      {status || "Pending"}
    </span>
  );
}

/* ===================================================== */
/* RESULT STATUS */
/* ===================================================== */

function ResultStatus({
  order,
}: {
  order: LabOrder;
}) {
  if (
    order.laboratory_result?.verified_by
  ) {
    return (
      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
        Verified
      </span>
    );
  }

  return (
    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
      Awaiting Verification
    </span>
  );
}

/* ===================================================== */
/* GENERIC RESULT */
/* ===================================================== */

function GenericResult({
  result,
}: {
  result?: LabResult | null;
}) {
  const data = result?.result_data || {};

  const entries = Object.entries(data).filter(
    ([key]) =>
      key !== "test_type" &&
      key !== "comments"
  );

  return (
    <div className="overflow-x-auto rounded-2xl border">
      <table className="w-full text-sm">
        <thead className="bg-slate-50">
          <tr className="border-b text-left">
            <th className="px-4 py-3 font-semibold">
              Test
            </th>

            <th className="px-4 py-3 font-semibold">
              Input Value
            </th>

            <th className="px-4 py-3 font-semibold">
              Normal Range
            </th>

            <th className="px-4 py-3 font-semibold">
              Flag
            </th>
          </tr>
        </thead>

        <tbody>
          {entries.map(
            ([key, value]) => (
              <tr
                key={key}
                className="border-b last:border-b-0"
              >
                <td className="px-4 py-3 font-medium capitalize">
                  {key.replace(
                    /_/g,
                    " "
                  )}
                </td>

                <td className="px-4 py-3">
                  {String(value)}
                </td>

                <td className="px-4 py-3 text-slate-500">
                  Not configured
                </td>

                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                    flag
                  </span>
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
}