"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  approvePurchaseOrder as approvePurchaseOrderApi,
  createInventoryItem,
  createPurchaseOrder as createPurchaseOrderApi,
  createStockIssue,
  createStockReceipt,
  deleteInventoryItem as deleteInventoryItemApi,
  getInventory,
  getPurchaseOrders,
  getStock,
  getStockIssues,
  getStockLedger,
  getStockReceipts,
  updateInventoryItem,
} from "../lib/api";

type InventoryItem = {
  id: number;
  name: string;
  category: string;
  unit: string;
  reorder_level: number;
  facility?: number;
  created_at?: string;
};

type StockItem = {
  item: string;
  category: string;
  stock: number;
  reorder_level: number;
  low_stock: boolean;
};

type PurchaseOrderItem = {
  id?: number;
  item: number;
  quantity: number;
  unit_price: string | number;
};

type PurchaseOrder = {
  id: number;
  order_no: string;
  supplier: string;
  status: string;
  order_date: string;
  facility?: number;
  ordered_by?: number | null;
  ordered_by_name?: string | null;
  items: PurchaseOrderItem[];
};

type StockReceiptItem = {
  id?: number;
  item: number;
  quantity_received: number;
  facility?: number;
  receipt?: number;
};

type StockReceipt = {
  id: number;
  status: string;
  receipt_date: string;
  facility?: number;
  received_by?: number | null;
  received_by_name?: string | null;
  items: StockReceiptItem[];
};

type StockIssueItem = {
  id?: number;
  item: number;
  quantity_issued: number;
  facility?: number;
  issue?: number;
};

type StockIssue = {
  id: number;
  issued_to: string;
  status: string;
  issue_date: string;
  facility?: number;
  issued_by?: number | null;
  issued_by_name?: string | null;
  items: StockIssueItem[];
};

type StockLedgerEntry = {
  id: number;
  item: number;
  item_name?: string;
  transaction_type: string;
  quantity: number;
  reference: string;
  cost_price: string | number;
  performed_by?: number | null;
  performed_by_name?: string | null;
  created_at: string;
  facility?: number;
};

type Notice = {
  type: "success" | "error";
  message: string;
};

type Tab =
  | "dashboard"
  | "inventory"
  | "purchasing"
  | "receiving"
  | "issuing"
  | "history";

const CATEGORIES = [
  { value: "drug", label: "Drug" },
  { value: "reagent", label: "Lab Reagent" },
  { value: "consumable", label: "Consumable" },
  { value: "equipment", label: "Equipment" },
];

const PO_STATUSES = [
  "draft",
  "submitted",
  "approved",
  "received",
  "cancelled",
];

const RECEIPT_STATUSES = [
  "received",
  "verified",
  "rejected",
];

const ISSUE_STATUSES = [
  "issued",
  "cancelled",
];

export default function SupplyChainPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [stock, setStock] = useState<StockItem[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [receipts, setReceipts] = useState<StockReceipt[]>([]);
  const [issues, setIssues] = useState<StockIssue[]>([]);
  const [ledger, setLedger] = useState<StockLedgerEntry[]>([]);

  const [activeTab, setActiveTab] = useState<Tab>("dashboard");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const [showInventoryForm, setShowInventoryForm] = useState(false);
  const [editingItem, setEditingItem] =
    useState<InventoryItem | null>(null);

  const [showPOForm, setShowPOForm] = useState(false);

  const [inventorySearch, setInventorySearch] = useState("");
  const [poSearch, setPoSearch] = useState("");
  const [historySearch, setHistorySearch] = useState("");

  const [historyType, setHistoryType] = useState<
    "all" | "receipt" | "issue" | "adjustment"
  >("all");

  const [inventoryForm, setInventoryForm] = useState({
    name: "",
    category: "consumable",
    unit: "",
    reorder_level: "0",
  });

  const [poForm, setPoForm] = useState({
    order_no: "",
    supplier: "",
    status: "draft",
  });

  const [poItems, setPoItems] = useState<
    {
      item: string;
      quantity: string;
      unit_price: string;
    }[]
  >([
    {
      item: "",
      quantity: "1",
      unit_price: "0",
    },
  ]);

  const [receiptForm, setReceiptForm] = useState({
    item: "",
    quantity_received: "1",
    status: "received",
  });

  const [issueForm, setIssueForm] = useState({
    issued_to: "",
    item: "",
    quantity_issued: "1",
    status: "issued",
  });

  async function loadSupplyChain() {
    setLoading(true);

    try {
      const [
        itemsResponse,
        stockResponse,
        poResponse,
        receiptsResponse,
        issuesResponse,
        ledgerResponse,
      ] = await Promise.all([
        getInventory(),
        getStock(),
        getPurchaseOrders(),
        getStockReceipts(),
        getStockIssues(),
        getStockLedger(),
      ]);

      const normalizeList = (data: unknown): any[] =>
        Array.isArray(data)
          ? data
          : Array.isArray((data as any)?.results)
            ? (data as any).results
            : [];

      setItems(normalizeList(itemsResponse));
      setStock(normalizeList(stockResponse));
      setPurchaseOrders(normalizeList(poResponse));
      setReceipts(normalizeList(receiptsResponse));
      setIssues(normalizeList(issuesResponse));
      setLedger(normalizeList(ledgerResponse));
    } catch (error) {
      console.error(error);

      setNotice({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to load Supply Chain data.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSupplyChain();
  }, []);

  function showSuccess(message: string) {
    setNotice({
      type: "success",
      message,
    });

    window.setTimeout(() => {
      setNotice(null);
    }, 4000);
  }

  function showError(error: unknown) {
    setNotice({
      type: "error",
      message:
        error instanceof Error
          ? error.message
          : "Operation failed.",
    });
  }

  function openCreateInventory() {
    setEditingItem(null);

    setInventoryForm({
      name: "",
      category: "consumable",
      unit: "",
      reorder_level: "0",
    });

    setShowInventoryForm(true);
  }

  function openEditInventory(item: InventoryItem) {
    setEditingItem(item);

    setInventoryForm({
      name: item.name,
      category: item.category,
      unit: item.unit,
      reorder_level: String(item.reorder_level),
    });

    setShowInventoryForm(true);
  }

  async function saveInventory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!inventoryForm.name.trim()) {
      showError(new Error("Item name is required."));
      return;
    }

    if (!inventoryForm.unit.trim()) {
      showError(new Error("Unit is required."));
      return;
    }

    if (Number(inventoryForm.reorder_level) < 0) {
      showError(new Error("Reorder level cannot be negative."));
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: inventoryForm.name.trim(),
        category: inventoryForm.category,
        unit: inventoryForm.unit.trim(),
        reorder_level:
          Number(inventoryForm.reorder_level) || 0,
      };

      if (editingItem) {
        await updateInventoryItem(
          editingItem.id,
          payload
        );

        showSuccess(
          "Inventory item updated successfully."
        );
      } else {
        await createInventoryItem(payload);

        showSuccess(
          "Inventory item created successfully."
        );
      }

      setShowInventoryForm(false);
      setEditingItem(null);

      await loadSupplyChain();
    } catch (error) {
      showError(error);
    } finally {
      setSaving(false);
    }
  }

  async function deleteInventoryItem(item: InventoryItem) {
    const confirmed = window.confirm(
      `Delete "${item.name}"?\n\nOnly inventory master data will be deleted. Items referenced by stock transactions may be protected by the backend.`
    );

    if (!confirmed) {
      return;
    }

    setSaving(true);

    try {
      await deleteInventoryItemApi(item.id);

      showSuccess(
        "Inventory item deleted successfully."
      );

      await loadSupplyChain();
    } catch (error) {
      showError(error);
    } finally {
      setSaving(false);
    }
  }

  function addPOItem() {
    setPoItems((current) => [
      ...current,
      {
        item: "",
        quantity: "1",
        unit_price: "0",
      },
    ]);
  }

  function removePOItem(index: number) {
    setPoItems((current) =>
      current.filter(
        (_, itemIndex) => itemIndex !== index
      )
    );
  }

  function updatePOItem(
    index: number,
    field: "item" | "quantity" | "unit_price",
    value: string
  ) {
    setPoItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
  }

  async function createPurchaseOrder(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!poForm.order_no.trim()) {
      showError(
        new Error(
          "Purchase order number is required."
        )
      );
      return;
    }

    if (!poForm.supplier.trim()) {
      showError(
        new Error("Supplier is required.")
      );
      return;
    }

    const validItems = poItems.filter(
      (item) =>
        item.item &&
        Number(item.quantity) > 0 &&
        Number(item.unit_price) >= 0
    );

    if (validItems.length === 0) {
      showError(
        new Error(
          "Add at least one valid purchase order item."
        )
      );
      return;
    }

    setSaving(true);

    try {
      await createPurchaseOrderApi({
        order_no: poForm.order_no.trim(),
        supplier: poForm.supplier.trim(),
        status: poForm.status,
        items: validItems.map((item) => ({
          item: Number(item.item),
          quantity: Number(item.quantity),
          unit_price: Number(item.unit_price),
        })),
      });

      showSuccess(
        "Purchase order created successfully."
      );

      setShowPOForm(false);

      setPoForm({
        order_no: "",
        supplier: "",
        status: "draft",
      });

      setPoItems([
        {
          item: "",
          quantity: "1",
          unit_price: "0",
        },
      ]);

      await loadSupplyChain();
    } catch (error) {
      showError(error);
    } finally {
      setSaving(false);
    }
  }

  async function approvePurchaseOrder(order: PurchaseOrder) {
    if (
      order.status !== "draft" &&
      order.status !== "submitted"
    ) {
      showError(
        new Error(
          "Only draft or submitted purchase orders can be approved."
        )
      );
      return;
    }

    setSaving(true);

    try {
      await approvePurchaseOrderApi(order.id);

      showSuccess(
        `Purchase order ${order.order_no} approved.`
      );

      await loadSupplyChain();
    } catch (error) {
      showError(error);
    } finally {
      setSaving(false);
    }
  }

  async function receiveStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!receiptForm.item) {
      showError(
        new Error("Select an inventory item.")
      );
      return;
    }

    const quantity = Number(
      receiptForm.quantity_received
    );

    if (quantity <= 0) {
      showError(
        new Error(
          "Received quantity must be greater than zero."
        )
      );
      return;
    }

    setSaving(true);

    try {
      await createStockReceipt({
        status: receiptForm.status,
        items: [
          {
            item: Number(receiptForm.item),
            quantity_received: quantity,
          },
        ],
      });

      showSuccess(
        "Stock received and added to the stock ledger."
      );

      setReceiptForm({
        item: "",
        quantity_received: "1",
        status: "received",
      });

      await loadSupplyChain();
    } catch (error) {
      showError(error);
    } finally {
      setSaving(false);
    }
  }

  async function issueStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!issueForm.issued_to.trim()) {
      showError(
        new Error(
          "Issued-to department/person is required."
        )
      );
      return;
    }

    if (!issueForm.item) {
      showError(
        new Error("Select an inventory item.")
      );
      return;
    }

    const quantity = Number(
      issueForm.quantity_issued
    );

    if (quantity <= 0) {
      showError(
        new Error(
          "Issued quantity must be greater than zero."
        )
      );
      return;
    }

    const selectedItem = getItemById(
      Number(issueForm.item)
    );

    const selectedStock = selectedItem
      ? getStockForItem(selectedItem.name)
      : undefined;

    if (
      selectedStock &&
      quantity > selectedStock.stock
    ) {
      showError(
        new Error(
          `Insufficient stock. Available: ${selectedStock.stock}.`
        )
      );
      return;
    }

    setSaving(true);

    try {
      await createStockIssue({
        issued_to: issueForm.issued_to.trim(),
        status: issueForm.status,
        items: [
          {
            item: Number(issueForm.item),
            quantity_issued: quantity,
          },
        ],
      });

      showSuccess(
        "Stock issued successfully and recorded in the stock ledger."
      );

      setIssueForm({
        issued_to: "",
        item: "",
        quantity_issued: "1",
        status: "issued",
      });

      await loadSupplyChain();
    } catch (error) {
      showError(error);
    } finally {
      setSaving(false);
    }
  }

  function getItemName(itemId: number) {
    return (
      items.find(
        (item) => item.id === itemId
      )?.name || ""
    );
  }

  function getItemUnit(itemId: number) {
    return (
      items.find(
        (item) => item.id === itemId
      )?.unit || ""
    );
  }

  function getItemById(itemId: number) {
    return items.find(
      (item) => item.id === itemId
    );
  }

  function getStockForItem(itemName: string) {
    return stock.find(
      (entry) => entry.item === itemName
    );
  }

  function getReceiptQuantity(
    receipt: StockReceipt
  ) {
    return (
      receipt.items?.reduce(
        (sum, item) =>
          sum +
          Number(
            item.quantity_received || 0
          ),
        0
      ) || 0
    );
  }

  function getIssueQuantity(
    issue: StockIssue
  ) {
    return (
      issue.items?.reduce(
        (sum, item) =>
          sum +
          Number(
            item.quantity_issued || 0
          ),
        0
      ) || 0
    );
  }

  function getPurchaseOrderTotal(
    order: PurchaseOrder
  ) {
    return (
      order.items?.reduce(
        (sum, item) =>
          sum +
          Number(item.quantity) *
            Number(item.unit_price),
        0
      ) || 0
    );
  }

  const filteredItems = useMemo(() => {
    const query =
      inventorySearch.trim().toLowerCase();

    if (!query) {
      return items;
    }

    return items.filter(
      (item) =>
        item.name
          .toLowerCase()
          .includes(query) ||
        item.category
          .toLowerCase()
          .includes(query) ||
        item.unit
          .toLowerCase()
          .includes(query)
    );
  }, [items, inventorySearch]);

  const filteredOrders = useMemo(() => {
    const query =
      poSearch.trim().toLowerCase();

    if (!query) {
      return purchaseOrders;
    }

    return purchaseOrders.filter(
      (order) =>
        order.order_no
          .toLowerCase()
          .includes(query) ||
        order.supplier
          .toLowerCase()
          .includes(query) ||
        order.status
          .toLowerCase()
          .includes(query)
    );
  }, [purchaseOrders, poSearch]);

  const filteredLedger = useMemo(() => {
    const query =
      historySearch.trim().toLowerCase();

    return ledger.filter((entry) => {
      const matchesType =
        historyType === "all" ||
        entry.transaction_type ===
          historyType;

      if (!matchesType) {
        return false;
      }

      if (!query) {
        return true;
      }

      return (
        (entry.item_name || "")
          .toLowerCase()
          .includes(query) ||
        entry.transaction_type
          .toLowerCase()
          .includes(query) ||
        entry.reference
          .toLowerCase()
          .includes(query) ||
        (entry.performed_by_name || "")
          .toLowerCase()
          .includes(query)
      );
    });
  }, [
    ledger,
    historySearch,
    historyType,
  ]);

  const lowStockCount = stock.filter(
    (item) => item.low_stock
  ).length;

  const approvedOrders =
    purchaseOrders.filter(
      (order) => order.status === "approved"
    ).length;

  const draftOrders =
    purchaseOrders.filter(
      (order) => order.status === "draft"
    ).length;

  const totalReceivedUnits =
    receipts.reduce(
      (sum, receipt) =>
        sum +
        getReceiptQuantity(receipt),
      0
    );

  const totalIssuedUnits =
    issues.reduce(
      (sum, issue) =>
        sum +
        getIssueQuantity(issue),
      0
    );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-600">
              ADMINISTRATION / SUPPLY CHAIN
            </p>

            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              Supply Chain Management
            </h1>

            <p className="mt-1 text-gray-500">
              Inventory, purchasing, receiving and
              stock control
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => void loadSupplyChain()}
              disabled={loading || saving}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              ↻ Refresh
            </button>

            <button
              onClick={openCreateInventory}
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              + Add Inventory
            </button>

            <button
              onClick={() => {
                setActiveTab("purchasing");
                setShowPOForm(true);
              }}
              className="rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
            >
              + Purchase Order
            </button>
          </div>
        </div>

        {notice && (
          <div
            className={`mb-5 rounded-lg border px-4 py-3 text-sm ${
              notice.type === "success"
                ? "border-green-200 bg-green-50 text-green-800"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {notice.message}
          </div>
        )}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-7">
          <SummaryCard
            title="Inventory"
            value={items.length}
            subtitle="Configured items"
          />

          <SummaryCard
            title="Stock Records"
            value={stock.length}
            subtitle="Items with stock"
          />

          <SummaryCard
            title="Low Stock"
            value={lowStockCount}
            subtitle="Needs attention"
            alert={lowStockCount > 0}
          />

          <SummaryCard
            title="Purchase Orders"
            value={purchaseOrders.length}
            subtitle="All orders"
          />

          <SummaryCard
            title="Approved"
            value={approvedOrders}
            subtitle={`${draftOrders} draft`}
          />

          <SummaryCard
            title="Received"
            value={totalReceivedUnits}
            subtitle="Units recorded"
          />

          <SummaryCard
            title="Issued"
            value={totalIssuedUnits}
            subtitle="Units issued"
          />
        </div>

        <div className="mb-6 overflow-x-auto rounded-xl bg-white shadow-sm">
          <div className="flex min-w-max border-b">
            <TabButton
              active={activeTab === "dashboard"}
              onClick={() =>
                setActiveTab("dashboard")
              }
            >
              Dashboard
            </TabButton>

            <TabButton
              active={activeTab === "inventory"}
              onClick={() =>
                setActiveTab("inventory")
              }
            >
              Inventory
            </TabButton>

            <TabButton
              active={activeTab === "purchasing"}
              onClick={() =>
                setActiveTab("purchasing")
              }
            >
              Purchasing
            </TabButton>

            <TabButton
              active={activeTab === "receiving"}
              onClick={() =>
                setActiveTab("receiving")
              }
            >
              Receive Stock
            </TabButton>

            <TabButton
              active={activeTab === "issuing"}
              onClick={() =>
                setActiveTab("issuing")
              }
            >
              Issue Stock
            </TabButton>

            <TabButton
              active={activeTab === "history"}
              onClick={() =>
                setActiveTab("history")
              }
            >
              Stock History
            </TabButton>
          </div>
        </div>

        {loading ? (
          <div className="rounded-xl bg-white p-10 text-center text-gray-500 shadow-sm">
            Loading Supply Chain data...
          </div>
        ) : (
          <>
            {activeTab === "dashboard" && (
              <Dashboard
                stock={stock}
                purchaseOrders={purchaseOrders}
                lowStockCount={lowStockCount}
                receipts={receipts}
                issues={issues}
                ledger={ledger}
                getItemName={getItemName}
                onInventory={() =>
                  setActiveTab("inventory")
                }
                onPurchasing={() =>
                  setActiveTab("purchasing")
                }
                onReceiving={() =>
                  setActiveTab("receiving")
                }
                onIssuing={() =>
                  setActiveTab("issuing")
                }
                onHistory={() =>
                  setActiveTab("history")
                }
              />
            )}

            {activeTab === "inventory" && (
              <section className="rounded-xl bg-white shadow-sm">
                <div className="flex flex-col gap-4 border-b p-5 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Inventory Master
                    </h2>

                    <p className="text-sm text-gray-500">
                      Configure medicines,
                      reagents, consumables
                      and equipment.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      value={inventorySearch}
                      onChange={(event) =>
                        setInventorySearch(
                          event.target.value
                        )
                      }
                      placeholder="Search inventory..."
                      className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    />

                    <button
                      onClick={
                        openCreateInventory
                      }
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      + Add Item
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1000px]">
                    <thead className="bg-gray-50">
                      <tr className="border-b text-left text-sm text-gray-600">
                        <th className="px-5 py-3">
                          Item
                        </th>
                        <th className="px-5 py-3">
                          Category
                        </th>
                        <th className="px-5 py-3">
                          Unit
                        </th>
                        <th className="px-5 py-3">
                          Stock
                        </th>
                        <th className="px-5 py-3">
                          Reorder
                        </th>
                        <th className="px-5 py-3">
                          Status
                        </th>
                        <th className="px-5 py-3">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredItems.map((item) => {
                        const stockRecord =
                          getStockForItem(item.name);

                        const currentStock =
                          stockRecord?.stock ?? 0;

                        const isLow =
                          currentStock <
                          item.reorder_level;

                        return (
                          <tr
                            key={item.id}
                            className="border-b last:border-0 hover:bg-gray-50"
                          >
                            <td className="px-5 py-4 font-medium text-gray-900">
                              {item.name}
                            </td>

                            <td className="px-5 py-4 capitalize text-gray-600">
                              {item.category}
                            </td>

                            <td className="px-5 py-4 text-gray-600">
                              {item.unit}
                            </td>

                            <td className="px-5 py-4 font-semibold">
                              {currentStock}
                            </td>

                            <td className="px-5 py-4">
                              {item.reorder_level}
                            </td>

                            <td className="px-5 py-4">
                              {isLow ? (
                                <StatusBadge status="low">
                                  Low Stock
                                </StatusBadge>
                              ) : (
                                <StatusBadge status="good">
                                  Adequate
                                </StatusBadge>
                              )}
                            </td>

                            <td className="px-5 py-4">
                              <div className="flex gap-2">
                                <button
                                  onClick={() =>
                                    openEditInventory(
                                      item
                                    )
                                  }
                                  className="rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-100"
                                >
                                  Edit
                                </button>

                                <button
                                  onClick={() =>
                                    void deleteInventoryItem(
                                      item
                                    )
                                  }
                                  disabled={saving}
                                  className="rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                      {filteredItems.length === 0 && (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-5 py-12 text-center text-gray-500"
                          >
                            {inventorySearch
                              ? "No inventory items match your search."
                              : "No inventory items have been configured yet."}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activeTab === "purchasing" && (
              <section className="rounded-xl bg-white shadow-sm">
                <div className="flex flex-col gap-4 border-b p-5 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Purchase Orders
                    </h2>

                    <p className="text-sm text-gray-500">
                      Manage suppliers,
                      quantities and purchase
                      prices.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      value={poSearch}
                      onChange={(event) =>
                        setPoSearch(
                          event.target.value
                        )
                      }
                      placeholder="Search orders..."
                      className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    />

                    <button
                      onClick={() =>
                        setShowPOForm(true)
                      }
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      + Create PO
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1200px]">
                    <thead className="bg-gray-50">
                      <tr className="border-b text-left text-sm text-gray-600">
                        <th className="px-5 py-3">
                          Order No.
                        </th>
                        <th className="px-5 py-3">
                          Supplier
                        </th>
                        <th className="px-5 py-3">
                          Items
                        </th>
                        <th className="px-5 py-3">
                          Total
                        </th>
                        <th className="px-5 py-3">
                          Ordered By
                        </th>
                        <th className="px-5 py-3">
                          Status
                        </th>
                        <th className="px-5 py-3">
                          Date / Time
                        </th>
                        <th className="px-5 py-3">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredOrders.map((order) => {
                        const total =
                          getPurchaseOrderTotal(
                            order
                          );

                        return (
                          <tr
                            key={order.id}
                            className="border-b last:border-0 hover:bg-gray-50"
                          >
                            <td className="px-5 py-4 font-semibold">
                              {order.order_no}
                            </td>

                            <td className="px-5 py-4">
                              {order.supplier}
                            </td>

                            <td className="px-5 py-4">
                              <div>
                                <span>
                                  {order.items?.length ||
                                    0}{" "}
                                  line
                                  {order.items?.length ===
                                  1
                                    ? ""
                                    : "s"}
                                </span>

                                {order.items?.length >
                                  0 && (
                                  <div className="mt-1 space-y-1">
                                    {order.items.map(
                                      (
                                        poItem,
                                        index
                                      ) => (
                                        <div
                                          key={
                                            poItem.id ??
                                            index
                                          }
                                          className="text-xs text-gray-500"
                                        >
                                          {getItemName(
                                            poItem.item
                                          ) ||
                                            `Item #${poItem.item}`}
                                          {" — "}
                                          {
                                            poItem.quantity
                                          }{" "}
                                          × KES{" "}
                                          {Number(
                                            poItem.unit_price
                                          ).toLocaleString(
                                            undefined,
                                            {
                                              minimumFractionDigits: 2,
                                            }
                                          )}
                                        </div>
                                      )
                                    )}
                                  </div>
                                )}
                              </div>
                            </td>

                            <td className="px-5 py-4 font-semibold">
                              KES{" "}
                              {total.toLocaleString(
                                undefined,
                                {
                                  minimumFractionDigits: 2,
                                }
                              )}
                            </td>

                            <td className="px-5 py-4">
                              {order.ordered_by_name ||
                                (order.ordered_by
                                  ? `User #${order.ordered_by}`
                                  : "-")}
                            </td>

                            <td className="px-5 py-4">
                              <StatusBadge
                                status={order.status}
                              >
                                {formatStatus(
                                  order.status
                                )}
                              </StatusBadge>
                            </td>

                            <td className="px-5 py-4 text-sm text-gray-500">
                              {formatDateTime(
                                order.order_date
                              )}
                            </td>

                            <td className="px-5 py-4">
                              {(order.status ===
                                "draft" ||
                                order.status ===
                                  "submitted") && (
                                <button
                                  disabled={saving}
                                  onClick={() =>
                                    void approvePurchaseOrder(
                                      order
                                    )
                                  }
                                  className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                >
                                  Approve
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}

                      {filteredOrders.length === 0 && (
                        <tr>
                          <td
                            colSpan={8}
                            className="px-5 py-12 text-center text-gray-500"
                          >
                            {poSearch
                              ? "No purchase orders match your search."
                              : "No purchase orders have been created yet."}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activeTab === "receiving" && (
              <section className="space-y-6">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  <div className="rounded-xl bg-white p-6 shadow-sm lg:col-span-2">
                    <h2 className="text-xl font-bold text-gray-900">
                      Receive Stock
                    </h2>

                    <p className="mt-1 mb-6 text-sm text-gray-500">
                      Record stock received into
                      the facility. A stock ledger
                      receipt is created
                      automatically.
                    </p>

                    <form
                      onSubmit={receiveStock}
                      className="space-y-5"
                    >
                      <FormField label="Inventory Item">
                        <select
                          value={receiptForm.item}
                          onChange={(event) =>
                            setReceiptForm(
                              (current) => ({
                                ...current,
                                item: event.target.value,
                              })
                            )
                          }
                          className="input"
                        >
                          <option value="">
                            Select item
                          </option>

                          {items.map((item) => (
                            <option
                              key={item.id}
                              value={item.id}
                            >
                              {item.name} (
                              {item.unit})
                            </option>
                          ))}
                        </select>
                      </FormField>

                      <FormField label="Quantity Received">
                        <input
                          type="number"
                          min="1"
                          value={
                            receiptForm.quantity_received
                          }
                          onChange={(event) =>
                            setReceiptForm(
                              (current) => ({
                                ...current,
                                quantity_received:
                                  event.target.value,
                              })
                            )
                          }
                          className="input"
                        />
                      </FormField>

                      <FormField label="Status">
                        <select
                          value={receiptForm.status}
                          onChange={(event) =>
                            setReceiptForm(
                              (current) => ({
                                ...current,
                                status:
                                  event.target.value,
                              })
                            )
                          }
                          className="input"
                        >
                          {RECEIPT_STATUSES.map(
                            (status) => (
                              <option
                                key={status}
                                value={status}
                              >
                                {formatStatus(status)}
                              </option>
                            )
                          )}
                        </select>
                      </FormField>

                      <button
                        type="submit"
                        disabled={
                          saving ||
                          items.length === 0
                        }
                        className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {saving
                          ? "Receiving..."
                          : "Receive Stock"}
                      </button>
                    </form>
                  </div>

                  <StockSidePanel
                    title="Current Stock"
                    stock={stock}
                  />
                </div>

                <ReceiptHistory
                  receipts={receipts}
                  getItemName={getItemName}
                />
              </section>
            )}

            {activeTab === "issuing" && (
              <section className="space-y-6">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  <div className="rounded-xl bg-white p-6 shadow-sm lg:col-span-2">
                    <h2 className="text-xl font-bold text-gray-900">
                      Issue Stock
                    </h2>

                    <p className="mt-1 mb-6 text-sm text-gray-500">
                      Issue stock to a department
                      or authorized recipient.
                      Available stock is validated
                      by the backend.
                    </p>

                    <form
                      onSubmit={issueStock}
                      className="space-y-5"
                    >
                      <FormField label="Issued To">
                        <input
                          value={
                            issueForm.issued_to
                          }
                          onChange={(event) =>
                            setIssueForm(
                              (current) => ({
                                ...current,
                                issued_to:
                                  event.target.value,
                              })
                            )
                          }
                          placeholder="e.g. Nursing Department"
                          className="input"
                        />
                      </FormField>

                      <FormField label="Inventory Item">
                        <select
                          value={issueForm.item}
                          onChange={(event) =>
                            setIssueForm(
                              (current) => ({
                                ...current,
                                item: event.target.value,
                              })
                            )
                          }
                          className="input"
                        >
                          <option value="">
                            Select item
                          </option>

                          {items.map((item) => {
                            const stockRecord =
                              getStockForItem(
                                item.name
                              );

                            return (
                              <option
                                key={item.id}
                                value={item.id}
                              >
                                {item.name} —
                                Available:{" "}
                                {stockRecord?.stock ??
                                  0}{" "}
                                {item.unit}
                              </option>
                            );
                          })}
                        </select>
                      </FormField>

                      {issueForm.item && (
                        <div className="rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
                          <strong>
                            Available stock:
                          </strong>{" "}
                          {getStockForItem(
                            getItemName(
                              Number(
                                issueForm.item
                              )
                            )
                          )?.stock ?? 0}{" "}
                          {getItemUnit(
                            Number(
                              issueForm.item
                            )
                          )}
                        </div>
                      )}

                      <FormField label="Quantity Issued">
                        <input
                          type="number"
                          min="1"
                          value={
                            issueForm.quantity_issued
                          }
                          onChange={(event) =>
                            setIssueForm(
                              (current) => ({
                                ...current,
                                quantity_issued:
                                  event.target.value,
                              })
                            )
                          }
                          className="input"
                        />
                      </FormField>

                      <FormField label="Status">
                        <select
                          value={issueForm.status}
                          onChange={(event) =>
                            setIssueForm(
                              (current) => ({
                                ...current,
                                status:
                                  event.target.value,
                              })
                            )
                          }
                          className="input"
                        >
                          {ISSUE_STATUSES.map(
                            (status) => (
                              <option
                                key={status}
                                value={status}
                              >
                                {formatStatus(status)}
                              </option>
                            )
                          )}
                        </select>
                      </FormField>

                      <button
                        type="submit"
                        disabled={
                          saving ||
                          items.length === 0
                        }
                        className="rounded-lg bg-gray-900 px-5 py-2.5 font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
                      >
                        {saving
                          ? "Issuing..."
                          : "Issue Stock"}
                      </button>
                    </form>
                  </div>

                  <StockSidePanel
                    title="Current Stock"
                    stock={stock}
                  />
                </div>

                <IssueHistory
                  issues={issues}
                  getItemName={getItemName}
                />
              </section>
            )}

            {activeTab === "history" && (
              <section className="space-y-6">
                <div className="rounded-xl bg-white shadow-sm">
                  <div className="flex flex-col gap-4 border-b p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">
                        Stock Movement History
                      </h2>

                      <p className="text-sm text-gray-500">
                        Complete stock ledger for
                        the authenticated facility.
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        value={historySearch}
                        onChange={(event) =>
                          setHistorySearch(
                            event.target.value
                          )
                        }
                        placeholder="Search item, reference or user..."
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                      />

                      <select
                        value={historyType}
                        onChange={(event) =>
                          setHistoryType(
                            event.target.value as
                              | "all"
                              | "receipt"
                              | "issue"
                              | "adjustment"
                          )
                        }
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                      >
                        <option value="all">
                          All Transactions
                        </option>
                        <option value="receipt">
                          Receipts
                        </option>
                        <option value="issue">
                          Issues
                        </option>
                        <option value="adjustment">
                          Adjustments
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1100px]">
                      <thead className="bg-gray-50">
                        <tr className="border-b text-left text-sm text-gray-600">
                          <th className="px-5 py-3">
                            Date / Time
                          </th>
                          <th className="px-5 py-3">
                            Item
                          </th>
                          <th className="px-5 py-3">
                            Transaction
                          </th>
                          <th className="px-5 py-3">
                            Quantity
                          </th>
                          <th className="px-5 py-3">
                            Reference
                          </th>
                          <th className="px-5 py-3">
                            Cost Price
                          </th>
                          <th className="px-5 py-3">
                            Performed By
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredLedger.map(
                          (entry) => (
                            <tr
                              key={entry.id}
                              className="border-b last:border-0 hover:bg-gray-50"
                            >
                              <td className="px-5 py-4 text-sm text-gray-500">
                                {formatDateTime(
                                  entry.created_at
                                )}
                              </td>

                              <td className="px-5 py-4 font-medium text-gray-900">
                                {entry.item_name ||
                                  getItemName(
                                    entry.item
                                  ) ||
                                  `Item #${entry.item}`}
                              </td>

                              <td className="px-5 py-4">
                                <StatusBadge
                                  status={
                                    entry.transaction_type
                                  }
                                >
                                  {formatStatus(
                                    entry.transaction_type
                                  )}
                                </StatusBadge>
                              </td>

                              <td
                                className={`px-5 py-4 font-bold ${
                                  entry.quantity < 0
                                    ? "text-red-600"
                                    : "text-green-600"
                                }`}
                              >
                                {entry.quantity > 0
                                  ? "+"
                                  : ""}
                                {entry.quantity}
                              </td>

                              <td className="px-5 py-4 font-mono text-sm text-gray-600">
                                {entry.reference}
                              </td>

                              <td className="px-5 py-4">
                                KES{" "}
                                {Number(
                                  entry.cost_price || 0
                                ).toLocaleString(
                                  undefined,
                                  {
                                    minimumFractionDigits: 2,
                                  }
                                )}
                              </td>

                              <td className="px-5 py-4">
                                {entry.performed_by_name ||
                                  (entry.performed_by
                                    ? `User #${entry.performed_by}`
                                    : "-")}
                              </td>
                            </tr>
                          )
                        )}

                        {filteredLedger.length === 0 && (
                          <tr>
                            <td
                              colSpan={7}
                              className="px-5 py-12 text-center text-gray-500"
                            >
                              {ledger.length === 0
                                ? "No stock ledger transactions have been recorded yet."
                                : "No ledger records match the selected filters."}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <ReceiptHistory
                    receipts={receipts}
                    getItemName={getItemName}
                  />

                  <IssueHistory
                    issues={issues}
                    getItemName={getItemName}
                  />
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {showInventoryForm && (
        <Modal
          title={
            editingItem
              ? "Edit Inventory Item"
              : "Add Inventory Item"
          }
          onClose={() => {
            if (!saving) {
              setShowInventoryForm(false);
            }
          }}
        >
          <form
            onSubmit={saveInventory}
            className="space-y-5"
          >
            <FormField label="Item Name">
              <input
                value={inventoryForm.name}
                onChange={(event) =>
                  setInventoryForm(
                    (current) => ({
                      ...current,
                      name: event.target.value,
                    })
                  )
                }
                placeholder="e.g. Paracetamol 500mg"
                className="input"
              />
            </FormField>

            <FormField label="Category">
              <select
                value={inventoryForm.category}
                onChange={(event) =>
                  setInventoryForm(
                    (current) => ({
                      ...current,
                      category:
                        event.target.value,
                    })
                  )
                }
                className="input"
              >
                {CATEGORIES.map(
                  (category) => (
                    <option
                      key={category.value}
                      value={category.value}
                    >
                      {category.label}
                    </option>
                  )
                )}
              </select>
            </FormField>

            <FormField label="Unit">
              <input
                value={inventoryForm.unit}
                onChange={(event) =>
                  setInventoryForm(
                    (current) => ({
                      ...current,
                      unit: event.target.value,
                    })
                  )
                }
                placeholder="e.g. tablets, boxes, vials"
                className="input"
              />
            </FormField>

            <FormField label="Reorder Level">
              <input
                type="number"
                min="0"
                value={
                  inventoryForm.reorder_level
                }
                onChange={(event) =>
                  setInventoryForm(
                    (current) => ({
                      ...current,
                      reorder_level:
                        event.target.value,
                    })
                  )
                }
                className="input"
              />
            </FormField>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  setShowInventoryForm(false)
                }
                disabled={saving}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingItem
                    ? "Save Changes"
                    : "Create Item"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showPOForm && (
        <Modal
          title="Create Purchase Order"
          wide
          onClose={() => {
            if (!saving) {
              setShowPOForm(false);
            }
          }}
        >
          <form
            onSubmit={createPurchaseOrder}
            className="space-y-5"
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField label="Order Number">
                <input
                  value={poForm.order_no}
                  onChange={(event) =>
                    setPoForm(
                      (current) => ({
                        ...current,
                        order_no:
                          event.target.value,
                      })
                    )
                  }
                  placeholder="e.g. PO-2026-001"
                  className="input"
                />
              </FormField>

              <FormField label="Supplier">
                <input
                  value={poForm.supplier}
                  onChange={(event) =>
                    setPoForm(
                      (current) => ({
                        ...current,
                        supplier:
                          event.target.value,
                      })
                    )
                  }
                  placeholder="Supplier name"
                  className="input"
                />
              </FormField>
            </div>

            <FormField label="Initial Status">
              <select
                value={poForm.status}
                onChange={(event) =>
                  setPoForm(
                    (current) => ({
                      ...current,
                      status:
                        event.target.value,
                    })
                  )
                }
                className="input"
              >
                {PO_STATUSES.map(
                  (status) => (
                    <option
                      key={status}
                      value={status}
                    >
                      {formatStatus(status)}
                    </option>
                  )
                )}
              </select>
            </FormField>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    Order Items
                  </h3>

                  <p className="text-xs text-gray-500">
                    Purchase price is
                    recorded per order
                    item.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addPOItem}
                  className="rounded-md bg-gray-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-gray-800"
                >
                  + Add Item
                </button>
              </div>

              <div className="space-y-3">
                {poItems.map(
                  (poItem, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-1 gap-3 rounded-lg border border-gray-200 p-3 md:grid-cols-[2fr_1fr_1fr_auto]"
                    >
                      <select
                        value={poItem.item}
                        onChange={(event) =>
                          updatePOItem(
                            index,
                            "item",
                            event.target.value
                          )
                        }
                        className="input"
                      >
                        <option value="">
                          Select inventory item
                        </option>

                        {items.map(
                          (item) => (
                            <option
                              key={item.id}
                              value={item.id}
                            >
                              {item.name}
                            </option>
                          )
                        )}
                      </select>

                      <input
                        type="number"
                        min="1"
                        value={
                          poItem.quantity
                        }
                        onChange={(event) =>
                          updatePOItem(
                            index,
                            "quantity",
                            event.target.value
                          )
                        }
                        placeholder="Quantity"
                        className="input"
                      />

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={
                          poItem.unit_price
                        }
                        onChange={(event) =>
                          updatePOItem(
                            index,
                            "unit_price",
                            event.target.value
                          )
                        }
                        placeholder="Unit price"
                        className="input"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          removePOItem(index)
                        }
                        disabled={
                          poItems.length === 1
                        }
                        className="rounded-md border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t pt-5">
              <button
                type="button"
                onClick={() =>
                  setShowPOForm(false)
                }
                disabled={saving}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  saving ||
                  items.length === 0
                }
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? "Creating..."
                  : "Create Purchase Order"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

/* =========================================================
   DASHBOARD
========================================================= */

function Dashboard({
  stock,
  purchaseOrders,
  lowStockCount,
  receipts,
  issues,
  ledger,
  getItemName,
  onInventory,
  onPurchasing,
  onReceiving,
  onIssuing,
  onHistory,
}: {
  stock: StockItem[];
  purchaseOrders: PurchaseOrder[];
  lowStockCount: number;
  receipts: StockReceipt[];
  issues: StockIssue[];
  ledger: StockLedgerEntry[];
  getItemName: (id: number) => string;
  onInventory: () => void;
  onPurchasing: () => void;
  onReceiving: () => void;
  onIssuing: () => void;
  onHistory: () => void;
}) {
  const lowStockItems = stock.filter(
    (item) => item.low_stock
  );

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        <ActionCard
          title="Inventory"
          description="Manage inventory master records and reorder levels."
          button="Manage Inventory"
          onClick={onInventory}
        />

        <ActionCard
          title="Purchasing"
          description="Create and approve purchase orders and record purchase prices."
          button="Manage Purchasing"
          onClick={onPurchasing}
        />

        <ActionCard
          title="Receiving"
          description="Record incoming stock and update the ledger."
          button="Receive Stock"
          onClick={onReceiving}
        />

        <ActionCard
          title="Issuing"
          description="Issue stock to departments with availability validation."
          button="Issue Stock"
          onClick={onIssuing}
        />

        <ActionCard
          title="Stock History"
          description="Review every receipt, issue and stock movement with performer and timestamp."
          button="View History"
          onClick={onHistory}
        />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="font-bold text-gray-900">
              Low Stock Alerts
            </h2>

            <p className="text-sm text-gray-500">
              {lowStockCount} item
              {lowStockCount === 1 ? "" : "s"} requiring
              attention
            </p>
          </div>

          <div className="p-5">
            {lowStockItems.length === 0 ? (
              <div className="rounded-lg bg-green-50 p-4 text-sm text-green-800">
                No low-stock records detected.
              </div>
            ) : (
              <div className="space-y-3">
                {lowStockItems.map(
                  (item) => (
                    <div
                      key={item.item}
                      className="flex items-center justify-between rounded-lg border border-red-100 bg-red-50 p-4"
                    >
                      <div>
                        <p className="font-semibold text-gray-900">
                          {item.item}
                        </p>

                        <p className="text-sm text-gray-500">
                          Reorder level:{" "}
                          {item.reorder_level}
                        </p>
                      </div>

                      <span className="font-bold text-red-600">
                        {item.stock}
                      </span>
                    </div>
                  )
                )}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl bg-white shadow-sm">
          <div className="border-b p-5">
            <h2 className="font-bold text-gray-900">
              Recent Purchase Orders
            </h2>

            <p className="text-sm text-gray-500">
              Latest purchasing activity
            </p>
          </div>

          <div className="divide-y">
            {purchaseOrders
              .slice(0, 5)
              .map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-4 p-4"
                >
                  <div>
                    <p className="font-semibold text-gray-900">
                      {order.order_no}
                    </p>

                    <p className="text-sm text-gray-500">
                      {order.supplier}
                    </p>

                    <p className="text-xs text-gray-400">
                      {order.ordered_by_name ||
                        (order.ordered_by
                          ? `User #${order.ordered_by}`
                          : "-")}{" "}
                      ·{" "}
                      {formatDateTime(
                        order.order_date
                      )}
                    </p>
                  </div>

                  <StatusBadge status={order.status}>
                    {formatStatus(order.status)}
                  </StatusBadge>
                </div>
              ))}

            {purchaseOrders.length === 0 && (
              <div className="p-8 text-center text-sm text-gray-500">
                No purchase orders yet.
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <RecentActivityCard
          title="Recent Receipts"
          emptyMessage="No stock receipts yet."
          items={receipts
            .slice(0, 5)
            .map((receipt) => ({
              id: receipt.id,
              primary: `Receipt #${receipt.id}`,
              secondary:
                receipt.items
                  ?.map(
                    (item) =>
                      `${getItemName(item.item) || `Item #${item.item}`} × ${item.quantity_received}`
                  )
                  .join(", ") ||
                "No items",
              actor:
                receipt.received_by_name ||
                (receipt.received_by
                  ? `User #${receipt.received_by}`
                  : "-"),
              date: receipt.receipt_date,
              status: receipt.status,
            }))}
        />

        <RecentActivityCard
          title="Recent Issues"
          emptyMessage="No stock issues yet."
          items={issues
            .slice(0, 5)
            .map((issue) => ({
              id: issue.id,
              primary: `Issue #${issue.id}`,
              secondary:
                issue.items
                  ?.map(
                    (item) =>
                      `${getItemName(item.item) || `Item #${item.item}`} × ${item.quantity_issued}`
                  )
                  .join(", ") ||
                "No items",
              actor:
                issue.issued_by_name ||
                (issue.issued_by
                  ? `User #${issue.issued_by}`
                  : "-"),
              date: issue.issue_date,
              status: issue.status,
              recipient: issue.issued_to,
            }))}
        />

        <RecentActivityCard
          title="Recent Ledger Activity"
          emptyMessage="No stock ledger entries yet."
          items={ledger
            .slice(0, 5)
            .map((entry) => ({
              id: entry.id,
              primary:
                entry.item_name ||
                getItemName(entry.item) ||
                `Item #${entry.item}`,
              secondary:
                `${formatStatus(entry.transaction_type)} · ${
                  entry.quantity > 0 ? "+" : ""
                }${entry.quantity}`,
              actor:
                entry.performed_by_name ||
                (entry.performed_by
                  ? `User #${entry.performed_by}`
                  : "-"),
              date: entry.created_at,
              status: entry.transaction_type,
            }))}
        />
      </section>
    </div>
  );
}

/* =========================================================
   RECEIPT HISTORY
========================================================= */

function ReceiptHistory({
  receipts,
  getItemName,
}: {
  receipts: StockReceipt[];
  getItemName: (id: number) => string;
}) {
  return (
    <section className="rounded-xl bg-white shadow-sm">
      <div className="border-b p-5">
        <h2 className="text-xl font-bold text-gray-900">
          Receiving History
        </h2>

        <p className="text-sm text-gray-500">
          Stock receipts recorded by the facility.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[950px]">
          <thead className="bg-gray-50">
            <tr className="border-b text-left text-sm text-gray-600">
              <th className="px-5 py-3">Receipt</th>
              <th className="px-5 py-3">Item</th>
              <th className="px-5 py-3">Quantity</th>
              <th className="px-5 py-3">Received By</th>
              <th className="px-5 py-3">Date / Time</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {receipts.map((receipt) => (
              <tr
                key={receipt.id}
                className="border-b last:border-0 hover:bg-gray-50"
              >
                <td className="px-5 py-4 font-semibold">
                  #{receipt.id}
                </td>

                <td className="px-5 py-4">
                  <div className="space-y-1">
                    {receipt.items?.map(
                      (item, index) => (
                        <div
                          key={
                            item.id ??
                            index
                          }
                        >
                          {getItemName(
                            item.item
                          ) ||
                            `Item #${item.item}`}
                        </div>
                      )
                    )}
                  </div>
                </td>

                <td className="px-5 py-4 font-semibold">
                  {receipt.items
                    ?.map(
                      (item) =>
                        item.quantity_received
                    )
                    .join(" + ") || "0"}
                </td>

                <td className="px-5 py-4">
                  {receipt.received_by_name ||
                    (receipt.received_by
                      ? `User #${receipt.received_by}`
                      : "-")}
                </td>

                <td className="px-5 py-4 text-sm text-gray-500">
                  {formatDateTime(
                    receipt.receipt_date
                  )}
                </td>

                <td className="px-5 py-4">
                  <StatusBadge status={receipt.status}>
                    {formatStatus(
                      receipt.status
                    )}
                  </StatusBadge>
                </td>
              </tr>
            ))}

            {receipts.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-12 text-center text-gray-500"
                >
                  No stock receipts have been recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* =========================================================
   ISSUE HISTORY
========================================================= */

function IssueHistory({
  issues,
  getItemName,
}: {
  issues: StockIssue[];
  getItemName: (id: number) => string;
}) {
  return (
    <section className="rounded-xl bg-white shadow-sm">
      <div className="border-b p-5">
        <h2 className="text-xl font-bold text-gray-900">
          Issuing History
        </h2>

        <p className="text-sm text-gray-500">
          Stock issues recorded by the facility.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px]">
          <thead className="bg-gray-50">
            <tr className="border-b text-left text-sm text-gray-600">
              <th className="px-5 py-3">Issue</th>
              <th className="px-5 py-3">Issued To</th>
              <th className="px-5 py-3">Item</th>
              <th className="px-5 py-3">Quantity</th>
              <th className="px-5 py-3">Issued By</th>
              <th className="px-5 py-3">Date / Time</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {issues.map((issue) => (
              <tr
                key={issue.id}
                className="border-b last:border-0 hover:bg-gray-50"
              >
                <td className="px-5 py-4 font-semibold">
                  #{issue.id}
                </td>

                <td className="px-5 py-4">
                  {issue.issued_to}
                </td>

                <td className="px-5 py-4">
                  <div className="space-y-1">
                    {issue.items?.map(
                      (item, index) => (
                        <div
                          key={
                            item.id ??
                            index
                          }
                        >
                          {getItemName(
                            item.item
                          ) ||
                            `Item #${item.item}`}
                        </div>
                      )
                    )}
                  </div>
                </td>

                <td className="px-5 py-4 font-semibold text-red-600">
                  {issue.items
                    ?.map(
                      (item) =>
                        item.quantity_issued
                    )
                    .join(" + ") || "0"}
                </td>

                <td className="px-5 py-4">
                  {issue.issued_by_name ||
                    (issue.issued_by
                      ? `User #${issue.issued_by}`
                      : "-")}
                </td>

                <td className="px-5 py-4 text-sm text-gray-500">
                  {formatDateTime(
                    issue.issue_date
                  )}
                </td>

                <td className="px-5 py-4">
                  <StatusBadge status={issue.status}>
                    {formatStatus(
                      issue.status
                    )}
                  </StatusBadge>
                </td>
              </tr>
            ))}

            {issues.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-12 text-center text-gray-500"
                >
                  No stock issues have been recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* =========================================================
   RECENT ACTIVITY
========================================================= */

function RecentActivityCard({
  title,
  emptyMessage,
  items,
}: {
  title: string;
  emptyMessage: string;
  items: {
    id: number;
    primary: string;
    secondary: string;
    actor: string;
    date: string;
    status: string;
    recipient?: string;
  }[];
}) {
  return (
    <div className="rounded-xl bg-white shadow-sm">
      <div className="border-b p-5">
        <h2 className="font-bold text-gray-900">
          {title}
        </h2>
      </div>

      <div className="divide-y">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-gray-900">
                  {item.primary}
                </p>

                <p className="text-sm text-gray-500">
                  {item.secondary}
                </p>

                {item.recipient && (
                  <p className="text-xs text-gray-500">
                    To: {item.recipient}
                  </p>
                )}
              </div>

              <StatusBadge status={item.status}>
                {formatStatus(item.status)}
              </StatusBadge>
            </div>

            <div className="mt-2 text-xs text-gray-400">
              {item.actor} ·{" "}
              {formatDateTime(item.date)}
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <div className="p-8 text-center text-sm text-gray-500">
            {emptyMessage}
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   STOCK SIDE PANEL
========================================================= */

function StockSidePanel({
  title,
  stock,
}: {
  title: string;
  stock: StockItem[];
}) {
  return (
    <div className="rounded-xl bg-white shadow-sm">
      <div className="border-b p-5">
        <h2 className="font-bold text-gray-900">
          {title}
        </h2>

        <p className="text-sm text-gray-500">
          Live stock summary
        </p>
      </div>

      <div className="max-h-[600px] divide-y overflow-y-auto">
        {stock.map(
          (item, index) => (
            <div
              key={`${item.item}-${index}`}
              className="flex items-center justify-between p-4"
            >
              <div>
                <p className="font-medium text-gray-900">
                  {item.item}
                </p>

                <p className="text-xs capitalize text-gray-500">
                  {item.category}
                </p>
              </div>

              <div className="text-right">
                <p className="font-bold text-gray-900">
                  {item.stock}
                </p>

                <p
                  className={`text-xs ${
                    item.low_stock
                      ? "text-red-600"
                      : "text-green-600"
                  }`}
                >
                  {item.low_stock
                    ? "Low stock"
                    : "Adequate"}
                </p>
              </div>
            </div>
          )
        )}

        {stock.length === 0 && (
          <div className="p-8 text-center text-sm text-gray-500">
            No stock records available.
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   SUMMARY CARD
========================================================= */

function SummaryCard({
  title,
  value,
  subtitle,
  alert = false,
}: {
  title: string;
  value: number;
  subtitle: string;
  alert?: boolean;
}) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">
        {title}
      </p>

      <p
        className={`mt-2 text-3xl font-bold ${
          alert
            ? "text-red-600"
            : "text-gray-900"
        }`}
      >
        {value}
      </p>

      <p className="mt-1 text-xs text-gray-500">
        {subtitle}
      </p>
    </div>
  );
}

/* =========================================================
   ACTION CARD
========================================================= */

function ActionCard({
  title,
  description,
  button,
  onClick,
}: {
  title: string;
  description: string;
  button: string;
  onClick: () => void;
}) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="font-bold text-gray-900">
        {title}
      </h2>

      <p className="mt-2 min-h-[42px] text-sm text-gray-500">
        {description}
      </p>

      <button
        onClick={onClick}
        className="mt-4 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold hover:bg-gray-50"
      >
        {button}
      </button>
    </div>
  );
}

/* =========================================================
   TAB BUTTON
========================================================= */

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`border-b-2 px-5 py-3 text-sm font-semibold ${
        active
          ? "border-blue-600 text-blue-600"
          : "border-transparent text-gray-500 hover:text-gray-900"
      }`}
    >
      {children}
    </button>
  );
}

/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({
  status,
  children,
}: {
  status: string;
  children: React.ReactNode;
}) {
  const normalized = status.toLowerCase();

  let classes =
    "bg-gray-100 text-gray-700";

  if (
    normalized === "approved" ||
    normalized === "verified" ||
    normalized === "received"
  ) {
    classes =
      "bg-green-100 text-green-700";
  } else if (
    normalized === "cancelled" ||
    normalized === "rejected" ||
    normalized === "low"
  ) {
    classes =
      "bg-red-100 text-red-700";
  } else if (
    normalized === "submitted"
  ) {
    classes =
      "bg-blue-100 text-blue-700";
  } else if (
    normalized === "draft"
  ) {
    classes =
      "bg-yellow-100 text-yellow-700";
  } else if (
    normalized === "good"
  ) {
    classes =
      "bg-green-100 text-green-700";
  } else if (
    normalized === "issue"
  ) {
    classes =
      "bg-red-100 text-red-700";
  } else if (
    normalized === "receipt"
  ) {
    classes =
      "bg-green-100 text-green-700";
  } else if (
    normalized === "adjustment"
  ) {
    classes =
      "bg-purple-100 text-purple-700";
  }

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${classes}`}
    >
      {children}
    </span>
  );
}

/* =========================================================
   FORM FIELD
========================================================= */

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-gray-700">
        {label}
      </span>

      {children}
    </label>
  );
}

/* =========================================================
   MODAL
========================================================= */

function Modal({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white shadow-2xl ${
          wide
            ? "max-w-5xl"
            : "max-w-xl"
        }`}
      >
        <div className="sticky top-0 flex items-center justify-between border-b bg-white px-6 py-4">
          <h2 className="text-xl font-bold text-gray-900">
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1 text-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   FORMATTERS
========================================================= */

function formatStatus(status: string) {
  return status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

function formatDateTime(value: string) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}