"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  createHealthcareServiceCategory,
  createHealthcareService,
  createFacilityHealthcareService,
  updateHealthcareServiceCategory,
  updateHealthcareService,
  updateFacilityHealthcareService,
  getHealthcareServiceCategories,
  getHealthcareServices,
  getFacilityHealthcareServices,
  getReferralDestinations,
  getDepartments,
} from "@/app/lib/api";

type Category = {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  sort_order: number;
  is_active: boolean;
};

type Service = {
  id: number;
  category: number;
  category_name?: string;
  parent: number | null;
  parent_name?: string | null;
  code: string;
  name: string;
  description?: string | null;
  care_settings: string[];
  applicable_facility_levels: string[];
  is_referral_destination: boolean;
  sort_order: number;
  is_active: boolean;
};

type FacilityService = {
  id: number;
  facility: number;
  service: number;
  service_name?: string;
  service_code?: string;
  department: number | null;
  department_name?: string | null;
  local_display_name?: string | null;
  is_available: boolean;
  accepts_referrals: boolean;
  notes?: string | null;
};

type Department = {
  id: number;
  name: string;
};

const CARE_SETTINGS = [
  "OUTPATIENT",
  "INPATIENT",
  "EMERGENCY",
  "THEATRE",
  "COMMUNITY",
  "ALL",
];

const FACILITY_LEVELS = ["L1", "L2", "L3", "L4", "L5", "L6"];

const inputClass =
  "mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500";

const labelClass = "block text-sm font-medium text-gray-700";

const buttonClass =
  "rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButtonClass =
  "rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50";

function asArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];

  if (
    value &&
    typeof value === "object" &&
    "results" in value &&
    Array.isArray((value as { results: unknown }).results)
  ) {
    return (value as { results: T[] }).results;
  }

  return [];
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "An unexpected error occurred.";
}

export default function ServiceConfigurationPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [facilityServices, setFacilityServices] = useState<FacilityService[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [referralDestinations, setReferralDestinations] = useState<Service[]>([]);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [categoryEditing, setCategoryEditing] = useState<number | null>(null);
  const [categoryCode, setCategoryCode] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [categorySortOrder, setCategorySortOrder] = useState("0");

  const [serviceEditing, setServiceEditing] = useState<number | null>(null);
  const [serviceCategory, setServiceCategory] = useState("");
  const [serviceParent, setServiceParent] = useState("");
  const [serviceCode, setServiceCode] = useState("");
  const [serviceName, setServiceName] = useState("");
  const [serviceDescription, setServiceDescription] = useState("");
  const [careSettings, setCareSettings] = useState<string[]>(["OUTPATIENT"]);
  const [facilityLevels, setFacilityLevels] = useState<string[]>([]);
  const [isReferralDestination, setIsReferralDestination] = useState(true);
  const [serviceSortOrder, setServiceSortOrder] = useState("0");

  const [facilityEditing, setFacilityEditing] = useState<number | null>(null);
  const [facilityServiceId, setFacilityServiceId] = useState("");
  const [facilityDepartment, setFacilityDepartment] = useState("");
  const [localDisplayName, setLocalDisplayName] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [acceptsReferrals, setAcceptsReferrals] = useState(true);
  const [facilityNotes, setFacilityNotes] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      getHealthcareServiceCategories(),
      getHealthcareServices(),
      getFacilityHealthcareServices(),
      getDepartments(),
      getReferralDestinations(),
    ]);

    const failures: string[] = [];

    if (results[0].status === "fulfilled") {
      setCategories(asArray<Category>(results[0].value));
    } else {
      failures.push(`Categories: ${errorMessage(results[0].reason)}`);
    }

    if (results[1].status === "fulfilled") {
      setServices(asArray<Service>(results[1].value));
    } else {
      failures.push(`Services: ${errorMessage(results[1].reason)}`);
    }

    if (results[2].status === "fulfilled") {
      setFacilityServices(asArray<FacilityService>(results[2].value));
    } else {
      failures.push(`Facility configuration: ${errorMessage(results[2].reason)}`);
    }

    if (results[3].status === "fulfilled") {
      setDepartments(asArray<Department>(results[3].value));
    } else {
      failures.push(`Departments: ${errorMessage(results[3].reason)}`);
    }

    if (results[4].status === "fulfilled") {
      setReferralDestinations(asArray<Service>(results[4].value));
    } else {
      failures.push(`Referral destinations: ${errorMessage(results[4].reason)}`);
    }

    if (failures.length) {
      setError(failures.join(" | "));
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function resetCategoryForm() {
    setCategoryEditing(null);
    setCategoryCode("");
    setCategoryName("");
    setCategoryDescription("");
    setCategorySortOrder("0");
  }

  function resetServiceForm() {
    setServiceEditing(null);
    setServiceCategory("");
    setServiceParent("");
    setServiceCode("");
    setServiceName("");
    setServiceDescription("");
    setCareSettings(["OUTPATIENT"]);
    setFacilityLevels([]);
    setIsReferralDestination(true);
    setServiceSortOrder("0");
  }

  function resetFacilityForm() {
    setFacilityEditing(null);
    setFacilityServiceId("");
    setFacilityDepartment("");
    setLocalDisplayName("");
    setIsAvailable(true);
    setAcceptsReferrals(true);
    setFacilityNotes("");
  }

  function editCategory(category: Category) {
    setCategoryEditing(category.id);
    setCategoryCode(category.code);
    setCategoryName(category.name);
    setCategoryDescription(category.description || "");
    setCategorySortOrder(String(category.sort_order ?? 0));
  }

  function editService(service: Service) {
    setServiceEditing(service.id);
    setServiceCategory(String(service.category));
    setServiceParent(service.parent ? String(service.parent) : "");
    setServiceCode(service.code);
    setServiceName(service.name);
    setServiceDescription(service.description || "");
    setCareSettings(service.care_settings || []);
    setFacilityLevels(service.applicable_facility_levels || []);
    setIsReferralDestination(service.is_referral_destination);
    setServiceSortOrder(String(service.sort_order ?? 0));
  }

  function editFacilityService(config: FacilityService) {
    setFacilityEditing(config.id);
    setFacilityServiceId(String(config.service));
    setFacilityDepartment(config.department ? String(config.department) : "");
    setLocalDisplayName(config.local_display_name || "");
    setIsAvailable(config.is_available);
    setAcceptsReferrals(config.accepts_referrals);
    setFacilityNotes(config.notes || "");
  }

  async function submitCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        code: categoryCode.trim(),
        name: categoryName.trim(),
        description: categoryDescription.trim(),
        sort_order: Number(categorySortOrder) || 0,
      };

      if (categoryEditing) {
        await updateHealthcareServiceCategory(categoryEditing, payload);
      } else {
        await createHealthcareServiceCategory(payload);
      }

      resetCategoryForm();
      setNotice("Service category saved.");
      await loadData();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function submitService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        category: Number(serviceCategory),
        parent: serviceParent ? Number(serviceParent) : null,
        code: serviceCode.trim(),
        name: serviceName.trim(),
        description: serviceDescription.trim(),
        care_settings: careSettings,
        applicable_facility_levels: facilityLevels,
        is_referral_destination: isReferralDestination,
        sort_order: Number(serviceSortOrder) || 0,
      };

      if (serviceEditing) {
        await updateHealthcareService(serviceEditing, payload);
      } else {
        await createHealthcareService(payload);
      }

      resetServiceForm();
      setNotice("Healthcare service saved.");
      await loadData();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function submitFacilityService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        service: Number(facilityServiceId),
        department: facilityDepartment ? Number(facilityDepartment) : null,
        local_display_name: localDisplayName.trim(),
        is_available: isAvailable,
        accepts_referrals: acceptsReferrals,
        notes: facilityNotes.trim(),
      };

      if (facilityEditing) {
        await updateFacilityHealthcareService(facilityEditing, payload);
      } else {
        await createFacilityHealthcareService(payload);
      }

      resetFacilityForm();
      setNotice("Facility service configuration saved.");
      await loadData();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function toggleValue(
    values: string[],
    value: string,
    setter: (next: string[]) => void
  ) {
    if (value === "ALL") {
      setter(values.includes("ALL") ? [] : ["ALL"]);
      return;
    }

    const withoutAll = values.filter((item) => item !== "ALL");
    setter(
      withoutAll.includes(value)
        ? withoutAll.filter((item) => item !== value)
        : [...withoutAll, value]
    );
  }

  const availableServices = services.filter((service) => service.is_active);

  return (
    <main className="mx-auto max-w-7xl space-y-8 p-4 md:p-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">
          Healthcare Service Configuration
        </h1>
        <p className="mt-2 max-w-4xl text-sm text-gray-600">
          Maintain the central healthcare service catalogue and configure
          services offered by your facility. Catalogue administration and
          facility configuration are controlled by backend permissions.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
          <p className="mt-1 text-xs">
            If this is a permission error, sign in with an authorized account.
            Your facility data remains protected by the backend.
          </p>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-md border border-green-300 bg-green-50 p-3 text-sm text-green-800"
        >
          {notice}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-gray-600">Loading service configuration…</p>
      ) : (
        <>
          <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  1. Service categories
                </h2>
                <p className="text-sm text-gray-600">
                  Organize the central catalogue into service areas.
                </p>
              </div>
              <span className="text-sm text-gray-500">
                {categories.length} active categories
              </span>
            </div>

            <form onSubmit={submitCategory} className="grid gap-3 md:grid-cols-2">
              <label className={labelClass}>
                Category code
                <input
                  className={inputClass}
                  value={categoryCode}
                  onChange={(e) => setCategoryCode(e.target.value)}
                  placeholder="e.g. outpatient-care"
                  required
                />
              </label>

              <label className={labelClass}>
                Category name
                <input
                  className={inputClass}
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  required
                />
              </label>

              <label className={labelClass}>
                Description
                <input
                  className={inputClass}
                  value={categoryDescription}
                  onChange={(e) => setCategoryDescription(e.target.value)}
                />
              </label>

              <label className={labelClass}>
                Display order
                <input
                  className={inputClass}
                  type="number"
                  value={categorySortOrder}
                  onChange={(e) => setCategorySortOrder(e.target.value)}
                />
              </label>

              <div className="flex gap-2 md:col-span-2">
                <button className={buttonClass} disabled={busy}>
                  {busy
                    ? "Saving…"
                    : categoryEditing
                      ? "Update category"
                      : "Create category"}
                </button>
                {categoryEditing !== null && (
                  <button
                    type="button"
                    className={secondaryButtonClass}
                    onClick={resetCategoryForm}
                  >
                    Cancel edit
                  </button>
                )}
              </div>
            </form>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="border-b bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-3">Code</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Order</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id} className="border-b">
                      <td className="p-3">{category.code}</td>
                      <td className="p-3">{category.name}</td>
                      <td className="p-3">{category.sort_order}</td>
                      <td className="p-3">
                        <button
                          type="button"
                          className="text-blue-700 hover:underline"
                          onClick={() => editCategory(category)}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                  {categories.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-4 text-gray-500">
                        No active categories are available. A superuser must
                        create the central catalogue categories.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  2. Healthcare services
                </h2>
                <p className="text-sm text-gray-600">
                  Define services, their category, care settings and applicable
                  facility-level metadata.
                </p>
              </div>
              <span className="text-sm text-gray-500">
                {services.length} active services
              </span>
            </div>

            <form onSubmit={submitService} className="grid gap-3 md:grid-cols-2">
              <label className={labelClass}>
                Category
                <select
                  className={inputClass}
                  value={serviceCategory}
                  onChange={(e) => setServiceCategory(e.target.value)}
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelClass}>
                Parent service (optional)
                <select
                  className={inputClass}
                  value={serviceParent}
                  onChange={(e) => setServiceParent(e.target.value)}
                >
                  <option value="">No parent service</option>
                  {services
                    .filter((service) => service.id !== serviceEditing)
                    .map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name}
                      </option>
                    ))}
                </select>
              </label>

              <label className={labelClass}>
                Service code
                <input
                  className={inputClass}
                  value={serviceCode}
                  onChange={(e) => setServiceCode(e.target.value)}
                  placeholder="e.g. general-outpatient"
                  required
                />
              </label>

              <label className={labelClass}>
                Service name
                <input
                  className={inputClass}
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  required
                />
              </label>

              <label className={labelClass}>
                Description
                <input
                  className={inputClass}
                  value={serviceDescription}
                  onChange={(e) => setServiceDescription(e.target.value)}
                />
              </label>

              <label className={labelClass}>
                Display order
                <input
                  className={inputClass}
                  type="number"
                  value={serviceSortOrder}
                  onChange={(e) => setServiceSortOrder(e.target.value)}
                />
              </label>

              <fieldset className="rounded-md border border-gray-200 p-3">
                <legend className="px-1 text-sm font-medium text-gray-700">
                  Care settings
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {CARE_SETTINGS.map((setting) => (
                    <label key={setting} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={careSettings.includes(setting)}
                        onChange={() =>
                          toggleValue(careSettings, setting, setCareSettings)
                        }
                      />
                      {setting.replaceAll("_", " ")}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="rounded-md border border-gray-200 p-3">
                <legend className="px-1 text-sm font-medium text-gray-700">
                  Applicable facility levels
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  {FACILITY_LEVELS.map((level) => (
                    <label key={level} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={facilityLevels.includes(level)}
                        onChange={() =>
                          toggleValue(facilityLevels, level, setFacilityLevels)
                        }
                      />
                      {level}
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Metadata only: the current Facility model has no facility-level
                  field, so this page does not automatically filter services by
                  facility level.
                </p>
              </fieldset>

              <label className="flex items-center gap-2 text-sm text-gray-700 md:col-span-2">
                <input
                  type="checkbox"
                  checked={isReferralDestination}
                  onChange={(e) => setIsReferralDestination(e.target.checked)}
                />
                This service may be used as a referral destination
              </label>

              <div className="flex gap-2 md:col-span-2">
                <button
                  className={buttonClass}
                  disabled={busy || categories.length === 0}
                >
                  {busy
                    ? "Saving…"
                    : serviceEditing
                      ? "Update service"
                      : "Create service"}
                </button>
                {serviceEditing !== null && (
                  <button
                    type="button"
                    className={secondaryButtonClass}
                    onClick={resetServiceForm}
                  >
                    Cancel edit
                  </button>
                )}
              </div>
            </form>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="border-b bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-3">Code</th>
                    <th className="p-3">Service</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Care settings</th>
                    <th className="p-3">Referral eligible</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((service) => (
                    <tr key={service.id} className="border-b">
                      <td className="p-3">{service.code}</td>
                      <td className="p-3">{service.name}</td>
                      <td className="p-3">{service.category_name || service.category}</td>
                      <td className="p-3">
                        {(service.care_settings || []).join(", ") || "—"}
                      </td>
                      <td className="p-3">
                        {service.is_referral_destination ? "Yes" : "No"}
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          className="text-blue-700 hover:underline"
                          onClick={() => editService(service)}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                  {services.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-4 text-gray-500">
                        No active services are available. A superuser must
                        populate the central catalogue before facilities can
                        configure their services.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                3. Facility service availability
              </h2>
              <p className="text-sm text-gray-600">
                Configure the services offered at the signed-in user’s facility.
                The backend determines the facility; it is not selectable here.
              </p>
            </div>

            <form
              onSubmit={submitFacilityService}
              className="grid gap-3 md:grid-cols-2"
            >
              <label className={labelClass}>
                Central healthcare service
                <select
                  className={inputClass}
                  value={facilityServiceId}
                  onChange={(e) => setFacilityServiceId(e.target.value)}
                  required
                >
                  <option value="">Select service</option>
                  {availableServices.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name} ({service.code})
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelClass}>
                HR department
                <select
                  className={inputClass}
                  value={facilityDepartment}
                  onChange={(e) => setFacilityDepartment(e.target.value)}
                >
                  <option value="">No department linked</option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelClass}>
                Local display name (optional)
                <input
                  className={inputClass}
                  value={localDisplayName}
                  onChange={(e) => setLocalDisplayName(e.target.value)}
                />
              </label>

              <label className={labelClass}>
                Notes
                <input
                  className={inputClass}
                  value={facilityNotes}
                  onChange={(e) => setFacilityNotes(e.target.value)}
                />
              </label>

              <div className="flex flex-wrap gap-5 md:col-span-2">
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                  />
                  Service available at this facility
                </label>

                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={acceptsReferrals}
                    onChange={(e) => setAcceptsReferrals(e.target.checked)}
                  />
                  Accepts referrals
                </label>
              </div>

              <div className="flex gap-2 md:col-span-2">
                <button
                  className={buttonClass}
                  disabled={busy || availableServices.length === 0}
                >
                  {busy
                    ? "Saving…"
                    : facilityEditing
                      ? "Update facility configuration"
                      : "Configure facility service"}
                </button>
                {facilityEditing !== null && (
                  <button
                    type="button"
                    className={secondaryButtonClass}
                    onClick={resetFacilityForm}
                  >
                    Cancel edit
                  </button>
                )}
              </div>
            </form>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="border-b bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-3">Service</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Available</th>
                    <th className="p-3">Accepts referrals</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {facilityServices.map((config) => (
                    <tr key={config.id} className="border-b">
                      <td className="p-3">
                        {config.local_display_name || config.service_name || config.service_code || config.service}
                      </td>
                      <td className="p-3">{config.department_name || "—"}</td>
                      <td className="p-3">{config.is_available ? "Yes" : "No"}</td>
                      <td className="p-3">{config.accepts_referrals ? "Yes" : "No"}</td>
                      <td className="p-3">
                        <button
                          type="button"
                          className="text-blue-700 hover:underline"
                          onClick={() => editFacilityService(config)}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                  {facilityServices.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-4 text-gray-500">
                        No services have been configured for this facility yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">
              4. Active referral destinations
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              These are the destinations currently returned by the facility-scoped
              referral endpoint. A service appears here only when it is active,
              enabled for referrals in the central catalogue, and configured as
              available and accepting referrals at this facility.
            </p>

            {referralDestinations.length > 0 ? (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-gray-800">
                {referralDestinations.map((service) => (
                  <li key={service.id}>
                    {service.name}
                    {service.category_name ? ` — ${service.category_name}` : ""}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-gray-500">
                No eligible referral destinations are currently configured.
              </p>
            )}
          </section>
        </>
      )}
    </main>
  );
}