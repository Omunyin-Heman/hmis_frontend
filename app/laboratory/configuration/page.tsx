"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth, getCurrentUser } from "@/app/lib/api";
import AnalyzerConfiguration from "./AnalyzerConfiguration";

type Row = Record<string, unknown>;

type TariffDraft = {
  payer_mode: "legacy" | "insurance";
  test: string;
  payer_category: string;
  payer_name: string;
  provider: string;
  plan: string;
  price: string;
  effective_from: string;
  effective_to: string;
  is_active: boolean;
};
type CatalogueDraft = {
  name: string;
  code: string;
  category: string;
  specimen_type: string;
  normal_range: string;
  unit: string;
  price: string;
};

type ParameterDraft = {
  test: string;
  name: string;
  code: string;
  unit: string;
  display_order: string;
  required_for_verification: boolean;
  result_type: "text" | "numeric" | "qualitative" | "choice";
  allowed_values_text: string;
};

type RangeDraft = {
  parameter: string;
  analyzer_parameter_mapping: string;
  sex: "M" | "F" | "O" | "A";
  min_age_years: string;
  max_age_years: string;
  min_value: string;
  max_value: string;
  critical_low: string;
  critical_high: string;
  display_range: string;
  unit: string;
  notes: string;
};

type Section = "catalogue" | "parameters" | "ranges" | "tariffs" | "stock" | "requests" | "analyzers";

const sections: { id: Section; label: string; endpoint: string }[] = [
  { id: "catalogue", label: "Test catalogue", endpoint: "/laboratory/tests/" },
  { id: "parameters", label: "Parameters", endpoint: "/laboratory/parameters/" },
  { id: "ranges", label: "Reference ranges", endpoint: "/laboratory/reference-ranges/" },
  { id: "tariffs", label: "Payer tariffs", endpoint: "/laboratory/tariffs/" },
  { id: "stock", label: "Reagent Stock", endpoint: "/laboratory/stock/" },
  { id: "requests", label: "Reagent Requests", endpoint: "/laboratory/reagent-requests/" },
  { id: "analyzers", label: "Analyzers", endpoint: "/laboratory/analyzers/" },
];

function display(value: unknown): string {
  if (value === null || value === undefined || value === "") return "\u2014";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function extractRows(payload: unknown): Row[] {
  if (Array.isArray(payload)) return payload as Row[];

  if (payload && typeof payload === "object") {
    const data = payload as Record<string, unknown>;
    if (Array.isArray(data.results)) return data.results as Row[];
    if (Array.isArray(data.data)) return data.data as Row[];
  }

  return [];
}

function getColumns(rows: Row[]): string[] {
  const preferred = [
    "id", "name", "code", "category", "specimen_type", "price",
    "test_name", "test", "parameter_name", "parameter",
    "analyzer_name", "analyzer_parameter_code",
    "sex", "min_age_years", "max_age_years",
    "min_value", "max_value", "critical_low", "critical_high",
    "display_range", "unit", "notes", "approved_at", "approved_by",
    "payer_category_display", "payer_category", "payer_name",
    "effective_from", "effective_to", "is_approved", "is_active",
    "active", "required_for_verification",
  ];

  const available = new Set(rows.flatMap((row) => Object.keys(row)));
  return preferred.filter((key) => available.has(key));
}

export default function LaboratoryConfigurationPage() {
  const [active, setActive] = useState<Section>("catalogue");
  const [rowsBySection, setRowsBySection] = useState<Record<Section, Row[]>>({
    catalogue: [],
    parameters: [],
    ranges: [],
    tariffs: [],
    stock: [],
    requests: [],
    analyzers: [],
  });
  const [errors, setErrors] = useState<Partial<Record<Section, string>>>({});
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [catalogueDraft, setCatalogueDraft] = useState<CatalogueDraft>({
    name: "",
    code: "",
    category: "",
    specimen_type: "",
    normal_range: "",
    unit: "",
    price: "0",
  });
  const [editingCatalogueId, setEditingCatalogueId] = useState<string | number | null>(null);
  const [showCatalogueForm, setShowCatalogueForm] = useState(false);
  const [savingCatalogue, setSavingCatalogue] = useState(false);
  const [catalogueMessage, setCatalogueMessage] = useState("");
  const [parameterDraft, setParameterDraft] = useState<ParameterDraft>({
    test: "",
    name: "",
    code: "",
    unit: "",
    display_order: "0",
    required_for_verification: false,
    result_type: "text",
    allowed_values_text: "",
  });
  const [editingParameterId, setEditingParameterId] = useState<string | number | null>(null);
  const [showParameterForm, setShowParameterForm] = useState(false);
  const [savingParameter, setSavingParameter] = useState(false);
  const [parameterMessage, setParameterMessage] = useState("");
  const [tariffSearch, setTariffSearch] = useState("");
  const [tariffCategory, setTariffCategory] = useState("all");
  const [tariffStatus, setTariffStatus] = useState("all");
  const [currentRole, setCurrentRole] = useState("");
  const canManageParameters = currentRole === "lab";
  const canManageTariffs = currentRole === "admin" || currentRole === "finance";
  const canManageCatalogue = currentRole === "lab";
  const canManageRanges = currentRole === "lab";
  const canApproveRanges = currentRole === "admin";
  const [analyzerParameterMappings, setAnalyzerParameterMappings] = useState<Row[]>([]);
  const [analyzerTestMappings, setAnalyzerTestMappings] = useState<Row[]>([]);
  const [mappingLoadError, setMappingLoadError] = useState("");

  const [rangeDraft, setRangeDraft] = useState<RangeDraft>({
    parameter: "",
    analyzer_parameter_mapping: "",
    sex: "A",
    min_age_years: "",
    max_age_years: "",
    min_value: "",
    max_value: "",
    critical_low: "",
    critical_high: "",
    display_range: "",
    unit: "",
    notes: "",
  });
  const [editingRangeId, setEditingRangeId] = useState<string | null>(null);
  const [showRangeForm, setShowRangeForm] = useState(false);
  const [savingRange, setSavingRange] = useState(false);
  const [approvingRangeId, setApprovingRangeId] = useState<string | null>(null);
  const [rangeMessage, setRangeMessage] = useState("");
  const [editingTariffId, setEditingTariffId] = useState<string | number | null>(null);
  const [showTariffForm, setShowTariffForm] = useState(false);
  const [savingTariff, setSavingTariff] = useState(false);
  const [tariffMessage, setTariffMessage] = useState("");
  const [insuranceProviders, setInsuranceProviders] = useState<Row[]>([]);
  const [insurancePlans, setInsurancePlans] = useState<Row[]>([]);
  const [insuranceOptionsError, setInsuranceOptionsError] = useState("");
  const [tariffDraft, setTariffDraft] = useState<TariffDraft>({
    payer_mode: "legacy",
    test: "",
    payer_category: "private_cash",
    payer_name: "",
    provider: "",
    plan: "",
    price: "",
    effective_from: "",
    effective_to: "",
    is_active: true,

  });

  const [reagentItems, setReagentItems] = useState<Row[]>([]);
  const [reagentDestinations, setReagentDestinations] = useState<Row[]>([]);
  const [requestOptionsLoading, setRequestOptionsLoading] = useState(false);
  const [savingRequest, setSavingRequest] = useState(false);
  const [requestMessage, setRequestMessage] = useState("");
  const [requestMessageKind, setRequestMessageKind] = useState<"success" | "error">("error");
  const [requestDraft, setRequestDraft] = useState({ item: "", quantity: "1", destination_location: "", notes: "" });

  const [savingConsumption, setSavingConsumption] = useState(false);
  const [consumptionMessage, setConsumptionMessage] = useState("");
  const [consumptionMessageKind, setConsumptionMessageKind] = useState<"success" | "error">("error");
  const [consumptionDraft, setConsumptionDraft] = useState({
    item: "",
    location: "",
    quantity: "1",
    notes: "",
  });
  const [consumptionAttempt, setConsumptionAttempt] = useState<{
    signature: string;
    key: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      const outcomes = await Promise.all(
        sections.map(async (section) => {
          // Requests are submitted through the form; do not fetch the request list here because list permissions differ by role.
          if (section.id === "requests") {
            return { id: section.id, rows: [], error: "" };
          }
          try {
            const payload: unknown = await fetchWithAuth(section.endpoint);
            return {
              id: section.id,
              rows: extractRows(payload),
              error: "",
            };
          } catch (error) {
            return {
              id: section.id,
              rows: [],
              error: error instanceof Error
                ? error.message
                : "Unable to load data.",
            };
          }
        }),
      );

      if (cancelled) return;

      const nextRows: Record<Section, Row[]> = {
        catalogue: [],
        parameters: [],
        ranges: [],
        tariffs: [],
        stock: [],
        requests: [],
    analyzers: [],
      };
      const nextErrors: Partial<Record<Section, string>> = {};

      for (const outcome of outcomes) {
        nextRows[outcome.id] = outcome.rows;
        if (outcome.error) nextErrors[outcome.id] = outcome.error;
      }

      setRowsBySection(nextRows);
      setErrors(nextErrors);
      setLoading(false);
    };

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  useEffect(() => {
    let cancelled = false;

    const loadAnalyzerMappings = async () => {
      try {
        const [parameterPayload, testPayload] = await Promise.all([
          fetchWithAuth("/laboratory/analyzer-parameter-mappings/"),
          fetchWithAuth("/laboratory/analyzer-test-mappings/"),
        ]);

        if (cancelled) return;

        setAnalyzerParameterMappings(extractRows(parameterPayload));
        setAnalyzerTestMappings(extractRows(testPayload));
        setMappingLoadError("");
      } catch (error) {
        if (cancelled) return;
        setAnalyzerParameterMappings([]);
        setAnalyzerTestMappings([]);
        setMappingLoadError(
          error instanceof Error ? error.message : "Unable to load analyzer parameter mappings."
        );
      }
    };

    void loadAnalyzerMappings();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  useEffect(() => {
    let cancelled = false;

    getCurrentUser()
      .then((payload: unknown) => {
        if (cancelled || !payload || typeof payload !== "object") return;
        const outer = payload as Record<string, unknown>;
        const user =
          outer.user && typeof outer.user === "object"
            ? (outer.user as Record<string, unknown>)
            : outer;
        setCurrentRole(String(user.role ?? "").toLowerCase());
      })
      .catch(() => {
        if (!cancelled) setCurrentRole("");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if ((active !== "requests" && active !== "stock") || currentRole !== "lab") return;
    let cancelled = false;
    fetchWithAuth("/laboratory/reagent-request-options/")
      .then((payload: unknown) => {
        if (cancelled || !payload || typeof payload !== "object") return;
        const data = payload as Record<string, unknown>;
        setReagentItems(Array.isArray(data.items) ? data.items as Row[] : []);
        setReagentDestinations(Array.isArray(data.destinations) ? data.destinations as Row[] : []);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setReagentItems([]);
        setReagentDestinations([]);
        const message = error instanceof Error ? error.message : "Unable to load reagent options.";
        setRequestMessage(message);
        setRequestMessageKind("error");
        setConsumptionMessage(message);
        setConsumptionMessageKind("error");
      })
      .finally(() => { if (!cancelled) setRequestOptionsLoading(false); });
    return () => { cancelled = true; };
  }, [active, currentRole]);

  const submitReagentRequest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (currentRole !== "lab" || savingRequest) return;
    const item = Number(requestDraft.item);
    const quantity = Number(requestDraft.quantity);
    const destination = Number(requestDraft.destination_location);
    if (!Number.isInteger(item) || item <= 0 || !Number.isInteger(destination) || destination <= 0 || !Number.isFinite(quantity) || quantity <= 0) {
      setRequestMessage("Select a reagent and destination, and enter a quantity greater than zero.");
      setRequestMessageKind("error"); return;
    }
    setSavingRequest(true); setRequestMessage("");
    try {
      await fetchWithAuth("/laboratory/reagent-requests/", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item, quantity, destination_location: destination, notes: requestDraft.notes.trim() }),
      });
      setRequestDraft({ item: "", quantity: "1", destination_location: "", notes: "" });
      setRequestMessage("Reagent request submitted successfully.");
      setRequestMessageKind("success");
      setRefreshKey((value) => value + 1);
    } catch (error) {
      setRequestMessage(error instanceof Error ? error.message : "Unable to submit reagent request.");
      setRequestMessageKind("error");
    } finally { setSavingRequest(false); }
  };

  const submitReagentConsumption = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (currentRole !== "lab" || savingConsumption) return;

    const itemId = Number(consumptionDraft.item);
    const locationId = Number(consumptionDraft.location);
    const quantity = Number(consumptionDraft.quantity);
    const notes = consumptionDraft.notes.trim();

    if (
      !Number.isInteger(itemId) || itemId <= 0 ||
      !Number.isInteger(locationId) || locationId <= 0 ||
      !Number.isInteger(quantity) || quantity <= 0 ||
      notes.length > 255
    ) {
      setConsumptionMessage("Select a reagent and Laboratory location, then enter a positive whole-number quantity.");
      setConsumptionMessageKind("error");
      return;
    }

    const selectedItem = rowsBySection.stock.find(
      (row) => String(row.item_id) === String(itemId)
    );
    const selectedLocation = reagentDestinations.find(
      (row) => String(row.id) === String(locationId)
    );
    const locationName = String(selectedLocation?.name ?? "").trim();

    const batches: Row[] = Array.isArray(selectedItem?.batches)
      ? selectedItem.batches.filter(
          (batch): batch is Row =>
            Boolean(batch) && typeof batch === "object" && !Array.isArray(batch)
        )
      : [];

    const now = new Date();
    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");

    const availableAtLocation = batches.reduce((total, batch) => {
      const expiry = String(batch.expiry_date ?? "").trim();
      const status = String(batch.expiry_status ?? "").toLowerCase();
      const batchLocationId = Number(batch.location_id);
      const batchQuantity = Number(batch.quantity_available);

      if (
        batchLocationId !== locationId ||
        !expiry ||
        expiry < today ||
        status === "expired" ||
        status === "unknown" ||
        !Number.isFinite(batchQuantity) ||
        batchQuantity <= 0
      ) {
        return total;
      }

      return total + batchQuantity;
    }, 0);

    if (quantity > availableAtLocation) {
      setConsumptionMessage(
        `Only ${availableAtLocation} usable unit(s) are currently shown at this Laboratory location. Refresh stock before retrying if stock has changed.`
      );
      setConsumptionMessageKind("error");
      return;
    }

    const payload = {
      item_id: itemId,
      location_id: locationId,
      quantity,
      notes,
    };
    const signature = JSON.stringify(payload);

    if (!globalThis.crypto?.randomUUID) {
      setConsumptionMessage("This browser cannot generate a secure request key. Use a modern browser and try again.");
      setConsumptionMessageKind("error");
      return;
    }

    // Retain the same key for an unchanged retry after an uncertain network result.
    const key =
      consumptionAttempt?.signature === signature
        ? consumptionAttempt.key
        : globalThis.crypto.randomUUID();

    setConsumptionAttempt({ signature, key });
    setSavingConsumption(true);
    setConsumptionMessage("");

    try {
      const result = await fetchWithAuth("/laboratory/reagent-consumptions/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, idempotency_key: key }),
      });

      const response = result && typeof result === "object"
        ? result as Record<string, unknown>
        : {};

      setConsumptionAttempt(null);
      setConsumptionDraft({
        item: "",
        location: "",
        quantity: "1",
        notes: "",
      });
      setConsumptionMessage(
        response.replayed === true
          ? "This consumption request was already recorded. No duplicate stock deduction was made."
          : "Reagent consumption recorded successfully. Supply Chain stock and ledger were updated."
      );
      setConsumptionMessageKind("success");
      setRefreshKey((value) => value + 1);
    } catch (error) {
      // Keep the attempt key so the user can safely retry the identical request.
      setConsumptionMessage(
        error instanceof Error
          ? error.message
          : "Unable to confirm reagent consumption. Retry the unchanged request to avoid a duplicate deduction."
      );
      setConsumptionMessageKind("error");
    } finally {
      setSavingConsumption(false);
    }
  };

  useEffect(() => {
  let cancelled = false;

  const loadInsuranceOptions = async () => {
    try {
      const [providerData, planData] = await Promise.all([
        fetchWithAuth("/insurance/providers/"),
        fetchWithAuth("/insurance/plans/"),
      ]);

      if (cancelled) return;

      setInsuranceProviders(
        extractRows(providerData).filter((row) => row.is_active !== false)
      );

      setInsurancePlans(
        extractRows(planData).filter((row) => row.is_active !== false)
      );

      setInsuranceOptionsError("");
    } catch (error) {
      if (!cancelled) {
        setInsuranceOptionsError(
          error instanceof Error
            ? error.message
            : "Unable to load insurance providers and plans."
        );
      }
    }
  };

  loadInsuranceOptions();

  return () => {
    cancelled = true;
  };
}, []);

  const resetTariffForm = () => {
    setEditingTariffId(null);
    setTariffDraft({
      payer_mode: "legacy",
      test: "",
      payer_category: "private_cash",
      payer_name: "",
      provider: "",
      plan: "",
      price: "",
      effective_from: "",
      effective_to: "",
      is_active: true,
    });
    setTariffMessage("");
  };

  const editTariff = (row: Row) => {
    setEditingTariffId(String(row.id ?? ""));
    setTariffDraft({
      payer_mode: row.provider && row.plan ? "insurance" : "legacy",
      test: String(row.test ?? ""),
      payer_category: String(row.payer_category ?? "private_cash"),
      payer_name: String(row.payer_name ?? ""),
      provider: String(row.provider ?? ""),
      plan: String(row.plan ?? ""),
      price: String(row.price ?? ""),
      effective_from: String(row.effective_from ?? "").slice(0, 10),
      effective_to: String(row.effective_to ?? "").slice(0, 10),
      is_active: row.is_active !== false,
    });
    setTariffMessage("");
    setShowTariffForm(true);
  };

  const submitTariff = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canManageTariffs || savingTariff) return;

    const price = Number(tariffDraft.price);
    if (tariffDraft.price.trim() === "" || !Number.isFinite(price) || price < 0) {
      setTariffMessage("Enter a valid non-negative price. Confirm the approved facility price before saving.");
      return;
    }

    const payload = {
      test: Number(tariffDraft.test),
      payer_category:
        tariffDraft.payer_mode === "legacy"
          ? tariffDraft.payer_category
          : null,
      payer_name:
        tariffDraft.payer_mode === "legacy"
          ? tariffDraft.payer_name.trim()
          : "",
      provider:
        tariffDraft.payer_mode === "insurance"
          ? Number(tariffDraft.provider)
          : null,
      plan:
        tariffDraft.payer_mode === "insurance"
          ? Number(tariffDraft.plan)
          : null,
      price: tariffDraft.price,
      effective_from: tariffDraft.effective_from || null,
      effective_to: tariffDraft.effective_to || null,
      is_active: tariffDraft.is_active,
    };

    if (!Number.isInteger(payload.test) || payload.test <= 0) {
      setTariffMessage("Select a laboratory test from the catalogue.");
      return;
    }

    if (
      tariffDraft.payer_mode === "insurance" &&
      (
        !tariffDraft.provider ||
        !tariffDraft.plan ||
        !Number.isInteger(Number(tariffDraft.provider)) ||
        !Number.isInteger(Number(tariffDraft.plan))
      )
    ) {
      setTariffMessage("Select an insurance provider and cover plan.");
      return;
    }

    setSavingTariff(true);
    setTariffMessage("");
    try {
      const endpoint = editingTariffId === null
        ? "/laboratory/tariffs/"
        : `/laboratory/tariffs/${editingTariffId}/`;

      await fetchWithAuth(endpoint, {
        method: editingTariffId === null ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setShowTariffForm(false);
      resetTariffForm();
      setRefreshKey((value) => value + 1);
    } catch (error) {
      setTariffMessage(
        error instanceof Error ? error.message : "Unable to save tariff. No success was reported."
      );
    } finally {
      setSavingTariff(false);
    }
  };

  const deactivateTariff = async (row: Row) => {
    if (!canManageTariffs || row.id === undefined || row.id === null) return;
    if (row.is_active === false) {
      setTariffMessage("This tariff is already inactive.");
      return;
    }
    if (!window.confirm("Deactivate this tariff? Its historical record will be retained.")) return;

    setTariffMessage("");
    try {
      await fetchWithAuth(`/laboratory/tariffs/${row.id}/`, { method: "DELETE" });
      setRefreshKey((value) => value + 1);
    } catch (error) {
      setTariffMessage(
        error instanceof Error ? error.message : "Unable to deactivate tariff."
      );
    }
  };

  const resetRangeForm = () => {
    setEditingRangeId(null);
    setRangeDraft({
      parameter: "",
      analyzer_parameter_mapping: "",
      sex: "A",
      min_age_years: "",
      max_age_years: "",
      min_value: "",
      max_value: "",
      critical_low: "",
      critical_high: "",
      display_range: "",
      unit: "",
      notes: "",
    });
    setRangeMessage("");
  };

  const editRange = (row: Row) => {
    if (!canManageRanges || row.is_approved === true ||
        row.id === undefined || row.id === null) return;

    setEditingRangeId(String(row.id));
    setRangeDraft({
      parameter: String(row.parameter ?? ""),
      analyzer_parameter_mapping: String(row.analyzer_parameter_mapping ?? ""),
      sex: (["M", "F", "O", "A"].includes(String(row.sex))
        ? String(row.sex) : "A") as RangeDraft["sex"],
      min_age_years: row.min_age_years == null ? "" : String(row.min_age_years),
      max_age_years: row.max_age_years == null ? "" : String(row.max_age_years),
      min_value: row.min_value == null ? "" : String(row.min_value),
      max_value: row.max_value == null ? "" : String(row.max_value),
      critical_low: row.critical_low == null ? "" : String(row.critical_low),
      critical_high: row.critical_high == null ? "" : String(row.critical_high),
      display_range: String(row.display_range ?? ""),
      unit: String(row.unit ?? ""),
      notes: String(row.notes ?? ""),
    });
    setRangeMessage("");
    setShowRangeForm(true);
  };

  const submitRange = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canManageRanges || savingRange) return;

    const parameterId = Number(rangeDraft.parameter);
    if (!Number.isSafeInteger(parameterId) || parameterId <= 0) {
      setRangeMessage("Select a laboratory catalogue parameter.");
      return;
    }

    const selectedParameter = rowsBySection.parameters.find(
      (item) => Number(item.id) === parameterId && item.active !== false
    );
    if (!selectedParameter) {
      setRangeMessage("The selected catalogue parameter is unavailable or inactive. Refresh the catalogue.");
      return;
    }

    const mappingValue = rangeDraft.analyzer_parameter_mapping.trim();
    const mappingId = mappingValue === "" ? null : Number(mappingValue);
    let selectedMapping: Row | undefined;

    if (mappingId !== null) {
      if (!Number.isSafeInteger(mappingId) || mappingId <= 0) {
        setRangeMessage("Select a valid analyzer parameter mapping or leave it blank for a facility-wide range.");
        return;
      }

      selectedMapping = analyzerParameterMappings.find(
        (item) => Number(item.id) === mappingId
      );

      if (!selectedMapping || selectedMapping.active === false) {
        setRangeMessage("The selected analyzer parameter mapping is unavailable or inactive. Refresh configuration and select an active mapping.");
        return;
      }

      if (String(selectedMapping.parameter) !== String(parameterId)) {
        setRangeMessage("The analyzer mapping must belong to the selected catalogue parameter.");
        return;
      }
    }

    const numericFields = [
      ["Minimum age", rangeDraft.min_age_years],
      ["Maximum age", rangeDraft.max_age_years],
      ["Minimum value", rangeDraft.min_value],
      ["Maximum value", rangeDraft.max_value],
    ] as const;

    for (const [label, raw] of numericFields) {
      if (raw.trim() !== "" && (!Number.isFinite(Number(raw)) || Number(raw) < 0)) {
        setRangeMessage(`${label} must be a non-negative number or left blank.`);
        return;
      }
    }

    const criticalFields = [
      ["Critical low", rangeDraft.critical_low],
      ["Critical high", rangeDraft.critical_high],
    ] as const;

    for (const [label, raw] of criticalFields) {
      if (raw.trim() !== "" && !Number.isFinite(Number(raw))) {
        setRangeMessage(`${label} must be a finite number or left blank.`);
        return;
      }
    }

    const optionalNumber = (raw: string): number | null =>
      raw.trim() === "" ? null : Number(raw);

    const minAge = optionalNumber(rangeDraft.min_age_years);
    const maxAge = optionalNumber(rangeDraft.max_age_years);
    const minValue = optionalNumber(rangeDraft.min_value);
    const maxValue = optionalNumber(rangeDraft.max_value);

    if (minAge !== null && maxAge !== null && minAge > maxAge) {
      setRangeMessage("Minimum age cannot exceed maximum age.");
      return;
    }
    if (minValue !== null && maxValue !== null && minValue > maxValue) {
      setRangeMessage("Minimum value cannot exceed maximum value.");
      return;
    }

    const criticalLow = optionalNumber(rangeDraft.critical_low);
    const criticalHigh = optionalNumber(rangeDraft.critical_high);

    if (criticalLow !== null && (minValue === null || criticalLow >= minValue)) {
      setRangeMessage("Critical low must be strictly below the configured minimum normal value.");
      return;
    }
    if (criticalHigh !== null && (maxValue === null || criticalHigh <= maxValue)) {
      setRangeMessage("Critical high must be strictly above the configured maximum normal value.");
      return;
    }
    if (criticalLow !== null && criticalHigh !== null && criticalHigh <= criticalLow) {
      setRangeMessage("Critical high must be greater than critical low.");
      return;
    }

    const payload = {
      parameter: parameterId,
      analyzer_parameter_mapping: mappingId,
      sex: rangeDraft.sex,
      min_age_years: minAge,
      max_age_years: maxAge,
      min_value: minValue,
      max_value: maxValue,
      critical_low: criticalLow,
      critical_high: criticalHigh,
      display_range: rangeDraft.display_range.trim(),
      unit: rangeDraft.unit.trim(),
      notes: rangeDraft.notes.trim(),
    };

    setSavingRange(true);
    setRangeMessage("");
    try {
      const endpoint = editingRangeId === null
        ? "/laboratory/reference-ranges/"
        : `/laboratory/reference-ranges/${editingRangeId}/`;

      await fetchWithAuth(endpoint, {
        method: editingRangeId === null ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setShowRangeForm(false);
      resetRangeForm();
      setLoading(true);
      setRefreshKey((value) => value + 1);
    } catch (error) {
      setRangeMessage(
        error instanceof Error ? error.message : "Unable to save the reference-range draft."
      );
    } finally {
      setSavingRange(false);
    }
  };

  const approveRange = async (row: Row) => {
    if (!canApproveRanges || approvingRangeId !== null ||
        row.is_approved === true ||
        row.id === undefined || row.id === null) return;

    if (!window.confirm(
      "Approve this reference range for clinical use? Confirm that the source and applicable patient population have been reviewed."
    )) return;

    setApprovingRangeId(String(row.id));
    setRangeMessage("");
    try {
      await fetchWithAuth(
        `/laboratory/reference-ranges/${row.id}/approve/`,
        { method: "POST" },
      );
      setLoading(true);
      setRefreshKey((value) => value + 1);
    } catch (error) {
      setRangeMessage(
        error instanceof Error ? error.message : "Approval failed. The range was not confirmed as approved."
      );
    } finally {
      setApprovingRangeId(null);
    }
  };

  const resetCatalogueForm = () => {
    setEditingCatalogueId(null);
    setCatalogueDraft({
      name: "",
      code: "",
      category: "",
      specimen_type: "",
      normal_range: "",
      unit: "",
      price: "0",
    });
    setCatalogueMessage("");
  };

  const editCatalogue = (row: Row) => {
    if (!canManageCatalogue) return;
    if (row.id === undefined || row.id === null) return;
    setEditingCatalogueId(String(row.id));
    setCatalogueDraft({
      name: String(row.name ?? ""),
      code: String(row.code ?? ""),
      category: String(row.category ?? ""),
      specimen_type: String(row.specimen_type ?? ""),
      normal_range: String(row.normal_range ?? ""),
      unit: String(row.unit ?? ""),
      price: String(row.price ?? "0"),
    });
    setCatalogueMessage("");
    setShowCatalogueForm(true);
  };

  const submitCatalogue = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canManageCatalogue || savingCatalogue) return;

    const name = catalogueDraft.name.trim();
    const code = catalogueDraft.code.trim();
    const price = Number(catalogueDraft.price);

    if (!name || !code) {
      setCatalogueMessage("Test name and code are required.");
      return;
    }
    if (
      catalogueDraft.price.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setCatalogueMessage("Enter a valid non-negative catalogue price.");
      return;
    }

    const payload = {
      name,
      code,
      category: catalogueDraft.category.trim(),
      specimen_type: catalogueDraft.specimen_type.trim(),
      normal_range: catalogueDraft.normal_range.trim(),
      unit: catalogueDraft.unit.trim(),
      price: catalogueDraft.price,
    };

    setSavingCatalogue(true);
    setCatalogueMessage("");
    try {
      const endpoint = editingCatalogueId === null
        ? "/laboratory/tests/"
        : `/laboratory/tests/${editingCatalogueId}/`;

      await fetchWithAuth(endpoint, {
        method: editingCatalogueId === null ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setShowCatalogueForm(false);
      resetCatalogueForm();
      setLoading(true);
      setRefreshKey((value) => value + 1);
    } catch (error) {
      setCatalogueMessage(
        error instanceof Error ? error.message : "Unable to save catalogue test."
      );
    } finally {
      setSavingCatalogue(false);
    }
  };

  const deactivateCatalogueTest = async (row: Row) => {
    if (!canManageCatalogue) return;
    if (row.id === undefined || row.id === null) return;
    if (row.is_active === false) {
      setCatalogueMessage("This test is already inactive.");
      return;
    }
    if (!window.confirm(
      "Retire this test? Historical orders will be retained. New orders should not use it."
    )) return;

    setCatalogueMessage("");
    try {
      await fetchWithAuth(`/laboratory/tests/${row.id}/`, { method: "DELETE" });
      setLoading(true);
      setRefreshKey((value) => value + 1);
    } catch (error) {
      setCatalogueMessage(
        error instanceof Error ? error.message : "Unable to retire catalogue test."
      );
    }
  };

  const resetParameterForm = () => {
    setEditingParameterId(null);
    setParameterDraft({
      test: "",
      name: "",
      code: "",
      unit: "",
      display_order: "0",
      required_for_verification: false,
    result_type: "text",
    allowed_values_text: "",
    });
    setParameterMessage("");
  };

  const editParameter = (row: Row) => {
    if (!canManageParameters || row.id === undefined || row.id === null) return;

    setEditingParameterId(String(row.id));
    setParameterDraft({
      test: String(row.test ?? ""),
      name: String(row.name ?? ""),
      code: String(row.code ?? ""),
      unit: String(row.unit ?? ""),
      display_order: String(row.display_order ?? "0"),
      required_for_verification: row.required_for_verification === true,
      result_type: (["text", "numeric", "qualitative", "choice"].includes(String(row.result_type ?? ""))
        ? String(row.result_type)
        : "text") as ParameterDraft["result_type"],
      allowed_values_text: Array.isArray(row.allowed_values)
        ? row.allowed_values.map((value) => String(value)).join("\n")
        : "",
    });
    setParameterMessage("");
    setShowParameterForm(true);
  };

  const submitParameter = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canManageParameters || savingParameter) return;

    const name = parameterDraft.name.trim();
    const code = parameterDraft.code.trim();
    const testId = Number(parameterDraft.test);
    const displayOrder = Number(parameterDraft.display_order);

    if (!name || !parameterDraft.test || !Number.isSafeInteger(testId) || testId <= 0) {
      setParameterMessage("Select a test and enter a parameter name.");
      return;
    }

    if (
      parameterDraft.display_order.trim() === "" ||
      !Number.isSafeInteger(displayOrder) ||
      displayOrder < 0
    ) {
      setParameterMessage("Display order must be a non-negative whole number.");
      return;
    }

    const resultType = parameterDraft.result_type;
    const allowedValues =
      resultType === "qualitative" || resultType === "choice"
        ? parameterDraft.allowed_values_text
            .split(/[,\r\n]+/)
            .map((value) => value.trim())
            .filter(Boolean)
        : [];

    if (
      (resultType === "qualitative" || resultType === "choice") &&
      allowedValues.length < 2
    ) {
      setParameterMessage(
        "Enter at least two allowed values, separated by commas or new lines."
      );
      return;
    }

    if (
      new Set(allowedValues.map((value) => value.toLowerCase())).size !==
      allowedValues.length
    ) {
      setParameterMessage("Allowed values must not contain duplicates.");
      return;
    }

    const payload = {
      test: testId,
      name,
      code,
      unit: parameterDraft.unit.trim(),
      display_order: displayOrder,
      required_for_verification: parameterDraft.required_for_verification,
      result_type: resultType,
      allowed_values: allowedValues,
    };

    setSavingParameter(true);
    setParameterMessage("");

    try {
      const endpoint = editingParameterId === null
        ? "/laboratory/parameters/"
        : `/laboratory/parameters/${editingParameterId}/`;

      await fetchWithAuth(endpoint, {
        method: editingParameterId === null ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setShowParameterForm(false);
      resetParameterForm();
      setLoading(true);
      setRefreshKey((value) => value + 1);
    } catch (error) {
      setParameterMessage(
        error instanceof Error ? error.message : "Unable to save laboratory parameter."
      );
    } finally {
      setSavingParameter(false);
    }
  };

  const deactivateParameter = async (row: Row) => {
    if (!canManageParameters || row.id === undefined || row.id === null) return;

    if (row.active === false) {
      setParameterMessage("This parameter is already inactive.");
      return;
    }

    if (!window.confirm(
      "Deactivate this parameter? Historical references will be retained. Existing clinical results will not be changed."
    )) return;

    setParameterMessage("");

    try {
      await fetchWithAuth(`/laboratory/parameters/${row.id}/`, {
        method: "DELETE",
      });
      setLoading(true);
      setRefreshKey((value) => value + 1);
    } catch (error) {
      setParameterMessage(
        error instanceof Error ? error.message : "Unable to deactivate laboratory parameter."
      );
    }
  };

  const selectedConsumptionItem = reagentItems.find(
    (item) => String(item.id) === consumptionDraft.item
  );
  const selectedConsumptionLocation = reagentDestinations.find(
    (location) => String(location.id) === consumptionDraft.location
  );
  const selectedConsumptionStock = rowsBySection.stock.find(
    (row) => String(row.item_id) === consumptionDraft.item
  );
  const selectedConsumptionBatches: Row[] = Array.isArray(selectedConsumptionStock?.batches)
    ? selectedConsumptionStock.batches.filter(
        (batch): batch is Row =>
          Boolean(batch) && typeof batch === "object" && !Array.isArray(batch)
      )
    : [];
  const stockTodayDate = new Date();
  const stockToday = [
    stockTodayDate.getFullYear(),
    String(stockTodayDate.getMonth() + 1).padStart(2, "0"),
    String(stockTodayDate.getDate()).padStart(2, "0"),
  ].join("-");
  const selectedLocationUsable = selectedConsumptionBatches.reduce((total, batch) => {
    const expiry = String(batch.expiry_date ?? "").trim();
    const status = String(batch.expiry_status ?? "").toLowerCase();
    const batchLocationId = Number(batch.location_id);
    const quantity = Number(batch.quantity_available);

    if (
      batchLocationId !== Number(selectedConsumptionLocation?.id) ||
      !expiry ||
      expiry < stockToday ||
      status === "expired" ||
      status === "unknown" ||
      !Number.isFinite(quantity) ||
      quantity <= 0
    ) {
      return total;
    }

    return total + quantity;
  }, 0);

  const current = sections.find((section) => section.id === active)!;
  const rows = rowsBySection[active];

  const visibleRows =
    active !== "tariffs"
      ? rows
      : rows.filter((row) => {
          const search = tariffSearch.trim().toLocaleLowerCase();
          const searchableText = [
            row.test_name,
            row.test_code,
            row.test,
            row.payer_name,
            row.payer_category_display,
            row.payer_category,
          ]
            .map((value) => String(value ?? ""))
            .join(" ")
            .toLocaleLowerCase();

          const matchesSearch =
            !search || searchableText.includes(search);
          const matchesCategory =
            tariffCategory === "all" ||
            String(row.payer_category ?? "") === tariffCategory;
          const isActive =
            row.is_active === true ||
            String(row.is_active).toLowerCase() === "true";
          const matchesStatus =
            tariffStatus === "all" ||
            (tariffStatus === "active" && isActive) ||
            (tariffStatus === "inactive" && !isActive);

          return matchesSearch && matchesCategory && matchesStatus;
        });

  const columns = getColumns(rows);

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">
            Diagnostics / Laboratory
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Laboratory Configuration
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            Review the test catalogue, reusable parameters, reference-range
            drafts, and facility payer tariffs. Tariff changes are available
            to administrators and finance users; clinical ranges remain separate.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setErrors({});
            setRefreshKey((value) => value + 1);
          }}
          disabled={loading}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
        >
          {loading ? "Loading\u2026" : "Refresh"}
        </button>
      </header>

      <nav
        aria-label="Laboratory configuration sections"
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
      >
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={() => {
              if (section.id === "requests" || section.id === "stock") setRequestOptionsLoading(true);
              setActive(section.id);
            }}
            aria-current={active === section.id ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              active === section.id
                ? "bg-slate-900 text-white"
                : "border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            {section.label}
            <span className="ml-2 opacity-75">
              ({rowsBySection[section.id].length})
            </span>
          </button>
        ))}
      </nav>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            {current.label}
          </h2>
          <p className="text-sm text-slate-500">{current.endpoint}</p>
        </div>

        {active === "analyzers" && !loading && !errors[active] && (
          <AnalyzerConfiguration currentRole={currentRole} />
        )}

        {active === "catalogue" && !errors[active] && (
          <div className="space-y-4 rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">Test catalogue management</h3>
                <p className="text-sm text-slate-600">
                  Maintain test metadata. Retirement retains historical records and cannot be undone here.
                </p>
              </div>
              {canManageCatalogue && (
                <button
                  type="button"
                  onClick={() => {
                    if (showCatalogueForm) {
                      setShowCatalogueForm(false);
                      resetCatalogueForm();
                    } else {
                      resetCatalogueForm();
                      setShowCatalogueForm(true);
                    }
                  }}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                >
                  {showCatalogueForm ? "Close form" : "Add test"}
                </button>
              )}
            </div>

            {canManageCatalogue && showCatalogueForm && (
              <form onSubmit={submitCatalogue} className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <label htmlFor="catalogue-name" className="mb-1 block text-sm font-medium">Test name *</label>
                  <input id="catalogue-name" required maxLength={200} value={catalogueDraft.name}
                    onChange={(event) => setCatalogueDraft((draft) => ({ ...draft, name: event.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label htmlFor="catalogue-code" className="mb-1 block text-sm font-medium">Test code *</label>
                  <input id="catalogue-code" required maxLength={50} value={catalogueDraft.code}
                    onChange={(event) => setCatalogueDraft((draft) => ({ ...draft, code: event.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label htmlFor="catalogue-category" className="mb-1 block text-sm font-medium">Category</label>
                  <input id="catalogue-category" value={catalogueDraft.category}
                    onChange={(event) => setCatalogueDraft((draft) => ({ ...draft, category: event.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label htmlFor="catalogue-specimen" className="mb-1 block text-sm font-medium">Specimen type</label>
                  <input id="catalogue-specimen" value={catalogueDraft.specimen_type}
                    onChange={(event) => setCatalogueDraft((draft) => ({ ...draft, specimen_type: event.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label htmlFor="catalogue-unit" className="mb-1 block text-sm font-medium">Unit</label>
                  <input id="catalogue-unit" value={catalogueDraft.unit}
                    onChange={(event) => setCatalogueDraft((draft) => ({ ...draft, unit: event.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label htmlFor="catalogue-price" className="mb-1 block text-sm font-medium">Legacy catalogue price (KES)</label>
                  <input id="catalogue-price" type="number" min="0" step="0.01" required value={catalogueDraft.price}
                    onChange={(event) => setCatalogueDraft((draft) => ({ ...draft, price: event.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <p className="mt-1 text-xs text-slate-500">
                    Payer billing should use the separately configured facility tariff.
                  </p>
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="catalogue-normal-range" className="mb-1 block text-sm font-medium">Legacy normal-range text (optional)</label>
                  <input id="catalogue-normal-range" value={catalogueDraft.normal_range}
                    onChange={(event) => setCatalogueDraft((draft) => ({ ...draft, normal_range: event.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <p className="mt-1 text-xs text-slate-500">
                    This does not approve or replace parameter-specific clinical reference ranges.
                  </p>
                </div>

                {catalogueMessage && (
                  <p role="alert" className="text-sm text-amber-800 md:col-span-2">{catalogueMessage}</p>
                )}
                <div className="flex flex-wrap gap-2 md:col-span-2">
                  <button type="submit" disabled={savingCatalogue}
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                    {savingCatalogue ? "Saving..." : editingCatalogueId === null ? "Create test" : "Save changes"}
                  </button>
                  <button type="button" onClick={() => { setShowCatalogueForm(false); resetCatalogueForm(); }}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
                    Cancel
                  </button>
                </div>
              </form>
            )}
            {catalogueMessage && !showCatalogueForm && (
              <p role="status" className="text-sm text-amber-800">{catalogueMessage}</p>
            )}
          </div>
        )}

        {active === "parameters" && !errors[active] && (
          <div className="space-y-4 rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">Parameter management</h3>
                <p className="text-sm text-slate-600">
                  Configure reusable test parameters. This does not create or approve clinical reference ranges.
                </p>
              </div>
              {canManageParameters && (
                <button
                  type="button"
                  onClick={() => {
                    if (showParameterForm) {
                      setShowParameterForm(false);
                      resetParameterForm();
                    } else {
                      resetParameterForm();
                      setShowParameterForm(true);
                    }
                  }}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                >
                  {showParameterForm ? "Close form" : "Add parameter"}
                </button>
              )}
            </div>

            {canManageParameters && showParameterForm && (
              <form onSubmit={submitParameter} className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <label htmlFor="parameter-test" className="mb-1 block text-sm font-medium">
                    Laboratory test *
                  </label>
                  <select
                    id="parameter-test"
                    required
                    value={parameterDraft.test}
                    onChange={(event) => setParameterDraft((draft) => ({
                      ...draft,
                      test: event.target.value,
                    }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="">Select a test</option>
                    {rowsBySection.catalogue
                      .filter((test) => test.id !== undefined && test.id !== null && test.is_active !== false)
                      .map((test) => (
                        <option key={String(test.id)} value={String(test.id)}>
                          {String(test.name ?? test.code ?? `Test ${test.id}`)}
                          {test.code ? ` (${String(test.code)})` : ""}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="parameter-name" className="mb-1 block text-sm font-medium">
                    Parameter name *
                  </label>
                  <input
                    id="parameter-name"
                    required
                    maxLength={255}
                    value={parameterDraft.name}
                    onChange={(event) => setParameterDraft((draft) => ({
                      ...draft,
                      name: event.target.value,
                    }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="parameter-code" className="mb-1 block text-sm font-medium">
                    Parameter code
                  </label>
                  <input
                    id="parameter-code"
                    maxLength={100}
                    value={parameterDraft.code}
                    onChange={(event) => setParameterDraft((draft) => ({
                      ...draft,
                      code: event.target.value,
                    }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="parameter-unit" className="mb-1 block text-sm font-medium">
                    Unit
                  </label>
                  <input
                    id="parameter-unit"
                    maxLength={50}
                    value={parameterDraft.unit}
                    onChange={(event) => setParameterDraft((draft) => ({
                      ...draft,
                      unit: event.target.value,
                    }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="parameter-order" className="mb-1 block text-sm font-medium">
                    Display order
                  </label>
                  <input
                    id="parameter-order"
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={parameterDraft.display_order}
                    onChange={(event) => setParameterDraft((draft) => ({
                      ...draft,
                      display_order: event.target.value,
                    }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="parameter-result-type" className="mb-1 block text-sm font-medium">
                    Result type *
                  </label>
                  <select
                    id="parameter-result-type"
                    required
                    value={parameterDraft.result_type}
                    onChange={(event) => setParameterDraft((draft) => ({
                      ...draft,
                      result_type: event.target.value as ParameterDraft["result_type"],
                      allowed_values_text: event.target.value === "qualitative" || event.target.value === "choice"
                        ? draft.allowed_values_text
                        : "",
                    }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="text">Text</option>
                    <option value="numeric">Numeric</option>
                    <option value="qualitative">Qualitative</option>
                    <option value="choice">Choice</option>
                  </select>
                </div>
                {(parameterDraft.result_type === "qualitative" || parameterDraft.result_type === "choice") && (
                  <div>
                    <label htmlFor="parameter-allowed-values" className="mb-1 block text-sm font-medium">
                      Allowed values *
                    </label>
                    <textarea
                      id="parameter-allowed-values"
                      required
                      rows={3}
                      value={parameterDraft.allowed_values_text}
                      onChange={(event) => setParameterDraft((draft) => ({
                        ...draft,
                        allowed_values_text: event.target.value,
                      }))}
                      placeholder={"Positive, Negative\nor one value per line"}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      Separate each option with a comma or a new line.
                    </p>
                  </div>
                )}
                <div className="flex items-center gap-2 pt-6">
                  <input
                    id="parameter-required"
                    type="checkbox"
                    checked={parameterDraft.required_for_verification}
                    onChange={(event) => setParameterDraft((draft) => ({
                      ...draft,
                      required_for_verification: event.target.checked,
                    }))}
                    className="h-4 w-4"
                  />
                  <label htmlFor="parameter-required" className="text-sm font-medium">
                    Require a result before verification
                  </label>
                </div>

                {parameterMessage && (
                  <p role="alert" className="text-sm text-amber-800 md:col-span-2">
                    {parameterMessage}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 md:col-span-2">
                  <button
                    type="submit"
                    disabled={savingParameter}
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {savingParameter
                      ? "Saving..."
                      : editingParameterId === null
                        ? "Create parameter"
                        : "Save changes"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowParameterForm(false);
                      resetParameterForm();
                    }}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
            {parameterMessage && !showParameterForm && (
              <p role="status" className="text-sm text-amber-800">{parameterMessage}</p>
            )}
          </div>
        )}

        {active === "tariffs" && !errors[active] && (
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 p-4 md:grid-cols-4">
            <div className="md:col-span-2">
              <label
                htmlFor="tariff-search"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Search test or payer
              </label>
              <input
                id="tariff-search"
                type="search"
                value={tariffSearch}
                onChange={(event) => setTariffSearch(event.target.value)}
                placeholder="Test name, code, insurer or company"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="tariff-category"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Payer category
              </label>
              <select
                id="tariff-category"
                value={tariffCategory}
                onChange={(event) => setTariffCategory(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="all">All categories</option>
                <option value="sha_standard">SHA Standard</option>
                <option value="sha_comprehensive">SHA Comprehensive</option>
                <option value="independent_insurance">Independent Insurance</option>
                <option value="corporate">Corporate</option>
                <option value="private_cash">Private / Cash</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="tariff-status"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Tariff status
              </label>
              <select
                id="tariff-status"
                value={tariffStatus}
                onChange={(event) => setTariffStatus(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-4">
              <p className="text-sm text-slate-600" aria-live="polite">
                Showing {visibleRows.length} of {rows.length} tariff records
              </p>
              <button
                type="button"
                onClick={() => {
                  setTariffSearch("");
                  setTariffCategory("all");
                  setTariffStatus("all");
                }}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear filters
              </button>
            </div>
          </div>
        )}

        {active === "tariffs" && canManageTariffs && (
          <div className="space-y-4 rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">Tariff management</h3>
                <p className="text-sm text-slate-600">
                  Use the facility-approved payer price and effective dates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetTariffForm();
                  setShowTariffForm((value) => !value);
                }}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
              >
                {showTariffForm ? "Close form" : "Add tariff"}
              </button>
            </div>

            {showTariffForm && (
              <form onSubmit={submitTariff} className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <label htmlFor="tariff-test" className="mb-1 block text-sm font-medium">
                    Laboratory test
                  </label>
                  <select
                    id="tariff-test"
                    required
                    value={tariffDraft.test}
                    onChange={(event) => setTariffDraft((draft) => ({ ...draft, test: event.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="">Select a test</option>
                    {rowsBySection.catalogue
                      .filter((test) => test.id !== undefined && test.is_active !== false)
                      .map((test) => (
                        <option key={String(test.id)} value={String(test.id)}>
                          {String(test.name ?? test.code ?? `Test ${test.id}`)}
                          {test.code ? ` (${String(test.code)})` : ""}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Payer configuration
                  </label>
                  <select
                    value={tariffDraft.payer_mode}
                    onChange={(event) => {
                      const mode = event.target.value as "legacy" | "insurance";
                      setTariffDraft((draft) => ({
                        ...draft,
                        payer_mode: mode,
                        payer_category: mode === "legacy" ? "private_cash" : "",
                        payer_name: "",
                        provider: "",
                        plan: "",
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="legacy">Legacy payer category</option>
                    <option value="insurance">Insurance provider and cover plan</option>
                  </select>
                </div>

                {tariffDraft.payer_mode === "legacy" ? (
                  <>
                    <div>
                      <label
                        htmlFor="tariff-category-form"
                        className="mb-1 block text-sm font-medium"
                      >
                        Payer category
                      </label>
                      <select
                        id="tariff-category-form"
                        required
                        value={tariffDraft.payer_category}
                        onChange={(event) =>
                          setTariffDraft((draft) => ({
                            ...draft,
                            payer_category: event.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      >
                        <option value="sha_standard">SHA Standard</option>
                        <option value="sha_comprehensive">SHA Comprehensive</option>
                        <option value="independent_insurance">Independent Insurance</option>
                        <option value="corporate">Corporate</option>
                        <option value="private_cash">Private / Cash</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="tariff-payer-name"
                        className="mb-1 block text-sm font-medium"
                      >
                        Payer / company name
                      </label>
                      <input
                        id="tariff-payer-name"
                        value={tariffDraft.payer_name}
                        onChange={(event) =>
                          setTariffDraft((draft) => ({
                            ...draft,
                            payer_name: event.target.value,
                          }))
                        }
                        maxLength={160}
                        placeholder="Required for independent insurance and corporate"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        Insurance provider
                      </label>
                      <select
                        required
                        value={tariffDraft.provider}
                        onChange={(event) =>
                          setTariffDraft((draft) => ({
                            ...draft,
                            provider: event.target.value,
                            plan: "",
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      >
                        <option value="">Select insurance provider</option>
                        {insuranceProviders.map((provider) => (
                          <option key={String(provider.id)} value={String(provider.id)}>
                            {String(provider.name)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        Cover plan
                      </label>
                      <select
                        required
                        value={tariffDraft.plan}
                        disabled={!tariffDraft.provider}
                        onChange={(event) =>
                          setTariffDraft((draft) => ({
                            ...draft,
                            plan: event.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
                      >
                        <option value="">Select cover plan</option>
                        {insurancePlans
                          .filter(
                            (plan) =>
                              String(plan.provider) === tariffDraft.provider
                          )
                          .map((plan) => (
                            <option key={String(plan.id)} value={String(plan.id)}>
                              {String(plan.name)}
                            </option>
                          ))}
                      </select>
                    </div>

                    {insuranceOptionsError && (
                      <p className="text-sm text-red-600">
                        {insuranceOptionsError}
                      </p>
                    )}

                    {insuranceProviders.length === 0 && !insuranceOptionsError && (
                      <p className="text-sm text-amber-700">
                        No active providers found. Add providers and cover plans in
                        Insurance Management first.
                      </p>
                    )}
                  </>
                )}

                <div>
                  <label htmlFor="tariff-payer-name" className="mb-1 block text-sm font-medium">
                    Payer / insurer / company name
                  </label>
                  <input
                    id="tariff-payer-name"
                    value={tariffDraft.payer_name}
                    onChange={(event) => setTariffDraft((draft) => ({ ...draft, payer_name: event.target.value }))}
                    maxLength={200}
                    placeholder="Optional for category-wide tariffs"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="tariff-price" className="mb-1 block text-sm font-medium">
                    Price (KES)
                  </label>
                  <input
                    id="tariff-price"
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={tariffDraft.price}
                    onChange={(event) => setTariffDraft((draft) => ({ ...draft, price: event.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Zero is accepted only if the facility intentionally approves a free tariff.
                  </p>
                </div>

                <div>
                  <label htmlFor="tariff-from" className="mb-1 block text-sm font-medium">
                    Effective from
                  </label>
                  <input
                    id="tariff-from"
                    type="date"
                    value={tariffDraft.effective_from}
                    onChange={(event) => setTariffDraft((draft) => ({ ...draft, effective_from: event.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="tariff-to" className="mb-1 block text-sm font-medium">
                    Effective to
                  </label>
                  <input
                    id="tariff-to"
                    type="date"
                    value={tariffDraft.effective_to}
                    min={tariffDraft.effective_from || undefined}
                    onChange={(event) => setTariffDraft((draft) => ({ ...draft, effective_to: event.target.value }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={tariffDraft.is_active}
                    onChange={(event) => setTariffDraft((draft) => ({ ...draft, is_active: event.target.checked }))}
                  />
                  Active tariff
                </label>

                {tariffMessage && (
                  <p role="alert" className="text-sm text-amber-800 md:col-span-2">
                    {tariffMessage}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 md:col-span-2">
                  <button
                    type="submit"
                    disabled={savingTariff}
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {savingTariff ? "Saving..." : editingTariffId === null ? "Create tariff" : "Save changes"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowTariffForm(false);
                      resetTariffForm();
                    }}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {tariffMessage && !showTariffForm && (
              <p role="status" className="text-sm text-amber-800">{tariffMessage}</p>
            )}
          </div>
        )}

        {active === "stock" && !loading && !errors[active] && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="font-semibold text-slate-900">Reagent stock overview</h3>
              <p className="mt-1 text-sm text-slate-600">
                Read-only stock visibility for this facility&apos;s laboratory store.
                Expired and unknown-expiry batches are excluded from usable quantity.
                Batches without a recorded expiry date are flagged for verification.
              </p>
            </div>

            {currentRole === "lab" && (
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="font-semibold text-slate-900">Record reagent consumption</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Record actual use from the selected Laboratory store. This action deducts stock
                  through Supply Chain and creates the corresponding issue and ledger entry.
                  It does not request or transfer stock.
                </p>

                {requestOptionsLoading && (
                  <p className="mt-3 text-sm text-slate-500">Loading reagent and location options...</p>
                )}

                <form onSubmit={submitReagentConsumption} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div>
                    <label htmlFor="lab-consumption-item" className="mb-1 block text-sm font-medium text-slate-700">
                      Reagent *
                    </label>
                    <select
                      id="lab-consumption-item"
                      required
                      value={consumptionDraft.item}
                      onChange={(event) => {
                        setConsumptionDraft((draft) => ({ ...draft, item: event.target.value }));
                        setConsumptionMessage("");
                        setConsumptionAttempt(null);
                      }}
                      disabled={requestOptionsLoading || savingConsumption}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="">Select a reagent</option>
                      {reagentItems.map((item) => (
                        <option key={String(item.id)} value={String(item.id)}>
                          {String(item.name ?? `Reagent ${item.id}`)}
                          {item.unit ? ` (${String(item.unit)})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="lab-consumption-location" className="mb-1 block text-sm font-medium text-slate-700">
                      Laboratory store location *
                    </label>
                    <select
                      id="lab-consumption-location"
                      required
                      value={consumptionDraft.location}
                      onChange={(event) => {
                        setConsumptionDraft((draft) => ({ ...draft, location: event.target.value }));
                        setConsumptionMessage("");
                        setConsumptionAttempt(null);
                      }}
                      disabled={requestOptionsLoading || savingConsumption}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="">Select a Laboratory location</option>
                      {reagentDestinations.map((location) => (
                        <option key={String(location.id)} value={String(location.id)}>
                          {String(location.name ?? `Location ${location.id}`)}
                          {location.code ? ` (${String(location.code)})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="lab-consumption-quantity" className="mb-1 block text-sm font-medium text-slate-700">
                      Quantity consumed *
                    </label>
                    <input
                      id="lab-consumption-quantity"
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={consumptionDraft.quantity}
                      onChange={(event) => {
                        setConsumptionDraft((draft) => ({ ...draft, quantity: event.target.value }));
                        setConsumptionMessage("");
                        setConsumptionAttempt(null);
                      }}
                      disabled={savingConsumption}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      Usable at selected location: {selectedConsumptionItem && selectedConsumptionLocation
                        ? `${selectedLocationUsable} ${String(selectedConsumptionItem.unit ?? "unit(s)")}`
                        : "Select a reagent and location"}
                    </p>
                  </div>

                  <div>
                    <label htmlFor="lab-consumption-notes" className="mb-1 block text-sm font-medium text-slate-700">
                      Notes (optional)
                    </label>
                    <input
                      id="lab-consumption-notes"
                      type="text"
                      maxLength={255}
                      value={consumptionDraft.notes}
                      onChange={(event) => {
                        setConsumptionDraft((draft) => ({ ...draft, notes: event.target.value }));
                        setConsumptionMessage("");
                        setConsumptionAttempt(null);
                      }}
                      disabled={savingConsumption}
                      placeholder="Purpose or test batch reference"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  {consumptionMessage && (
                    <p
                      role={consumptionMessageKind === "error" ? "alert" : "status"}
                      className={`text-sm md:col-span-2 ${
                        consumptionMessageKind === "success" ? "text-emerald-700" : "text-amber-800"
                      }`}
                    >
                      {consumptionMessage}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 md:col-span-2">
                    <button
                      type="submit"
                      disabled={
                        savingConsumption ||
                        requestOptionsLoading ||
                        !consumptionDraft.item ||
                        !consumptionDraft.location ||
                        selectedLocationUsable <= 0
                      }
                      className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {savingConsumption ? "Recording..." : "Record consumption"}
                    </button>
                    <span className="text-xs text-slate-500">
                      Expired and unknown-expiry batches are not eligible for consumption.
                    </span>
                  </div>
                </form>
              </div>
            )}

            {rows.length === 0 ? (
              <div className="rounded-lg border border-slate-200 p-6 text-sm text-slate-600">
                No reagent stock records were returned for this facility&apos;s laboratory store.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {rows.map((row, index) => {
                  const batches: Row[] = Array.isArray(row.batches)
                    ? row.batches.filter(
                        (batch): batch is Row =>
                          Boolean(batch) &&
                          typeof batch === "object" &&
                          !Array.isArray(batch),
                      )
                    : [];
                  const lowStock =
                    row.low_stock === true ||
                    String(row.low_stock).toLowerCase() === "true";

                  return (
                    <article
                      key={String(row.id ?? row.code ?? index)}
                      className="rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-slate-900">
                            {display(row.name ?? row.item_name ?? row.item)}
                          </h3>
                          <p className="mt-1 text-sm text-slate-500">
                            Code: {display(row.code)}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            lowStock
                              ? "bg-amber-100 text-amber-900"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {lowStock ? "Low stock" : "Not flagged low"}
                        </span>
                      </div>

                      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-lg bg-slate-50 p-3">
                          <dt className="text-xs font-medium text-slate-500">
                            Total available
                          </dt>
                          <dd className="mt-1 text-lg font-semibold text-slate-900">
                            {display(row.total_available)}
                          </dd>
                        </div>
                        <div className="rounded-lg bg-slate-50 p-3">
                          <dt className="text-xs font-medium text-slate-500">
                            Usable available
                          </dt>
                          <dd className="mt-1 text-lg font-semibold text-slate-900">
                            {display(row.usable_available)}
                          </dd>
                        </div>
                      </dl>

                      <h4 className="mt-5 text-sm font-semibold text-slate-800">
                        Batch details ({batches.length})
                      </h4>

                      {batches.length === 0 ? (
                        <p className="mt-2 text-sm text-slate-500">
                          No batch details were returned for this item.
                        </p>
                      ) : (
                        <div className="mt-2 overflow-x-auto rounded-lg border border-slate-200">
                          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                            <thead className="bg-slate-50">
                              <tr>
                                {["Batch", "Location", "Expiry", "Quantity", "Status"].map((heading) => (
                                  <th
                                    key={heading}
                                    scope="col"
                                    className="whitespace-nowrap px-3 py-2 font-semibold text-slate-700"
                                  >
                                    {heading}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                              {batches.map((batch, batchIndex) => {
                                const expiryDate = batch.expiry_date ?? batch.expires_on ?? batch.expiry;
                                const rawStatus = String(batch.expiry_status ?? batch.status ?? "unknown").toLowerCase();
                                const status =
                                  expiryDate === null || expiryDate === undefined || String(expiryDate).trim() === ""
                                    ? "unknown"
                                    : rawStatus;
                                const statusClass =
                                  status === "expired"
                                    ? "bg-red-100 text-red-800"
                                    : status === "expiring_soon"
                                      ? "bg-amber-100 text-amber-900"
                                      : status === "unknown"
                                        ? "bg-amber-100 text-amber-900"
                                        : status === "ok"
                                          ? "bg-slate-100 text-slate-700"
                                          : "bg-slate-100 text-slate-600";

                                return (
                                  <tr key={String(batch.batch_id ?? batch.id ?? batch.batch_number ?? batchIndex)}>
                                    <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                                      {display(batch.batch_number ?? batch.batch_no ?? batch.number ?? batch.batch_id ?? batch.id)}
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                                      {display(batch.location)}
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                                      {display(batch.expiry_date ?? batch.expires_on ?? batch.expiry)}
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-2 text-slate-700">
                                      {display(batch.quantity_available ?? batch.quantity ?? batch.available_quantity)}
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-2">
                                      <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusClass}`}>
                                        {status === "unknown" ? "expiry unknown Ã¢â‚¬â€ verify" : status.replaceAll("_", " ")}
                                      </span>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
        {active === "ranges" && !errors[active] && (
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">Reference-range review</h3>
                <p className="mt-1 max-w-3xl text-sm text-slate-600">
                  Drafts are not approved for clinical use. Administrators must review and
                  approve ranges individually. Use laboratory-verified source values only.
                </p>
              </div>
              {canManageRanges && (
                <button
                  type="button"
                  onClick={() => {
                    if (showRangeForm) {
                      setShowRangeForm(false);
                      resetRangeForm();
                    } else {
                      resetRangeForm();
                      setShowRangeForm(true);
                    }
                  }}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                >
                  {showRangeForm ? "Close form" : "Add range draft"}
                </button>
              )}
            </div>

            {canManageRanges && showRangeForm && (
              <form onSubmit={submitRange} className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label htmlFor="range-parameter" className="mb-1 block text-sm font-medium">
                    Laboratory catalogue parameter *
                  </label>
                  <select
                    id="range-parameter"
                    required
                    value={rangeDraft.parameter}
                    onChange={(event) => {
                      const parameter = rowsBySection.parameters.find(
                        (item) => String(item.id) === event.target.value
                      );
                      setRangeDraft((draft) => ({
                        ...draft,
                        parameter: event.target.value,
                        analyzer_parameter_mapping: "",
                        unit: String(parameter?.unit ?? ""),
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="">Select a laboratory parameter</option>
                    {rowsBySection.parameters
                      .filter((item) => item.id != null && item.active !== false)
                      .map((item) => (
                        <option key={String(item.id)} value={String(item.id)}>
                          {String(item.name ?? "Parameter")}
                          {item.test_name ? ` ? ${String(item.test_name)}` : ""}
                        </option>
                      ))}
                  </select>
                  <p className="mt-1 text-xs text-slate-500">
                    Select the catalogue parameter manually. Its range can be shared across this facility's orders.
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="range-analyzer-mapping" className="mb-1 block text-sm font-medium">
                    Analyzer parameter mapping (optional)
                  </label>
                  <select
                    id="range-analyzer-mapping"
                    value={rangeDraft.analyzer_parameter_mapping}
                    onChange={(event) => {
                      const selected = analyzerParameterMappings.find(
                        (item) => String(item.id) === event.target.value
                      );
                      const parameter = rowsBySection.parameters.find(
                        (item) => String(item.id) === rangeDraft.parameter
                      );
                      setRangeDraft((draft) => ({
                        ...draft,
                        analyzer_parameter_mapping: event.target.value,
                        unit: String(selected?.analyzer_unit || parameter?.unit || ""),
                      }));
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="">No analyzer-specific mapping (facility-wide)</option>
                    {analyzerParameterMappings
                      .filter((item) => {
                        if (item.id == null || item.active === false) return false;
                        if (String(item.parameter) !== rangeDraft.parameter) return false;

                        const parentMapping = analyzerTestMappings.find(
                          (candidate) => String(candidate.id) === String(item.test_mapping)
                        );
                        if (!parentMapping || parentMapping.active === false) return false;

                        const parentAnalyzer = rowsBySection.analyzers.find(
                          (candidate) => String(candidate.id) === String(parentMapping.analyzer)
                        );

                        return Boolean(
                          parentAnalyzer &&
                          parentAnalyzer.active !== false &&
                          parentAnalyzer.status === "active"
                        );
                      })
                      .map((item) => {
                        const testMapping = analyzerTestMappings.find(
                          (candidate) => String(candidate.id) === String(item.test_mapping)
                        );
                        const analyzer = rowsBySection.analyzers.find(
                          (candidate) => String(candidate.id) === String(testMapping?.analyzer)
                        );
                        const parameter = rowsBySection.parameters.find(
                          (candidate) => String(candidate.id) === String(item.parameter)
                        );
                        const test = rowsBySection.catalogue.find(
                          (candidate) => String(candidate.id) === String(testMapping?.test)
                        );
                        return (
                          <option key={String(item.id)} value={String(item.id)}>
                            {String(analyzer?.name ?? "Analyzer")}
                            {" â€” "}
                            {String(testMapping?.analyzer_test_code ?? test?.code ?? "Test")}
                            {" â€” "}
                            {String(item.analyzer_parameter_code ?? "")}
                            {" â€” "}
                            {String(item.analyzer_parameter_name ?? parameter?.name ?? "Parameter")}
                            {item.active === false ? " (inactive â€” existing draft)" : ""}
                          </option>
                        );
                      })}
                  </select>
                  {mappingLoadError && (
                    <p role="alert" className="mt-1 text-sm text-amber-800">
                      Could not load analyzer mappings: {mappingLoadError}
                    </p>
                  )}
                  {!mappingLoadError && analyzerParameterMappings.filter((item) => item.active !== false).length === 0 && (
                    <p className="mt-1 text-sm text-amber-800">
                      No active analyzer parameter mappings are available. Configure an analyzer, test mapping and parameter mapping first.
                    </p>
                  )}
                  <p className="mt-1 text-xs text-slate-500">
                    Leave this blank for a facility-wide range. Select a mapping only when this range is specific to that analyzer parameter.
                  </p>
                </div>

                <div>
                  <label htmlFor="range-sex" className="mb-1 block text-sm font-medium">
                    Applicable sex *
                  </label>
                  <select
                    id="range-sex"
                    value={rangeDraft.sex}
                    onChange={(event) => setRangeDraft((draft) => ({
                      ...draft,
                      sex: event.target.value as RangeDraft["sex"],
                    }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="A">All sexes / fallback</option>
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                    <option value="O">Other</option>
                  </select>
                </div>

                {([
                  ["range-min-age", "Minimum age (years)", "min_age_years"],
                  ["range-max-age", "Maximum age (years)", "max_age_years"],
                  ["range-min-value", "Minimum numeric value", "min_value"],
                  ["range-max-value", "Maximum numeric value", "max_value"],
                ] as const).map(([id, label, field]) => (
                  <div key={id}>
                    <label htmlFor={id} className="mb-1 block text-sm font-medium">
                      {label}
                    </label>
                    <input
                      id={id}
                      type="number"
                      min="0"
                      step="any"
                      value={rangeDraft[field]}
                      onChange={(event) => setRangeDraft((draft) => ({
                        ...draft,
                        [field]: event.target.value,
                      }))}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                ))}

                {([
                  ["range-critical-low", "Critical low threshold", "critical_low"],
                  ["range-critical-high", "Critical high threshold", "critical_high"],
                ] as const).map(([id, label, field]) => (
                  <div key={id}>
                    <label htmlFor={id} className="mb-1 block text-sm font-medium">
                      {label} (optional)
                    </label>
                    <input
                      id={id}
                      type="number"
                      step="any"
                      value={rangeDraft[field]}
                      onChange={(event) => setRangeDraft((draft) => ({
                        ...draft,
                        [field]: event.target.value,
                      }))}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                ))}

                <div>
                  <label htmlFor="range-display" className="mb-1 block text-sm font-medium">
                    Display range
                  </label>
                  <input
                    id="range-display"
                    maxLength={255}
                    value={rangeDraft.display_range}
                    onChange={(event) => setRangeDraft((draft) => ({
                      ...draft, display_range: event.target.value,
                    }))}
                    placeholder="Enter only a verified range"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="range-unit" className="mb-1 block text-sm font-medium">
                    Unit
                  </label>
                  <input
                    id="range-unit"
                    maxLength={50}
                    value={rangeDraft.unit}
                    onChange={(event) => setRangeDraft((draft) => ({
                      ...draft, unit: event.target.value,
                    }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="range-notes" className="mb-1 block text-sm font-medium">
                    Source / review notes
                  </label>
                  <textarea
                    id="range-notes"
                    rows={3}
                    value={rangeDraft.notes}
                    onChange={(event) => setRangeDraft((draft) => ({
                      ...draft, notes: event.target.value,
                    }))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    placeholder="Record the source and applicable population; do not invent values."
                  />
                </div>

                <div className="flex flex-wrap gap-2 md:col-span-2">
                  <button
                    type="submit"
                    disabled={savingRange}
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {savingRange ? "SavingÃ¢â‚¬Â¦" : editingRangeId === null ? "Save unapproved draft" : "Update draft"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowRangeForm(false);
                      resetRangeForm();
                    }}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {rangeMessage && (
              <p role="status" className="text-sm text-amber-800">{rangeMessage}</p>
            )}
          </div>
        )}

        {active === "requests" && !loading && !errors[active] && (
          <div className="space-y-4 rounded-xl border border-slate-200 p-4">
            <div>
              <h3 className="font-semibold text-slate-900">Request laboratory reagents</h3>
              <p className="mt-1 text-sm text-slate-600">Submitting a request does not move stock. Requests follow the existing review and fulfilment process.</p>
            </div>
            {currentRole !== "lab" ? <p className="text-sm text-slate-600">Request creation is available to laboratory staff only.</p> : requestOptionsLoading ? <p role="status" className="text-sm text-slate-600">Loading request options{"\u2026"}</p> : (
              <form onSubmit={submitReagentRequest} className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div><label htmlFor="request-item" className="mb-1 block text-sm font-medium">Reagent *</label>
                  <select id="request-item" required value={requestDraft.item} onChange={(e) => setRequestDraft((d) => ({ ...d, item: e.target.value }))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    <option value="">Select reagent</option>{reagentItems.map((item) => <option key={String(item.id)} value={String(item.id)}>{String(item.name ?? "Unnamed reagent")} ({String(item.unit ?? "unit unspecified")})</option>)}
                  </select></div>
                <div><label htmlFor="request-qty" className="mb-1 block text-sm font-medium">Quantity *</label>
                  <input id="request-qty" type="number" required min="0.001" step="any" value={requestDraft.quantity} onChange={(e) => setRequestDraft((d) => ({ ...d, quantity: e.target.value }))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" /></div>
                <div><label htmlFor="request-destination" className="mb-1 block text-sm font-medium">Laboratory destination *</label>
                  <select id="request-destination" required value={requestDraft.destination_location} onChange={(e) => setRequestDraft((d) => ({ ...d, destination_location: e.target.value }))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    <option value="">Select destination</option>{reagentDestinations.map((loc) => <option key={String(loc.id)} value={String(loc.id)}>{String(loc.name ?? "Unnamed location")}{loc.code ? ` (${String(loc.code)})` : ""}</option>)}
                  </select></div>
                <div><label htmlFor="request-notes" className="mb-1 block text-sm font-medium">Notes (optional)</label>
                  <textarea id="request-notes" rows={2} maxLength={2000} value={requestDraft.notes} onChange={(e) => setRequestDraft((d) => ({ ...d, notes: e.target.value }))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" /></div>
                <div className="md:col-span-2"><button type="submit" disabled={savingRequest || reagentItems.length === 0 || reagentDestinations.length === 0} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{savingRequest ? "Submitting\u2026" : "Submit request"}</button>
                  {(reagentItems.length === 0 || reagentDestinations.length === 0) && <p className="mt-2 text-sm text-amber-800">No eligible reagent or active laboratory destination is available.</p>}</div>
              </form>
            )}
            {requestMessage && <p role={requestMessageKind === "error" ? "alert" : "status"} className={`text-sm ${requestMessageKind === "success" ? "text-emerald-800" : "text-amber-800"}`}>{requestMessage}</p>}
          </div>
        )}

        {loading && (
          <p role="status" className="text-sm text-slate-600">
            Loading configuration data{"\u2026"}
          </p>
        )}

        {!loading && errors[active] && (
          <div
            role="alert"
            className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
          >
            Could not load this section: {errors[active]}
            <p className="mt-1">
              Check your login and permissions. No changes were submitted.
            </p>
          </div>
        )}

        {active !== "stock" && active !== "requests" && active !== "analyzers" && !loading && !errors[active] && rows.length === 0 && (
          <div className="rounded-lg border border-slate-200 p-6 text-sm text-slate-600">
            {active === "tariffs"
              ? "No payer tariff records are configured for this facility yet. Filters cannot return matches until tariff records exist."
              : active === "ranges"
                ? "No reference ranges have been configured for this facility yet. Create a facility-wide draft by leaving the analyzer mapping blank, or select an analyzer-specific parameter mapping. Drafts do not affect clinical interpretation until individually approved."
                : "No records are currently configured for this section."}
          </div>
        )}

        {!loading &&
          !errors[active] &&
          active !== "stock" && active !== "requests" && active !== "analyzers" &&
          rows.length > 0 &&
          visibleRows.length === 0 && (
            <div className="rounded-lg border border-slate-200 p-6 text-sm text-slate-600">
              No tariffs match the selected filters. Try another search or clear
              the filters.
            </div>
          )}

        {active !== "stock" && active !== "requests" && active !== "analyzers" && !loading && !errors[active] && visibleRows.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column}
                      scope="col"
                      className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700"
                    >
                      {column.replaceAll("_", " ")}
                    </th>
                  ))}
                  {active === "catalogue" && canManageCatalogue && (
                    <th scope="col" className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700">
                      Actions
                    </th>
                  )}
                  {active === "parameters" && canManageParameters && (
                    <th scope="col" className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700">
                      Actions
                    </th>
                  )}
                  {active === "tariffs" && canManageTariffs && (
                    <th scope="col" className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700">
                      Actions
                    </th>
                  )}
                  {active === "ranges" && (canManageRanges || canApproveRanges) && (
                    <th scope="col" className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {visibleRows.map((row, index) => (
                  <tr key={String(row.id ?? index)} className="hover:bg-slate-50">
                    {columns.map((column) => (
                      <td
                        key={column}
                        className="max-w-xs whitespace-nowrap px-4 py-3 text-slate-700"
                      >
                        {display(row[column])}
                      </td>
                    ))}
                    {active === "catalogue" && canManageCatalogue && (
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => editCatalogue(row)}
                            className="rounded border border-slate-300 px-2 py-1 text-xs font-medium"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={row.is_active === false}
                            onClick={() => void deactivateCatalogueTest(row)}
                            className="rounded border border-amber-300 px-2 py-1 text-xs font-medium text-amber-800 disabled:opacity-40"
                          >
                            Deactivate
                          </button>
                        </div>
                      </td>
                    )}{active === "parameters" && canManageParameters && (
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => editParameter(row)}
                            className="rounded border border-slate-300 px-2 py-1 text-xs font-medium"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={row.active === false}
                            onClick={() => void deactivateParameter(row)}
                            className="rounded border border-amber-300 px-2 py-1 text-xs font-medium text-amber-800 disabled:opacity-40"
                          >
                            Deactivate
                          </button>
                        </div>
                      </td>
                    )}{active === "ranges" && (canManageRanges || canApproveRanges) && (
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          {canManageRanges && row.is_approved !== true && (
                            <button
                              type="button"
                              onClick={() => editRange(row)}
                              className="rounded border border-slate-300 px-2 py-1 text-xs font-medium"
                            >
                              Edit draft
                            </button>
                          )}
                          {canApproveRanges && row.is_approved !== true && (
                            <button
                              type="button"
                              disabled={approvingRangeId !== null}
                              onClick={() => void approveRange(row)}
                              className="rounded border border-emerald-300 px-2 py-1 text-xs font-medium text-emerald-800 disabled:opacity-40"
                            >
                              {approvingRangeId === String(row.id) ? "ApprovingÃ¢â‚¬Â¦" : "Review &amp; approve"}
                            </button>
                          )}
                          {row.is_approved === true && (
                            <span className="text-xs font-medium text-emerald-800">
                              Approved
                            </span>
                          )}
                        </div>
                      </td>
                    )}{active === "tariffs" && canManageTariffs && (
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => editTariff(row)}
                            className="rounded border border-slate-300 px-2 py-1 text-xs font-medium"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={row.is_active === false}
                            onClick={() => void deactivateTariff(row)}
                            className="rounded border border-amber-300 px-2 py-1 text-xs font-medium text-amber-800 disabled:opacity-40"
                          >
                            Deactivate
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="text-xs text-slate-500">
          Clinical reference ranges require explicit review and approval.
          Tariffs are facility-specific. Only administrators and finance users can manage them here.
        </p>
      </section>
    </main>
  );
}
