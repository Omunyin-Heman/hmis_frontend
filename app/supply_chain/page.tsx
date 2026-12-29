"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  approvePurchaseOrder as approvePurchaseOrderApi,
  createInventoryItem,
  createPurchaseOrder as createPurchaseOrderApi,
  createStockIssue,
  createInventoryPrice,
  createStockReceipt,
  createStockAdjustment,
  createStockTransfer,
  deleteInventoryItem as deleteInventoryItemApi,
  deleteInventoryPrice,
  getInventory,
  getPurchaseOrders,
  getStock,
  getStockValuation,
  getStoreLocations,
  getInventoryPrices,
  getStockIssues,
  getStockLedger,
  getStockReceipts,
  getStockTransfers,
  getSuppliers,
  updateInventoryItem,
  updateInventoryPrice,
  approvePurchaseRequisition as approvePurchaseRequisitionApi,
  convertPurchaseRequisition,
  createPurchaseRequisition,
  getDepartments,
  getPurchaseRequisitions,
  rejectPurchaseRequisition as rejectPurchaseRequisitionApi,
  submitPurchaseRequisition as submitPurchaseRequisitionApi,
} from "../lib/api";

type InventoryItem = {
  id: number;
  name: string;
  category: string;
  unit: string;
  manufacturer_code?: string;
  pack_size?: string;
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

type StoreLocation = {
  id: number;
  name: string;
  code: string;
  location_type: string;
  is_active: boolean;
};

type InventoryPrice = {
  id: number;
  facility?: number;
  item: number;
  item_name?: string;
  item_unit?: string;
  location: number;
  location_name?: string;
  location_code?: string;
  selling_price: string | number;
  effective_from?: string;
  effective_to?: string | null;
  is_active: boolean;
  created_at?: string;
};

type Supplier = {
  id: number;
  name: string;
  supplier_code: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  address?: string;
  tax_pin?: string;
  registration_number?: string;
  is_active: boolean;
};

type Department = {
  id: number;
  name: string;
  description?: string | null;
};

type PurchaseRequisitionItem = {
  id?: number;
  requisition?: number;
  facility?: number;
  item: number;
  item_name?: string;
  item_unit?: string;
  quantity_requested: number;
  quantity_approved?: number | null;
  notes?: string | null;
};

type PurchaseRequisition = {
  id: number;
  facility?: number;
  requisition_no: string;
  department: number;
  department_name?: string;
  requested_by?: number | null;
  requested_by_name?: string | null;
  status: string;
  priority: string;
  justification?: string | null;
  requested_date: string;
  approved_by?: number | null;
  approved_by_name?: string | null;
  approved_at?: string | null;
  rejection_reason?: string | null;
  created_at?: string;
  updated_at?: string;
  items: PurchaseRequisitionItem[];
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
  supplier: number | null;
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
  | "requisitions"
  | "inventory"
  | "purchasing"
  | "receiving"
  | "transferring"
  | "adjusting"
  | "issuing"
  | "pricing"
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
  const [stockValuation, setStockValuation] = useState<any[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [prices, setPrices] = useState<InventoryPrice[]>([]);
  const [receipts, setReceipts] = useState<StockReceipt[]>([]);
  const [issues, setIssues] = useState<StockIssue[]>([]);
  const [transfers, setTransfers] = useState<any[]>([]);
  const [ledger, setLedger] = useState<StockLedgerEntry[]>([]);
  const [requisitions, setRequisitions] =
    useState<PurchaseRequisition[]>([]);
  const [departments, setDepartments] =
    useState<Department[]>([]);

  const [locations, setLocations] = useState<StoreLocation[]>([]);

  const [activeTab, setActiveTab] = useState<Tab>("dashboard");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

    const [showInventoryForm, setShowInventoryForm] = useState(false);
    const [editingItem, setEditingItem] =
      useState<InventoryItem | null>(null);

    const [showPOForm, setShowPOForm] = useState(false);

    const [showRequisitionForm, setShowRequisitionForm] =
      useState(false);
    const [requisitionSearch, setRequisitionSearch] =
      useState("");
    const [requisitionForm, setRequisitionForm] = useState({
      requisition_no: "",
      department: "",
      priority: "normal",
      justification: "",
    });
    const [requisitionItems, setRequisitionItems] = useState<
      {
        item: string;
        quantity_requested: string;
        notes: string;
      }[]
    >([
      {
        item: "",
        quantity_requested: "1",
        notes: "",
      },
    ]);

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
    manufacturer_code: "",
    pack_size: "",
    reorder_level: "0",
  });

  const [showPricingForm, setShowPricingForm] = useState(false);
  const [editingPrice, setEditingPrice] =
    useState<InventoryPrice | null>(null);

  const [pricingSearch, setPricingSearch] = useState("");

  const [pricingForm, setPricingForm] = useState({
    item: "",
    location: "",
    selling_price: "0",
    effective_to: "",
    is_active: true,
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
    purchase_order: "",
    location: "",
    item: "",
    batch_number: "",
    expiry_date: "",
    unit_cost: "",
    quantity_received: "1",
    status: "received",
  });

  const [issueForm, setIssueForm] = useState({
    issued_to: "",
    location: "",
    item: "",
    quantity_issued: "1",
    status: "issued",
  });

  const [transferForm, setTransferForm] = useState({
    transfer_no: "",
    source_location: "",
    destination_location: "",
    item: "",
    batch: "",
    quantity: "1",
    status: "completed",
    notes: "",
  });

  const [adjustmentForm, setAdjustmentForm] = useState({
    adjustment_no: "",
    location: "",
    reason: "",
    item: "",
    batch: "",
    adjusted_quantity: "0",
    status: "completed",
    notes: "",
  });
  const [showConvertPOForm, setShowConvertPOForm] =
  useState(false);

  const [convertingRequisition, setConvertingRequisition] =
  useState<PurchaseRequisition | null>(null);

  const [convertPOForm, setConvertPOForm] = useState({
    order_no: "",
    supplier: "",
  });

  const [convertPOItems, setConvertPOItems] = useState<
    {
      requisition_item: number;
      item: number;
      item_name: string;
      quantity: string;
      unit_price: string;
    }[]
  >([]);

  async function loadSupplyChain() {
    setLoading(true);

    try {
      const [
        itemsResponse,
        stockResponse,
        stockValuationResponse,
        poResponse,
        receiptsResponse,
        issuesResponse,
        transfersResponse,
        ledgerResponse,
        suppliersResponse,
        requisitionsResponse,
        departmentsResponse,
        locationsResponse,
        pricesResponse,
      ] = await Promise.all([
        getInventory(),
        getStock(),
        getStockValuation(),
        getPurchaseOrders(),
        getStockReceipts(),
        getStockIssues(),
        getStockTransfers(),
        getStockLedger(),
        getSuppliers(),
        getPurchaseRequisitions(),
        getDepartments(),
        getStoreLocations(),
        getInventoryPrices(),
      ]);

      const normalizeList = (data: unknown): any[] =>
        Array.isArray(data)
          ? data
          : Array.isArray((data as any)?.results)
            ? (data as any).results
            : [];

      setItems(normalizeList(itemsResponse));
      setStock(normalizeList(stockResponse));
      setStockValuation(
        normalizeList(stockValuationResponse?.batches)
      );
      setPurchaseOrders(normalizeList(poResponse));
      setReceipts(normalizeList(receiptsResponse));
      setIssues(normalizeList(issuesResponse));
      setTransfers(normalizeList(transfersResponse));
      setLedger(normalizeList(ledgerResponse));
      setSuppliers(normalizeList(suppliersResponse));
      setRequisitions(
        normalizeList(requisitionsResponse)
      );
      setDepartments(
        normalizeList(departmentsResponse)
      );

      setLocations(
        normalizeList(locationsResponse)
      );
      setPrices(normalizeList(pricesResponse));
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
      manufacturer_code: "",
      pack_size: "",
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
      manufacturer_code: item.manufacturer_code ?? "",
      pack_size: item.pack_size ?? "",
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
        manufacturer_code: inventoryForm.manufacturer_code.trim(),
        pack_size: inventoryForm.pack_size.trim(),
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

  function openCreatePricing() {
    setEditingPrice(null);

    setPricingForm({
      item: "",
      location: "",
      selling_price: "0",
      effective_to: "",
      is_active: true,
    });

    setShowPricingForm(true);
  }

  function openEditPricing(price: InventoryPrice) {
    setEditingPrice(price);

    setPricingForm({
      item: String(price.item),
      location: String(price.location),
      selling_price: String(price.selling_price),
      effective_to: price.effective_to
        ? price.effective_to.slice(0, 10)
        : "",
      is_active: price.is_active,
    });

    setShowPricingForm(true);
  }

  async function savePricing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!pricingForm.item) {
      showError(new Error("Inventory item is required."));
      return;
    }

    if (!pricingForm.location) {
      showError(new Error("Store location is required."));
      return;
    }

    const sellingPrice = Number(pricingForm.selling_price);

    if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
      showError(
        new Error("Selling price must be a valid non-negative amount.")
      );
      return;
    }

    setSaving(true);

    try {
      const payload = {
        item: Number(pricingForm.item),
        location: Number(pricingForm.location),
        selling_price: sellingPrice,
        effective_to: pricingForm.effective_to || null,
        is_active: pricingForm.is_active,
      };

      if (editingPrice) {
        await updateInventoryPrice(
          editingPrice.id,
          payload
        );

        showSuccess(
          "Selling price updated successfully."
        );
      } else {
        await createInventoryPrice(payload);

        showSuccess(
          "Selling price created successfully."
        );
      }

      setShowPricingForm(false);
      setEditingPrice(null);

      await loadSupplyChain();
    } catch (error) {
      showError(error);
    } finally {
      setSaving(false);
    }
  }

  async function deletePricing(price: InventoryPrice) {
    if (
      !window.confirm(
        `Delete the selling price for ${price.item_name ?? "this item"}?`
      )
    ) {
      return;
    }

    setSaving(true);

    try {
      await deleteInventoryPrice(price.id);

      showSuccess(
        "Selling price deleted successfully."
      );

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

    async function savePurchaseRequisition(
      event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!requisitionForm.requisition_no.trim()) {
          showError(new Error("Requisition number is required."));
          return;
        }

        if (!requisitionForm.department) {
          showError(new Error("Select a department."));
          return;
        }

        if (!requisitionForm.justification.trim()) {
          showError(new Error("Justification is required."));
          return;
        }

        const validItems = requisitionItems.filter(
          (entry) => entry.item && Number(entry.quantity_requested) > 0
        );

        if (validItems.length === 0) {
          showError(
            new Error("Add at least one inventory item with a valid quantity.")
          );
          return;
        }

        const itemIds = validItems.map((entry) => Number(entry.item));

        if (new Set(itemIds).size !== itemIds.length) {
          showError(
            new Error("Each inventory item can only be added once.")
          );
          return;
        }

        setSaving(true);

        try {
          await createPurchaseRequisition({
            requisition_no: requisitionForm.requisition_no.trim(),
            department: Number(requisitionForm.department),
            priority: requisitionForm.priority,
            justification: requisitionForm.justification.trim(),
            items: validItems.map((entry) => ({
              item: Number(entry.item),
              quantity_requested: Number(entry.quantity_requested),
              notes: entry.notes.trim() || null,
            })),
          });

          setShowRequisitionForm(false);

          setRequisitionForm({
            requisition_no: "",
            department: "",
            priority: "normal",
            justification: "",
          });

          setRequisitionItems([
            {
              item: "",
              quantity_requested: "1",
              notes: "",
            },
          ]);

          await loadSupplyChain();

          setNotice({
            type: "success",
            message: "Purchase requisition created successfully.",
          });
        } catch (error) {
          showError(error);
        } finally {
          setSaving(false);
        }
      }

      async function submitPurchaseRequisition(id: number) {
        setSaving(true);

        try {
          await submitPurchaseRequisitionApi(id);
          await loadSupplyChain();

          setNotice({
            type: "success",
            message: "Purchase requisition submitted successfully.",
          });
        } catch (error) {
          showError(error);
        } finally {
          setSaving(false);
        }
      }

      async function approvePurchaseRequisition(
        requisition: PurchaseRequisition
      ) {
        const approvedItems = [];

        for (const item of requisition.items) {
          const defaultQuantity =
            item.quantity_approved ?? item.quantity_requested;

          const value = window.prompt(
            `Approved quantity for ${item.item_name ?? `Item #${item.item}`} (requested: ${item.quantity_requested}):`,
            String(defaultQuantity)
          );

          if (value === null) {
            return;
          }

          const quantity = Number(value);

          if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > item.quantity_requested
          ) {
            showError(
              new Error(
                `Approved quantity for ${
                  item.item_name ?? `Item #${item.item}`
                } must be between 1 and ${item.quantity_requested}.`
              )
            );
            return;
          }

          if (!item.id) {
            showError(
              new Error("A requisition item ID is missing.")
            );
            return;
          }

          approvedItems.push({
            requisition_item: item.id,
            quantity_approved: quantity,
          });
        }

        setSaving(true);

        try {
          await approvePurchaseRequisitionApi(
            requisition.id,
            approvedItems
          );

          await loadSupplyChain();

          setNotice({
            type: "success",
            message:
              "Purchase requisition approved successfully.",
          });
        } catch (error) {
          showError(error);
        } finally {
          setSaving(false);
        }
      }

      function openConvertPOForm(
        requisition: PurchaseRequisition
      ) {
        const approvedItems = requisition.items.map((item) => ({
          requisition_item: item.id as number,
          item: item.item,
          item_name:
            item.item_name ?? `Item #${item.item}`,
          quantity: String(
            item.quantity_approved ??
              item.quantity_requested
          ),
          unit_price: "0",
        }));

        if (
          approvedItems.some(
            (item) => !item.requisition_item
          )
        ) {
          showError(
            new Error(
              "One or more requisition items are missing their IDs."
            )
          );
          return;
        }

        setConvertingRequisition(requisition);

        setConvertPOForm({
          order_no: `PO-${requisition.requisition_no}`,
          supplier: "",
        });

        setConvertPOItems(approvedItems);

        setShowConvertPOForm(true);
      }

      async function convertRequisitionToPO(
        event: FormEvent<HTMLFormElement>
      ) {
        event.preventDefault();

        if (!convertingRequisition) {
          return;
        }

        if (!convertPOForm.order_no.trim()) {
          showError(
            new Error(
              "Purchase order number is required."
            )
          );
          return;
        }

        if (!convertPOForm.supplier) {
          showError(
            new Error("Supplier is required.")
          );
          return;
        }

        if (convertPOItems.length === 0) {
          showError(
            new Error(
              "The requisition has no approved items."
            )
          );
          return;
        }

        const invalidItem = convertPOItems.find(
          (item) =>
            !Number.isInteger(Number(item.quantity)) ||
            Number(item.quantity) < 1 ||
            Number(item.unit_price) < 0
        );

        if (invalidItem) {
          showError(
            new Error(
              `Enter a valid quantity and unit price for ${invalidItem.item_name}.`
            )
          );
          return;
        }

        setSaving(true);

        try {
          await convertPurchaseRequisition(
            convertingRequisition.id,
            {
              order_no:
                convertPOForm.order_no.trim(),
              supplier: Number(
                convertPOForm.supplier
              ),
              items: convertPOItems.map((item) => ({
                requisition_item:
                  item.requisition_item,
                quantity: Number(item.quantity),
                unit_price: Number(
                  item.unit_price
                ),
              })),
            }
          );

          setShowConvertPOForm(false);
          setConvertingRequisition(null);
          setConvertPOForm({
            order_no: "",
            supplier: "",
          });
          setConvertPOItems([]);

          await loadSupplyChain();

          showSuccess(
            `Requisition ${convertingRequisition.requisition_no} converted to a purchase order.`
          );
        } catch (error) {
          showError(error);
        } finally {
          setSaving(false);
        }
      }

      async function rejectPurchaseRequisition(id: number) {
        const reason = window.prompt(
          "Enter the reason for rejecting this requisition:"
        );

        if (reason === null) {
          return;
        }

        if (!reason.trim()) {
          showError(
            new Error("A rejection reason is required.")
          );
          return;
        }

        setSaving(true);

        try {
          await rejectPurchaseRequisitionApi(
            id,
            reason.trim()
          );

          await loadSupplyChain();

          setNotice({
            type: "success",
            message: "Purchase requisition rejected.",
          });
        } catch (error) {
          showError(error);
        } finally {
          setSaving(false);
        }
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

    if (!poForm.supplier) {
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
        supplier: Number(poForm.supplier),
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

    if (!receiptForm.location) {
      showError(
        new Error("Select a store location.")
      );
      return;
    }

    const quantity = Number(
      receiptForm.quantity_received
    );

    const unitCost =
      receiptForm.unit_cost.trim() === ""
        ? null
        : Number(receiptForm.unit_cost);

    if (unitCost !== null && unitCost < 0) {
      showError(new Error("Buying price cannot be negative."));
      return;
    }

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
        purchase_order: Number(receiptForm.purchase_order),
        location: Number(receiptForm.location),
        status: receiptForm.status,
        items: [
          {
            item: Number(receiptForm.item),
            batch_number: receiptForm.batch_number.trim(),
            expiry_date: receiptForm.expiry_date || null,
            unit_cost: unitCost,
            quantity_received: quantity,
          },
        ],
      });
      showSuccess(
        "Stock received and added to the stock ledger."
      );

    setReceiptForm({
      purchase_order: "",
      location: "",
      item: "",
      batch_number: "",
      expiry_date: "",
      unit_cost: "",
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

    if (!issueForm.location) {
      showError(
        new Error("Select a store location.")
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
        location: Number(issueForm.location),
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
        location: "",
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

  async function transferStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!transferForm.source_location) {
      showError(new Error("Select a source store location."));
      return;
    }

    if (!transferForm.destination_location) {
      showError(new Error("Select a destination store location."));
      return;
    }

    if (
      transferForm.source_location ===
      transferForm.destination_location
    ) {
      showError(
        new Error(
          "Source and destination locations must be different."
        )
      );
      return;
    }

    if (!transferForm.item) {
      showError(new Error("Select an inventory item."));
      return;
    }

    if (!transferForm.batch) {
      showError(new Error("Select an available stock batch."));
      return;
    }

    const quantity = Number(transferForm.quantity);

    if (quantity <= 0) {
      showError(
        new Error(
          "Transfer quantity must be greater than zero."
        )
      );
      return;
    }

    const selectedItem = getItemById(
      Number(transferForm.item)
    );

    const selectedSourceLocation = locations.find(
      (location) =>
        location.id ===
        Number(transferForm.source_location)
    );

    const selectedBatch = stockValuation.find(
      (batch) =>
        Number(batch.batch_id) ===
          Number(transferForm.batch) &&
        batch.item === selectedItem?.name &&
        batch.location === selectedSourceLocation?.name
    );

    if (!selectedBatch) {
      showError(
        new Error(
          "The selected stock batch is no longer available at the source location."
        )
      );
      return;
    }

    if (
      quantity >
      Number(selectedBatch.quantity_available ?? 0)
    ) {
      showError(
        new Error(
          `Insufficient batch stock. Available: ${selectedBatch.quantity_available ?? 0}.`
        )
      );
      return;
    }

    const transferNo =
      transferForm.transfer_no.trim() ||
      `TRF-${new Date()
        .toISOString()
        .replace(/\D/g, "")
        .slice(0, 14)}`;

    setSaving(true);

    try {
      await createStockTransfer({
        transfer_no: transferNo,
        source_location: Number(
          transferForm.source_location
        ),
        destination_location: Number(
          transferForm.destination_location
        ),
        status: transferForm.status,
        notes: transferForm.notes.trim(),
        items: [
          {
            item: Number(transferForm.item),
            batch: Number(transferForm.batch),
            quantity,
          },
        ],
      });

      showSuccess(
        "Stock transferred successfully and recorded in the stock ledger."
      );

      setTransferForm({
        transfer_no: "",
        source_location: "",
        destination_location: "",
        item: "",
        batch: "",
        quantity: "1",
        status: "completed",
        notes: "",
      });

      await loadSupplyChain();
    } catch (error) {
      showError(error);
    } finally {
      setSaving(false);
    }
  }
  async function adjustStock(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!adjustmentForm.location) {
      showError(new Error("Select a store location."));
      return;
    }

    if (!adjustmentForm.item) {
      showError(new Error("Select an inventory item."));
      return;
    }

    if (!adjustmentForm.batch) {
      showError(new Error("Select an available stock batch."));
      return;
    }

    if (!adjustmentForm.reason.trim()) {
      showError(new Error("Enter a reason for the stock adjustment."));
      return;
    }

    const adjustedQuantity = Number(
      adjustmentForm.adjusted_quantity
    );

    if (
      !Number.isInteger(adjustedQuantity) ||
      adjustedQuantity < 0
    ) {
      showError(
        new Error(
          "Adjusted quantity must be a whole number of zero or greater."
        )
      );
      return;
    }

    const selectedItem = getItemById(
      Number(adjustmentForm.item)
    );

    const selectedLocation = locations.find(
      (location) =>
        location.id === Number(adjustmentForm.location)
    );

    const selectedBatch = stockValuation.find(
      (batch) =>
        Number(batch.batch_id) ===
          Number(adjustmentForm.batch) &&
        batch.item === selectedItem?.name &&
        batch.location === selectedLocation?.name
    );

    if (!selectedBatch) {
      showError(
        new Error(
          "The selected stock batch is no longer available at the selected location."
        )
      );
      return;
    }

    const adjustmentNo =
      adjustmentForm.adjustment_no.trim() ||
      `ADJ-${new Date()
        .toISOString()
        .replace(/\D/g, "")
        .slice(0, 14)}`;

    setSaving(true);

    try {
      await createStockAdjustment({
        adjustment_no: adjustmentNo,
        location: Number(adjustmentForm.location),
        reason: adjustmentForm.reason.trim(),
        status: adjustmentForm.status,
        notes: adjustmentForm.notes.trim(),
        items: [
          {
            item: Number(adjustmentForm.item),
            batch: Number(adjustmentForm.batch),
            adjusted_quantity: adjustedQuantity,
          },
        ],
      });

      showSuccess(
        "Stock adjusted successfully and recorded in the stock ledger."
      );

      setAdjustmentForm({
        adjustment_no: "",
        location: "",
        reason: "",
        item: "",
        batch: "",
        adjusted_quantity: "0",
        status: "completed",
        notes: "",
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

  const filteredPrices = useMemo(() => {
    const query =
      pricingSearch.trim().toLowerCase();

    if (!query) {
      return prices;
    }

    return prices.filter(
      (price) =>
        (price.item_name ?? "")
          .toLowerCase()
          .includes(query) ||
        (price.location_name ?? "")
          .toLowerCase()
          .includes(query) ||
        (price.location_code ?? "")
          .toLowerCase()
          .includes(query)
    );
  }, [prices, pricingSearch]);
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
        (suppliers.find(
          (supplier) => supplier.id === order.supplier
        )?.name ?? "")
          .toLowerCase()
          .includes(query) ||
        order.status
          .toLowerCase()
          .includes(query)
    );
  }, [purchaseOrders, poSearch, suppliers]);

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
              --- Refresh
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
              active={activeTab === "requisitions"}
              onClick={() =>
                setActiveTab("requisitions")
              }
            >
              Requisitions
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
              active={activeTab === "pricing"}
              onClick={() =>
                setActiveTab("pricing")
              }
            >
              Pricing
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
              active={activeTab === "transferring"}
              onClick={() =>
                setActiveTab("transferring")
              }
            >
              Transfer Stock
            </TabButton>

            <TabButton
              active={activeTab === "adjusting"}
              onClick={() =>
                setActiveTab("adjusting")
              }
            >
              Adjust Stock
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
                suppliers={suppliers}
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

            {activeTab === "requisitions" && (
              <section className="rounded-xl bg-white shadow-sm">
                <div className="flex flex-col gap-4 border-b p-5 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Purchase Requisitions
                    </h2>

                    <p className="text-sm text-gray-500">
                      Create, submit and approve departmental
                      procurement requests.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      value={requisitionSearch}
                      onChange={(event) =>
                        setRequisitionSearch(
                          event.target.value
                        )
                      }
                      placeholder="Search requisitions..."
                      className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    />

                    <button
                      onClick={() => {
                        setRequisitionForm({
                          requisition_no: "",
                          department: "",
                          priority: "normal",
                          justification: "",
                        });

                        setRequisitionItems([
                          {
                            item: "",
                            quantity_requested: "1",
                            notes: "",
                          },
                        ]);

                        setShowRequisitionForm(true);
                      }}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      + New Requisition
                    </button>
                  </div>
                </div>

                {requisitions.filter((requisition) => {
                  const search = requisitionSearch
                    .trim()
                    .toLowerCase();

                  if (!search) {
                    return true;
                  }

                  return (
                    requisition.requisition_no
                      .toLowerCase()
                      .includes(search) ||
                    (
                      requisition.department_name ?? ""
                    )
                      .toLowerCase()
                      .includes(search) ||
                    (
                      requisition.requested_by_name ?? ""
                    )
                      .toLowerCase()
                      .includes(search) ||
                    requisition.status
                      .toLowerCase()
                      .includes(search)
                  );
                }).length === 0 ? (
                  <div className="p-10 text-center text-gray-500">
                    No purchase requisitions found.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1100px]">
                      <thead className="bg-gray-50">
                        <tr className="border-b text-left text-sm text-gray-600">
                          <th className="px-5 py-3">
                            Requisition
                          </th>
                          <th className="px-5 py-3">
                            Department
                          </th>
                          <th className="px-5 py-3">
                            Requested By
                          </th>
                          <th className="px-5 py-3">
                            Priority
                          </th>
                          <th className="px-5 py-3">
                            Items
                          </th>
                          <th className="px-5 py-3">
                            Date
                          </th>
                          <th className="px-5 py-3">
                            Status
                          </th>
                          <th className="px-5 py-3 text-right">
                            Actions
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {requisitions
                          .filter((requisition) => {
                            const search =
                              requisitionSearch
                                .trim()
                                .toLowerCase();

                            if (!search) {
                              return true;
                            }

                            return (
                              requisition.requisition_no
                                .toLowerCase()
                                .includes(search) ||
                              (
                                requisition.department_name ??
                                ""
                              )
                                .toLowerCase()
                                .includes(search) ||
                              (
                                requisition.requested_by_name ??
                                ""
                              )
                                .toLowerCase()
                                .includes(search) ||
                              requisition.status
                                .toLowerCase()
                                .includes(search)
                            );
                          })
                          .map((requisition) => (
                            <tr
                              key={requisition.id}
                              className="border-b last:border-b-0"
                            >
                              <td className="px-5 py-4">
                                <div className="font-semibold text-gray-900">
                                  {requisition.requisition_no}
                                </div>

                                {requisition.justification && (
                                  <div className="mt-1 max-w-[280px] truncate text-xs text-gray-500">
                                    {requisition.justification}
                                  </div>
                                )}
                              </td>

                              <td className="px-5 py-4 text-sm text-gray-700">
                                {requisition.department_name ??
                                  `Department #${requisition.department}`}
                              </td>

                              <td className="px-5 py-4 text-sm text-gray-700">
                                {requisition.requested_by_name ??
                                  "---"}
                              </td>

                              <td className="px-5 py-4">
                                <span
                                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                                    requisition.priority ===
                                    "urgent"
                                      ? "bg-red-100 text-red-800"
                                      : requisition.priority ===
                                          "high"
                                        ? "bg-orange-100 text-orange-800"
                                        : requisition.priority ===
                                            "low"
                                          ? "bg-gray-100 text-gray-700"
                                          : "bg-blue-100 text-blue-800"
                                  }`}
                                >
                                  {requisition.priority
                                    .charAt(0)
                                    .toUpperCase() +
                                    requisition.priority.slice(
                                      1
                                    )}
                                </span>
                              </td>

                              <td className="px-5 py-4 text-sm text-gray-700">
                                {requisition.items.length}
                              </td>

                              <td className="px-5 py-4 text-sm text-gray-700">
                                {new Date(
                                  requisition.requested_date
                                ).toLocaleDateString()}
                              </td>

                              <td className="px-5 py-4">
                                <span
                                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                                    requisition.status ===
                                    "approved"
                                      ? "bg-green-100 text-green-800"
                                      : requisition.status ===
                                          "rejected"
                                        ? "bg-red-100 text-red-800"
                                        : requisition.status ===
                                            "submitted"
                                          ? "bg-yellow-100 text-yellow-800"
                                          : "bg-gray-100 text-gray-700"
                                  }`}
                                >
                                  {requisition.status
                                    .replace("_", " ")
                                    .replace(
                                      /^\w/,
                                      (letter) =>
                                        letter.toUpperCase()
                                    )}
                                </span>
                              </td>

                              <td className="px-5 py-4">
                                <div className="flex justify-end gap-2">
                                  {requisition.status ===
                                    "draft" && (
                                    <button
                                      onClick={() =>
                                        void submitPurchaseRequisition(
                                          requisition.id
                                        )
                                      }
                                      disabled={saving}
                                      className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                    >
                                      Submit
                                    </button>
                                  )}

                                  {requisition.status ===
                                    "submitted" && (
                                    <>
                                      <button
                                        onClick={() =>
                                          void approvePurchaseRequisition(
                                            requisition
                                          )
                                        }
                                        disabled={saving}
                                        className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                      >
                                        Approve
                                      </button>

                                      <button
                                        onClick={() =>
                                          void rejectPurchaseRequisition(
                                            requisition.id
                                          )
                                        }
                                        disabled={saving}
                                        className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                                      >
                                        Reject
                                      </button>
                                    </>
                                  )}

                                  {requisition.status === "approved" && (
                                    <button
                                      onClick={() =>
                                        openConvertPOForm(requisition)
                                      }
                                      disabled={saving}
                                      className="rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                                    >
                                      Convert to PO
                                    </button>
                                  )}

                                  {requisition.status === "converted" && (
                                    <span className="text-xs font-medium text-green-600">
                                      Converted to PO
                                    </span>
                                  )}

                                  {requisition.status !== "draft" &&
                                    requisition.status !== "submitted" &&
                                    requisition.status !== "approved" &&
                                    requisition.status !== "converted" && (
                                      <span className="text-xs text-gray-400">
                                        No actions
                                      </span>
                                    )}
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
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

            {activeTab === "pricing" && (
              <section className="rounded-xl bg-white shadow-sm">
                <div className="flex flex-col gap-4 border-b p-5 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Selling Price Management
                    </h2>

                    <p className="text-sm text-gray-500">
                      Manage dispensing and selling prices by store location.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={openCreatePricing}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Add Selling Price
                  </button>
                </div>

                <div className="border-b p-5">
                  <input
                    type="text"
                    value={pricingSearch}
                    onChange={(event) =>
                      setPricingSearch(event.target.value)
                    }
                    placeholder="Search item or store location..."
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="border-b bg-gray-50">
                      <tr>
                        <th className="px-5 py-3 font-semibold text-gray-700">
                          Item
                        </th>
                        <th className="px-5 py-3 font-semibold text-gray-700">
                          Store
                        </th>
                        <th className="px-5 py-3 font-semibold text-gray-700">
                          Selling Price
                        </th>
                        <th className="px-5 py-3 font-semibold text-gray-700">
                          Status
                        </th>
                        <th className="px-5 py-3 font-semibold text-gray-700">
                          Effective To
                        </th>
                        <th className="px-5 py-3 text-right font-semibold text-gray-700">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y">
                      {filteredPrices.map((price) => (
                        <tr
                          key={price.id}
                          className="hover:bg-gray-50"
                        >
                          <td className="px-5 py-4">
                            <div className="font-medium text-gray-900">
                              {price.item_name ?? "�"}
                            </div>

                            <div className="text-xs text-gray-500">
                              Unit: {price.item_unit ?? "�"}
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <div className="font-medium text-gray-900">
                              {price.location_name ?? "�"}
                            </div>

                            <div className="text-xs text-gray-500">
                              {price.location_code ?? ""}
                            </div>
                          </td>

                          <td className="px-5 py-4 font-semibold text-gray-900">
                            KES{" "}
                            {Number(price.selling_price).toLocaleString(
                              "en-KE",
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }
                            )}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={
                                price.is_active
                                  ? "rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700"
                                  : "rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600"
                              }
                            >
                              {price.is_active
                                ? "Active"
                                : "Inactive"}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {price.effective_to
                              ? new Date(
                                  price.effective_to
                                ).toLocaleDateString("en-KE")
                              : "No expiry"}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  openEditPricing(price)
                                }
                                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-100"
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  void deletePricing(price)
                                }
                                disabled={saving}
                                className="rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}

                      {filteredPrices.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-5 py-12 text-center text-gray-500"
                          >
                            {pricingSearch
                              ? "No selling prices match your search."
                              : "No selling prices have been configured yet."}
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
                              {suppliers.find((supplier) => supplier.id === order.supplier)?.name ?? "---"}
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
                                          {" --- "}
                                          {
                                            poItem.quantity
                                          }{" "}
                                          -- KES{" "}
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
                      <FormField label="Purchase Order">
                        <select
                          value={receiptForm.purchase_order}
                          onChange={(event) =>
                            setReceiptForm((current) => ({
                              ...current,
                              purchase_order: event.target.value,
                              item: "",
                            }))
                          }
                          className="input"
                        >
                          <option value="">Select purchase order</option>
                          {purchaseOrders
                            .filter(
                              (order) =>
                                order.status === "approved" ||
                                order.status === "received"
                            )
                            .map((order) => (
                              <option
                                key={order.id}
                                value={order.id}
                              >
                                {order.order_no}
                              </option>
                            ))}
                        </select>
                      </FormField>
                      <FormField label="Store Location">
                        <select
                          value={receiptForm.location}
                          onChange={(event) =>
                            setReceiptForm((current) => ({
                              ...current,
                              location: event.target.value,
                            }))
                          }
                          className="input"
                        >
                          <option value="">Select store location</option>
                          {locations
                            .filter((location) => location.is_active)
                            .map((location) => (
                              <option
                                key={location.id}
                                value={location.id}
                              >
                                {location.name} ({location.code})
                              </option>
                            ))}
                        </select>
                      </FormField>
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

                      <FormField label="Batch / Lot Number">
                        <input
                          type="text"
                          value={receiptForm.batch_number}
                          onChange={(event) =>
                            setReceiptForm((current) => ({
                              ...current,
                              batch_number: event.target.value,
                            }))
                          }
                          placeholder="e.g. BATCH-2026-001"
                          className="input"
                        />
                      </FormField>

                      <FormField label="Expiry Date">
                        <input
                          type="date"
                          value={receiptForm.expiry_date}
                          onChange={(event) =>
                            setReceiptForm((current) => ({
                              ...current,
                              expiry_date: event.target.value,
                            }))
                          }
                          className="input"
                        />
                    </FormField>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Buying Price / Actual Unit Cost (KES)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={receiptForm.unit_cost}
                        onChange={(event) =>
                          setReceiptForm((current) => ({
                            ...current,
                            unit_cost: event.target.value,
                          }))
                        }
                        placeholder="Enter actual buying price"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
                      />
                      <p className="mt-1 text-xs text-slate-500">
                        Leave blank to use the purchase order unit price.
                      </p>
                    </div>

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
                      <FormField label="Store Location">
                        <select
                          value={issueForm.location}
                          onChange={(event) =>
                            setIssueForm((current) => ({
                              ...current,
                              location: event.target.value,
                            }))
                          }
                          className="input"
                        >
                          <option value="">Select store location</option>
                          {locations
                            .filter((location) => location.is_active)
                            .map((location) => (
                              <option
                                key={location.id}
                                value={location.id}
                              >
                                {location.name} ({location.code})
                              </option>
                            ))}
                        </select>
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
                                {item.name} ---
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

            {activeTab === "transferring" && (
              <section className="space-y-6">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  <div className="rounded-xl bg-white p-6 shadow-sm lg:col-span-2">
                    <h2 className="text-xl font-bold text-gray-900">
                      Transfer Stock
                    </h2>

                    <p className="mt-1 mb-6 text-sm text-gray-500">
                      Transfer available stock from one store location
                      to another. The selected batch must belong to the
                      source location.
                    </p>

                    <form
                      onSubmit={transferStock}
                      className="space-y-5"
                    >
                      <FormField label="Transfer Number">
                        <input
                          value={transferForm.transfer_no}
                          onChange={(event) =>
                            setTransferForm((current) => ({
                              ...current,
                              transfer_no: event.target.value,
                            }))
                          }
                          placeholder="Leave blank to generate automatically"
                          className="input"
                        />
                      </FormField>

                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <FormField label="Source Store">
                          <select
                            value={transferForm.source_location}
                            onChange={(event) =>
                              setTransferForm((current) => ({
                                ...current,
                                source_location: event.target.value,
                                batch: "",
                              }))
                            }
                            className="input"
                          >
                            <option value="">
                              Select source store
                            </option>

                            {locations
                              .filter(
                                (location) => location.is_active
                              )
                              .map((location) => (
                                <option
                                  key={location.id}
                                  value={location.id}
                                >
                                  {location.name} ({location.code})
                                </option>
                              ))}
                          </select>
                        </FormField>

                        <FormField label="Destination Store">
                          <select
                            value={transferForm.destination_location}
                            onChange={(event) =>
                              setTransferForm((current) => ({
                                ...current,
                                destination_location:
                                  event.target.value,
                              }))
                            }
                            className="input"
                          >
                            <option value="">
                              Select destination store
                            </option>

                            {locations
                              .filter(
                                (location) => location.is_active
                              )
                              .map((location) => (
                                <option
                                  key={location.id}
                                  value={location.id}
                                >
                                  {location.name} ({location.code})
                                </option>
                              ))}
                          </select>
                        </FormField>
                      </div>

                      <FormField label="Inventory Item">
                        <select
                          value={transferForm.item}
                          onChange={(event) =>
                            setTransferForm((current) => ({
                              ...current,
                              item: event.target.value,
                              batch: "",
                            }))
                          }
                          className="input"
                        >
                          <option value="">
                            Select inventory item
                          </option>

                          {items.map((item) => (
                            <option
                              key={item.id}
                              value={item.id}
                            >
                              {item.name}
                            </option>
                          ))}
                        </select>
                      </FormField>

                      <FormField label="Available Batch">
                        <select
                          value={transferForm.batch}
                          onChange={(event) =>
                            setTransferForm((current) => ({
                              ...current,
                              batch: event.target.value,
                            }))
                          }
                          className="input"
                          disabled={
                            !transferForm.source_location ||
                            !transferForm.item
                          }
                        >
                          <option value="">
                            {!transferForm.source_location
                              ? "Select source store first"
                              : !transferForm.item
                                ? "Select item first"
                                : "Select available batch"}
                          </option>

                          {stockValuation
                            .filter((batch) => {
                              const selectedItem =
                                getItemById(
                                  Number(transferForm.item)
                                );

                              const selectedLocation =
                                locations.find(
                                  (location) =>
                                    location.id ===
                                    Number(
                                      transferForm.source_location
                                    )
                                );

                              return (
                                batch.item ===
                                  selectedItem?.name &&
                                batch.location ===
                                  selectedLocation?.name &&
                                Number(
                                  batch.quantity_available
                                ) > 0
                              );
                            })
                            .map((batch) => (
                              <option
                                key={batch.batch_id}
                                value={batch.batch_id}
                              >
                                {batch.batch_number} - Available:{" "}
                                {batch.quantity_available}
                                {batch.expiry_date
                                  ? ` - Exp: ${batch.expiry_date}`
                                  : ""}
                              </option>
                            ))}
                        </select>
                      </FormField>

                      {transferForm.batch && (
                        <div className="rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
                          {(() => {
                            const selectedBatch =
                              stockValuation.find(
                                (batch) =>
                                  Number(batch.batch_id) ===
                                  Number(
                                    transferForm.batch
                                  )
                              );

                            return (
                              <>
                                <strong>
                                  Available batch stock:
                                </strong>{" "}
                                {selectedBatch
                                  ?.quantity_available ?? 0}{" "}
                                {getItemUnit(
                                  Number(
                                    transferForm.item
                                  )
                                )}
                                {selectedBatch?.unit_cost !=
                                  null && (
                                  <>
                                    {" "}
                                    - Unit cost:{" "}
                                    {selectedBatch.unit_cost}
                                  </>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      )}

                      <FormField label="Quantity">
                        <input
                          type="number"
                          min="1"
                          value={transferForm.quantity}
                          onChange={(event) =>
                            setTransferForm((current) => ({
                              ...current,
                              quantity: event.target.value,
                            }))
                          }
                          className="input"
                        />
                      </FormField>

                      <FormField label="Status">
                        <select
                          value={transferForm.status}
                          onChange={(event) =>
                            setTransferForm((current) => ({
                              ...current,
                              status: event.target.value,
                            }))
                          }
                          className="input"
                        >
                          <option value="completed">
                            Completed
                          </option>
                          <option value="cancelled">
                            Cancelled
                          </option>
                        </select>
                      </FormField>

                      <FormField label="Notes">
                        <textarea
                          value={transferForm.notes}
                          onChange={(event) =>
                            setTransferForm((current) => ({
                              ...current,
                              notes: event.target.value,
                            }))
                          }
                          placeholder="Optional transfer notes"
                          rows={3}
                          className="input"
                        />
                      </FormField>

                      <button
                        type="submit"
                        disabled={
                          saving ||
                          items.length === 0 ||
                          locations.length === 0
                        }
                        className="rounded-lg bg-gray-900 px-5 py-2.5 font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
                      >
                        {saving
                          ? "Transferring..."
                          : "Transfer Stock"}
                      </button>
                    </form>
                  </div>

                  <StockSidePanel
                    title="Available Stock by Batch"
                    stock={stock}
                  />
                </div>

                <section className="rounded-xl bg-white shadow-sm">
                  <div className="border-b p-5">
                    <h2 className="text-xl font-bold text-gray-900">
                      Transfer History
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Completed and cancelled stock transfers
                      for the authenticated facility.
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                        <tr>
                          <th className="px-5 py-3">
                            Transfer
                          </th>
                          <th className="px-5 py-3">
                            Source
                          </th>
                          <th className="px-5 py-3">
                            Destination
                          </th>
                          <th className="px-5 py-3">
                            Items
                          </th>
                          <th className="px-5 py-3">
                            Status
                          </th>
                          <th className="px-5 py-3">
                            Date
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y">
                        {transfers.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-5 py-8 text-center text-gray-500"
                            >
                              No stock transfers recorded yet.
                            </td>
                          </tr>
                        ) : (
                          transfers.map((transfer) => {
                            const source =
                              locations.find(
                                (location) =>
                                  location.id ===
                                  transfer.source_location
                              );

                            const destination =
                              locations.find(
                                (location) =>
                                  location.id ===
                                  transfer.destination_location
                              );

                            return (
                              <tr key={transfer.id}>
                                <td className="px-5 py-4 font-medium text-gray-900">
                                  {transfer.transfer_no}
                                </td>

                                <td className="px-5 py-4 text-gray-700">
                                  {source?.name ||
                                    `Location #${transfer.source_location}`}
                                </td>

                                <td className="px-5 py-4 text-gray-700">
                                  {destination?.name ||
                                    `Location #${transfer.destination_location}`}
                                </td>

                                <td className="px-5 py-4 text-gray-700">
                                  {transfer.items
                                    ?.map(
                                      (item: any) =>
                                        `${item.item_name || getItemName(item.item)} x ${item.quantity}`
                                    )
                                    .join(", ") ||
                                    "No items"}
                                </td>

                                <td className="px-5 py-4">
                                  <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
                                    {formatStatus(
                                      transfer.status
                                    )}
                                  </span>
                                </td>

                                <td className="px-5 py-4 text-gray-500">
                                  {transfer.transfer_date
                                    ? new Date(
                                        transfer.transfer_date
                                      ).toLocaleString()
                                    : "-"}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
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

            <FormField label="Manufacturer Code">
              <input
                value={inventoryForm.manufacturer_code}
                onChange={(event) =>
                  setInventoryForm((current) => ({
                    ...current,
                    manufacturer_code: event.target.value,
                  }))
                }
                placeholder="e.g. 10501173600"
                className="input"
              />
            </FormField>

            <FormField label="Pack Size">
              <input
                value={inventoryForm.pack_size}
                onChange={(event) =>
                  setInventoryForm((current) => ({
                    ...current,
                    pack_size: event.target.value,
                  }))
                }
                placeholder="e.g. 20 L or 1 L ? 4"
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

      {showPricingForm && (
        <Modal
          title={
            editingPrice
              ? "Edit Selling Price"
              : "Add Selling Price"
          }
          onClose={() => {
            if (!saving) {
              setShowPricingForm(false);
              setEditingPrice(null);
            }
          }}
        >
          <form
            onSubmit={savePricing}
            className="space-y-5"
          >
            <FormField label="Inventory Item">
              <select
                value={pricingForm.item}
                onChange={(event) =>
                  setPricingForm(
                    (current) => ({
                      ...current,
                      item: event.target.value,
                    })
                  )
                }
                className="input"
              >
                <option value="">
                  Select inventory item
                </option>

                {items.map((item) => (
                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.name} ({item.unit})
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Store Location">
              <select
                value={pricingForm.location}
                onChange={(event) =>
                  setPricingForm(
                    (current) => ({
                      ...current,
                      location: event.target.value,
                    })
                  )
                }
                className="input"
              >
                <option value="">
                  Select store location
                </option>

                {locations
                  .filter(
                    (location) =>
                      location.is_active
                  )
                  .map((location) => (
                    <option
                      key={location.id}
                      value={location.id}
                    >
                      {location.name} ({location.code})
                    </option>
                  ))}
              </select>
            </FormField>

            <FormField label="Selling Price (KES)">
              <input
                type="number"
                min="0"
                step="0.01"
                value={pricingForm.selling_price}
                onChange={(event) =>
                  setPricingForm(
                    (current) => ({
                      ...current,
                      selling_price:
                        event.target.value,
                    })
                  )
                }
                placeholder="e.g. 50.00"
                className="input"
              />
            </FormField>

            <FormField label="Effective To">
              <input
                type="date"
                value={pricingForm.effective_to}
                onChange={(event) =>
                  setPricingForm(
                    (current) => ({
                      ...current,
                      effective_to:
                        event.target.value,
                    })
                  )
                }
                className="input"
              />

              <p className="mt-1 text-xs text-gray-500">
                Leave blank if this price has no
                planned expiry date.
              </p>
            </FormField>

            <label className="flex items-center gap-3 rounded-lg border border-gray-200 p-3">
              <input
                type="checkbox"
                checked={pricingForm.is_active}
                onChange={(event) =>
                  setPricingForm(
                    (current) => ({
                      ...current,
                      is_active:
                        event.target.checked,
                    })
                  )
                }
                className="h-4 w-4"
              />

              <span className="text-sm font-medium text-gray-700">
                Price is active
              </span>
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowPricingForm(false);
                  setEditingPrice(null);
                }}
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
                  : editingPrice
                    ? "Save Changes"
                    : "Create Price"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showConvertPOForm &&
        convertingRequisition && (
          <Modal
            title={`Convert ${convertingRequisition.requisition_no} to Purchase Order`}
            wide
            onClose={() => {
              if (!saving) {
                setShowConvertPOForm(false);
                setConvertingRequisition(null);
              }
            }}
          >
            <form
              onSubmit={convertRequisitionToPO}
              className="space-y-5"
            >
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <p className="text-sm text-blue-900">
                  This will create a draft purchase order
                  using the approved requisition quantities.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField label="Order Number">
                  <input
                    value={convertPOForm.order_no}
                    onChange={(event) =>
                      setConvertPOForm(
                        (current) => ({
                          ...current,
                          order_no:
                            event.target.value,
                        })
                      )
                    }
                    className="input"
                    placeholder="e.g. PO-2026-001"
                  />
                </FormField>

                <FormField label="Supplier">
                  <select
                    value={convertPOForm.supplier}
                    onChange={(event) =>
                      setConvertPOForm(
                        (current) => ({
                          ...current,
                          supplier:
                            event.target.value,
                        })
                      )
                    }
                    className="input"
                    disabled={suppliers.length === 0}
                  >
                    <option value="">
                      {suppliers.length === 0
                        ? "No suppliers configured"
                        : "Select supplier"}
                    </option>

                    {suppliers
                      .filter(
                        (supplier) =>
                          supplier.is_active
                      )
                      .map((supplier) => (
                        <option
                          key={supplier.id}
                          value={supplier.id}
                        >
                          {supplier.name} (
                          {supplier.supplier_code})
                        </option>
                      ))}
                  </select>
                </FormField>
              </div>

              <div>
                <div className="mb-3">
                  <h3 className="font-semibold text-gray-900">
                    Approved Requisition Items
                  </h3>

                  <p className="text-xs text-gray-500">
                    Quantities come from the approved
                    requisition. Enter the purchase price
                    for each item.
                  </p>
                </div>

                <div className="space-y-3">
                  {convertPOItems.map(
                    (item, index) => (
                      <div
                        key={item.requisition_item}
                        className="grid grid-cols-1 gap-3 rounded-lg border border-gray-200 p-3 md:grid-cols-[2fr_1fr_1fr]"
                      >
                        <div>
                          <p className="font-medium text-gray-900">
                            {item.item_name}
                          </p>

                          <p className="text-xs text-gray-500">
                            Approved requisition item #
                            {item.requisition_item}
                          </p>
                        </div>

                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(event) =>
                            setConvertPOItems(
                              (current) =>
                                current.map(
                                  (currentItem, currentIndex) =>
                                    currentIndex === index
                                      ? {
                                          ...currentItem,
                                          quantity:
                                            event.target.value,
                                        }
                                      : currentItem
                                )
                            )
                          }
                          className="input"
                          placeholder="Quantity"
                        />

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unit_price}
                          onChange={(event) =>
                            setConvertPOItems(
                              (current) =>
                                current.map(
                                  (currentItem, currentIndex) =>
                                    currentIndex === index
                                      ? {
                                          ...currentItem,
                                          unit_price:
                                            event.target.value,
                                        }
                                      : currentItem
                                )
                            )
                          }
                          className="input"
                          placeholder="Unit price"
                        />
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t pt-5">
                <button
                  type="button"
                  onClick={() =>
                    setShowConvertPOForm(false)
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
                    convertPOItems.length === 0 ||
                    suppliers.filter(
                      (supplier) =>
                        supplier.is_active
                    ).length === 0
                  }
                  className="rounded-lg bg-purple-600 px-5 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
                >
                  {saving
                    ? "Converting..."
                    : "Convert to Purchase Order"}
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
                <select
                  value={poForm.supplier}
                  onChange={(event) =>
                    setPoForm((current) => ({
                      ...current,
                      supplier: event.target.value,
                    }))
                  }
                  className="input"
                  disabled={suppliers.length === 0}
                >
                  <option value="">
                    {suppliers.length === 0
                      ? "No suppliers configured"
                      : "Select supplier"}
                  </option>
                  {suppliers
                    .filter((supplier) => supplier.is_active)
                    .map((supplier) => (
                      <option
                        key={supplier.id}
                        value={supplier.id}
                      >
                        {supplier.name} ({supplier.supplier_code})
                      </option>
                    ))}
                </select>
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

      {showRequisitionForm && (
        <Modal
          title="Create Purchase Requisition"
          wide
          onClose={() => {
            if (!saving) {
              setShowRequisitionForm(false);
            }
          }}
        >
          <form
            onSubmit={savePurchaseRequisition}
            className="space-y-6"
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Requisition Number
                </label>

                <input
                  value={requisitionForm.requisition_no}
                  onChange={(event) =>
                    setRequisitionForm((current) => ({
                      ...current,
                      requisition_no:
                        event.target.value,
                    }))
                  }
                  placeholder="e.g. REQ-2026-001"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Department
                </label>

                <select
                  value={requisitionForm.department}
                  onChange={(event) =>
                    setRequisitionForm((current) => ({
                      ...current,
                      department:
                        event.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">
                    Select department
                  </option>

                  {departments.map((department) => (
                    <option
                      key={department.id}
                      value={department.id}
                    >
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Priority
                </label>

                <select
                  value={requisitionForm.priority}
                  onChange={(event) =>
                    setRequisitionForm((current) => ({
                      ...current,
                      priority:
                        event.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="low">
                    Low
                  </option>
                  <option value="normal">
                    Normal
                  </option>
                  <option value="high">
                    High
                  </option>
                  <option value="urgent">
                    Urgent
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Requested By
                </label>

                <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600">
                  Current authenticated user
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">
                Justification
              </label>

              <textarea
                value={requisitionForm.justification}
                onChange={(event) =>
                  setRequisitionForm((current) => ({
                    ...current,
                    justification:
                      event.target.value,
                  }))
                }
                rows={3}
                placeholder="Explain why these items are required."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    Requested Items
                  </h3>

                  <p className="text-xs text-gray-500">
                    Add each inventory item once with the
                    required quantity.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setRequisitionItems((current) => [
                      ...current,
                      {
                        item: "",
                        quantity_requested: "1",
                        notes: "",
                      },
                    ])
                  }
                  className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                >
                  + Add Item
                </button>
              </div>

              <div className="space-y-3">
                {requisitionItems.map(
                  (entry, index) => (
                    <div
                      key={index}
                      className="rounded-lg border border-gray-200 bg-gray-50 p-4"
                    >
                      <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_140px_minmax(0,2fr)_auto] md:items-end">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-gray-600">
                            Inventory Item
                          </label>

                          <select
                            value={entry.item}
                            onChange={(event) =>
                              setRequisitionItems(
                                (current) =>
                                  current.map(
                                    (
                                      currentEntry,
                                      currentIndex
                                    ) =>
                                      currentIndex ===
                                      index
                                        ? {
                                            ...currentEntry,
                                            item: event
                                              .target
                                              .value,
                                          }
                                        : currentEntry
                                  )
                              )
                            }
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                          >
                            <option value="">
                              Select inventory item
                            </option>

                            {items.map((inventoryItem) => (
                              <option
                                key={inventoryItem.id}
                                value={inventoryItem.id}
                              >
                                {inventoryItem.name}{" "}
                                {inventoryItem.unit
                                  ? `(${inventoryItem.unit})`
                                  : ""}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-gray-600">
                            Quantity
                          </label>

                          <input
                            type="number"
                            min="1"
                            value={
                              entry.quantity_requested
                            }
                            onChange={(event) =>
                              setRequisitionItems(
                                (current) =>
                                  current.map(
                                    (
                                      currentEntry,
                                      currentIndex
                                    ) =>
                                      currentIndex ===
                                      index
                                        ? {
                                            ...currentEntry,
                                            quantity_requested:
                                              event
                                                .target
                                                .value,
                                          }
                                        : currentEntry
                                  )
                              )
                            }
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-gray-600">
                            Notes
                          </label>

                          <input
                            value={entry.notes}
                            onChange={(event) =>
                              setRequisitionItems(
                                (current) =>
                                  current.map(
                                    (
                                      currentEntry,
                                      currentIndex
                                    ) =>
                                      currentIndex ===
                                      index
                                        ? {
                                            ...currentEntry,
                                            notes: event
                                              .target
                                              .value,
                                          }
                                        : currentEntry
                                  )
                              )
                            }
                            placeholder="Optional"
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setRequisitionItems(
                              (current) =>
                                current.length === 1
                                  ? current
                                  : current.filter(
                                      (
                                        _,
                                        currentIndex
                                      ) =>
                                        currentIndex !==
                                        index
                                    )
                            )
                          }
                          disabled={
                            requisitionItems.length === 1
                          }
                          className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <button
                type="button"
                onClick={() =>
                  setShowRequisitionForm(false)
                }
                disabled={saving}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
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
                  : "Create Requisition"}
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
  suppliers,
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
  suppliers: Supplier[];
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
                      {suppliers.find(
                        (s: Supplier) => s.id === order.supplier
                      )?.name ?? "---"}
                    </p>

                    <p className="text-xs text-gray-400">
                      {order.ordered_by_name ||
                        (order.ordered_by
                          ? `User #${order.ordered_by}`
                          : "-")}{" "}
                      --{" "}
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
                      `${getItemName(item.item) || `Item #${item.item}`} -- ${item.quantity_received}`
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
                      `${getItemName(item.item) || `Item #${item.item}`} -- ${item.quantity_issued}`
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
                `${formatStatus(entry.transaction_type)} -- ${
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
              {item.actor} --{" "}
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
            --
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
