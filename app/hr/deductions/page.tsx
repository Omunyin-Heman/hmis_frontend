"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  WalletCards,
  Banknote,
  ReceiptText,
  CircleDollarSign,
  AlertCircle,
  ChevronDown,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

import DashboardLayout from "@/app/components/layout/DashboardLayout";

import {
  getDeductions,
  createDeduction,
  updateDeduction,
  deleteDeduction,
  getStaff,
} from "@/app/lib/api";

interface Deduction {
  id: number;
  staff: number;
  deduction_type: "TAX" | "NHIF" | "NSSF" | "LOAN" | "OTHER" | string;
  amount: string | number;
  description?: string | null;
  is_active: boolean;
  facility?: number;
}

interface StaffMember {
  id: number;
  user: number;
  staff_id: string;
  role: string;
  department?: number | null;
  phone?: string | null;
  is_active: boolean;
}

type ModalMode = "create" | "edit" | null;

interface DeductionForm {
  staff: string;
  deduction_type: string;
  amount: string;
  description: string;
  is_active: boolean;
}

const EMPTY_FORM: DeductionForm = {
  staff: "",
  deduction_type: "TAX",
  amount: "",
  description: "",
  is_active: true,
};

const DEDUCTION_TYPES = [
  {
    value: "TAX",
    label: "Tax",
  },
  {
    value: "NHIF",
    label: "NHIF",
  },
  {
    value: "NSSF",
    label: "NSSF",
  },
  {
    value: "LOAN",
    label: "Loan",
  },
  {
    value: "OTHER",
    label: "Other",
  },
];

function money(value?: string | number | null) {
  const amount = Number(value || 0);

  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isNaN(amount) ? 0 : amount);
}

function numberValue(value?: string | number | null) {
  const amount = Number(value || 0);

  return Number.isNaN(amount) ? 0 : amount;
}

function getDeductionTypeLabel(type?: string | null) {
  const found = DEDUCTION_TYPES.find(
    (item) => item.value === type
  );

  return found?.label || type || "Other";
}

function getDeductionTypeClass(type?: string | null) {
  switch (type) {
    case "TAX":
      return "bg-red-50 text-red-700 ring-red-200";

    case "NHIF":
      return "bg-blue-50 text-blue-700 ring-blue-200";

    case "NSSF":
      return "bg-purple-50 text-purple-700 ring-purple-200";

    case "LOAN":
      return "bg-amber-50 text-amber-700 ring-amber-200";

    default:
      return "bg-slate-100 text-slate-700 ring-slate-200";
  }
}

function LoadingTable() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="animate-pulse">
        <div className="h-12 bg-slate-100" />

        {[1, 2, 3, 4, 5].map((item) => (
          <div
            key={item}
            className="flex h-20 items-center gap-6 border-t border-slate-100 px-6"
          >
            <div className="h-10 w-10 rounded-xl bg-slate-200" />
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-4 w-24 rounded bg-slate-200" />
            <div className="h-4 w-28 rounded bg-slate-200" />
            <div className="h-4 w-24 rounded bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ElementType;
  iconClass: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {subtitle}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

export default function DeductionsPage() {
  const [deductions, setDeductions] = useState<Deduction[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [modalMode, setModalMode] =
    useState<ModalMode>(null);

  const [selectedDeduction, setSelectedDeduction] =
    useState<Deduction | null>(null);

  const [form, setForm] =
    useState<DeductionForm>(EMPTY_FORM);

  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] =
    useState<Deduction | null>(null);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [deductionData, staffData] =
        await Promise.all([
          getDeductions(),
          getStaff(),
        ]);

      setDeductions(
        Array.isArray(deductionData)
          ? deductionData
          : deductionData?.results || []
      );

      setStaff(
        Array.isArray(staffData)
          ? staffData
          : staffData?.results || []
      );
    } catch (err) {
      console.error(err);

      setError(
        "Unable to load deductions. Please check your session and backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const totalDeductionAmount = useMemo(
    () =>
      deductions.reduce(
        (total, item) =>
          total + numberValue(item.amount),
        0
      ),
    [deductions]
  );

  const activeDeductionAmount = useMemo(
    () =>
      deductions
        .filter((item) => item.is_active)
        .reduce(
          (total, item) =>
            total + numberValue(item.amount),
          0
        ),
    [deductions]
  );

  const activeDeductions = useMemo(
    () =>
      deductions.filter(
        (item) => item.is_active
      ).length,
    [deductions]
  );

  const taxDeductionAmount = useMemo(
    () =>
      deductions
        .filter(
          (item) =>
            item.deduction_type === "TAX"
        )
        .reduce(
          (total, item) =>
            total + numberValue(item.amount),
          0
        ),
    [deductions]
  );

  const filteredDeductions = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return deductions;
    }

    return deductions.filter((item) => {
      const member = staff.find(
        (staffMember) =>
          staffMember.id === item.staff
      );

      const deductionType =
        getDeductionTypeLabel(
          item.deduction_type
        ).toLowerCase();

      const description =
        item.description
          ?.toLowerCase()
          .trim() || "";

      return (
        member?.staff_id
          ?.toLowerCase()
          .includes(query) ||
        member?.role
          ?.toLowerCase()
          .includes(query) ||
        member?.phone
          ?.toLowerCase()
          .includes(query) ||
        deductionType.includes(query) ||
        description.includes(query) ||
        String(item.staff).includes(query) ||
        String(item.amount).includes(query)
      );
    });
  }, [deductions, staff, search]);

  function getStaffMember(staffId: number) {
    return staff.find(
      (item) => item.id === staffId
    );
  }

  function getStaffName(staffId: number) {
    const member = getStaffMember(staffId);

    if (!member) {
      return `Staff #${staffId}`;
    }

    return member.staff_id;
  }

  function getStaffRole(staffId: number) {
    return (
      getStaffMember(staffId)?.role ||
      "Staff"
    );
  }

  function openCreateModal() {
    setSelectedDeduction(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalMode("create");
  }

  function openEditModal(
    deduction: Deduction
  ) {
    setSelectedDeduction(deduction);

    setForm({
      staff: String(deduction.staff),
      deduction_type:
        deduction.deduction_type || "OTHER",
      amount: String(
        deduction.amount ?? ""
      ),
      description:
        deduction.description ?? "",
      is_active: Boolean(
        deduction.is_active
      ),
    });

    setFormError("");
    setModalMode("edit");
  }

  function closeModal() {
    if (saving) return;

    setModalMode(null);
    setSelectedDeduction(null);
    setForm(EMPTY_FORM);
    setFormError("");
  }

  function updateForm(
    field: keyof DeductionForm,
    value: string | boolean
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setFormError("");

    if (!form.staff) {
      setFormError(
        "Please select a staff member."
      );
      return;
    }

    if (
      !form.amount ||
      numberValue(form.amount) <= 0
    ) {
      setFormError(
        "Deduction amount must be greater than zero."
      );
      return;
    }

    if (numberValue(form.amount) < 0) {
      setFormError(
        "Deduction amount cannot be negative."
      );
      return;
    }

    if (!form.deduction_type) {
      setFormError(
        "Please select a deduction type."
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        staff: Number(form.staff),
        deduction_type:
          form.deduction_type,
        amount: Number(form.amount),
        description:
          form.description.trim() || null,
        is_active: form.is_active,
      };

      if (modalMode === "create") {
        await createDeduction(payload);
      } else if (
        modalMode === "edit" &&
        selectedDeduction
      ) {
        await updateDeduction(
          selectedDeduction.id,
          payload
        );
      }

      closeModal();

      await loadData();
    } catch (err) {
      console.error(err);

      setFormError(
        "Unable to save deduction. Please verify the staff member and deduction details."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    try {
      setSaving(true);
      setError("");

      await deleteDeduction(
        deleteTarget.id
      );

      setDeleteTarget(null);

      await loadData();
    } catch (err) {
      console.error(err);

      setError(
        "Unable to delete this deduction."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(
    deduction: Deduction
  ) {
    try {
      setSaving(true);
      setError("");

      await updateDeduction(
        deduction.id,
        {
          is_active:
            !deduction.is_active,
        }
      );

      await loadData();
    } catch (err) {
      console.error(err);

      setError(
        "Unable to update deduction status."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-7">

        {/* HEADER */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <span>Human Resources</span>
              <span>/</span>
              <span className="text-blue-600">
                Deductions
              </span>
            </div>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Deductions
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage statutory and staff-specific
              payroll deductions including tax,
              NHIF, NSSF, loans and other deductions.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={loadData}
              disabled={loading || saving}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={
                  loading
                    ? "animate-spin"
                    : ""
                }
              />

              Refresh
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus size={18} />

              Add Deduction
            </button>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <div className="flex items-center gap-2">
              <AlertCircle size={17} />

              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={() => setError("")}
              className="font-bold text-red-500 hover:text-red-700"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Total Deductions"
            value={String(
              deductions.length
            )}
            subtitle="Configured deduction records"
            icon={ReceiptText}
            iconClass="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Active Deductions"
            value={String(
              activeDeductions
            )}
            subtitle="Currently applied deductions"
            icon={WalletCards}
            iconClass="bg-emerald-50 text-emerald-600"
          />

          <StatCard
            title="Total Amount"
            value={money(
              totalDeductionAmount
            )}
            subtitle="Combined deduction value"
            icon={Banknote}
            iconClass="bg-amber-50 text-amber-600"
          />

          <StatCard
            title="Tax Deductions"
            value={money(
              taxDeductionAmount
            )}
            subtitle="Combined tax deductions"
            icon={CircleDollarSign}
            iconClass="bg-red-50 text-red-600"
          />

        </div>

        {/* ACTIVE PAYROLL SUMMARY */}
        <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-bold text-slate-800">
                Active Payroll Deductions
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Only deductions marked as active
                should normally be considered during
                payroll processing.
              </p>
            </div>

            <div className="text-left md:text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Active deduction value
              </p>

              <p className="mt-1 text-2xl font-bold text-blue-700">
                {money(activeDeductionAmount)}
              </p>
            </div>
          </div>
        </div>

        {/* SEARCH */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="relative max-w-xl">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search staff ID, role, deduction type, description or amount..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {search && (
            <div className="mt-3 border-t border-slate-100 pt-3">
              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {filteredDeductions.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {deductions.length}
                </span>{" "}
                deductions
              </p>
            </div>
          )}
        </div>

        {/* TABLE */}
        {loading ? (
          <LoadingTable />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* TABLE HEADER */}
            <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-slate-800">
                  Deduction Register
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {filteredDeductions.length} deduction
                  {filteredDeductions.length === 1
                    ? ""
                    : "s"} displayed
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <WalletCards
                  size={15}
                  className="text-blue-500"
                />

                Payroll deduction configuration
              </div>
            </div>

            {filteredDeductions.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <ReceiptText size={26} />
                </div>

                <h3 className="mt-4 font-semibold text-slate-800">
                  No deductions found
                </h3>

                <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                  {search
                    ? "No deductions match your search."
                    : "No deductions have been configured yet."}
                </p>

                {search ? (
                  <button
                    type="button"
                    onClick={() =>
                      setSearch("")
                    }
                    className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Clear search
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Add deduction
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-[1100px] w-full text-left text-sm">

                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">
                        Staff
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Deduction Type
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Amount
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Description
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Status
                      </th>

                      <th className="px-6 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredDeductions.map(
                      (item) => (
                        <tr
                          key={item.id}
                          className="transition hover:bg-slate-50"
                        >

                          {/* STAFF */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">
                                {getStaffName(
                                  item.staff
                                )
                                  .slice(0, 2)
                                  .toUpperCase()}
                              </div>

                              <div>
                                <p className="font-semibold text-slate-800">
                                  {getStaffName(
                                    item.staff
                                  )}
                                </p>

                                <p className="mt-0.5 text-xs text-slate-500">
                                  {getStaffRole(
                                    item.staff
                                  )}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* TYPE */}
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ring-1 ${getDeductionTypeClass(
                                item.deduction_type
                              )}`}
                            >
                              {getDeductionTypeLabel(
                                item.deduction_type
                              )}
                            </span>
                          </td>

                          {/* AMOUNT */}
                          <td className="px-6 py-4 font-semibold text-slate-700">
                            {money(item.amount)}
                          </td>

                          {/* DESCRIPTION */}
                          <td className="max-w-[280px] px-6 py-4">
                            <p className="truncate text-slate-600">
                              {item.description ||
                                "No description"}
                            </p>
                          </td>

                          {/* STATUS */}
                          <td className="px-6 py-4">
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleActive(
                                  item
                                )
                              }
                              disabled={saving}
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 transition ${
                                item.is_active
                                  ? "bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100"
                                  : "bg-slate-100 text-slate-600 ring-slate-200 hover:bg-slate-200"
                              }`}
                              title={
                                item.is_active
                                  ? "Click to deactivate"
                                  : "Click to activate"
                              }
                            >
                              {item.is_active ? (
                                <ToggleRight
                                  size={15}
                                />
                              ) : (
                                <ToggleLeft
                                  size={15}
                                />
                              )}

                              {item.is_active
                                ? "Active"
                                : "Inactive"}
                            </button>
                          </td>

                          {/* ACTIONS */}
                          <td className="px-6 py-4">
                            <div className="flex justify-end gap-2">

                              <button
                                type="button"
                                onClick={() =>
                                  openEditModal(
                                    item
                                  )
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                                title="Edit deduction"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget(
                                    item
                                  )
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                title="Delete deduction"
                              >
                                <Trash2 size={16} />
                              </button>

                            </div>
                          </td>

                        </tr>
                      )
                    )}
                  </tbody>

                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {modalMode === "create"
                    ? "Add Deduction"
                    : "Edit Deduction"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {modalMode === "create"
                    ? "Configure a payroll deduction for a staff member."
                    : "Update the selected payroll deduction."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="space-y-5 px-6 py-6">

                {/* FORM ERROR */}
                {formError && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle
                      size={17}
                      className="mt-0.5 shrink-0"
                    />

                    <span>{formError}</span>
                  </div>
                )}

                {/* STAFF */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Staff Member
                    <span className="ml-1 text-red-500">
                      *
                    </span>
                  </label>

                  <div className="relative">
                    <select
                      value={form.staff}
                      onChange={(event) =>
                        updateForm(
                          "staff",
                          event.target.value
                        )
                      }
                      disabled={
                        saving ||
                        modalMode === "edit"
                      }
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-9 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-500"
                    >
                      <option value="">
                        Select staff member
                      </option>

                      {staff
                        .filter(
                          (member) =>
                            member.is_active ||
                            String(
                              member.id
                            ) === form.staff
                        )
                        .map((member) => (
                          <option
                            key={member.id}
                            value={member.id}
                          >
                            {member.staff_id} —{" "}
                            {member.role}
                          </option>
                        ))}
                    </select>

                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>

                  {modalMode === "edit" && (
                    <p className="mt-1.5 text-xs text-slate-500">
                      Staff assignment cannot be
                      changed when editing a deduction.
                    </p>
                  )}
                </div>

                {/* DEDUCTION TYPE */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Deduction Type
                    <span className="ml-1 text-red-500">
                      *
                    </span>
                  </label>

                  <div className="relative">
                    <select
                      value={
                        form.deduction_type
                      }
                      onChange={(event) =>
                        updateForm(
                          "deduction_type",
                          event.target.value
                        )
                      }
                      disabled={saving}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-9 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    >
                      {DEDUCTION_TYPES.map(
                        (type) => (
                          <option
                            key={type.value}
                            value={type.value}
                          >
                            {type.label}
                          </option>
                        )
                      )}
                    </select>

                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </div>

                {/* AMOUNT */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Deduction Amount
                    <span className="ml-1 text-red-500">
                      *
                    </span>
                  </label>

                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                      KES
                    </span>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.amount}
                      onChange={(event) =>
                        updateForm(
                          "amount",
                          event.target.value
                        )
                      }
                      disabled={saving}
                      placeholder="0.00"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-12 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    />
                  </div>
                </div>

                {/* DESCRIPTION */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Description
                  </label>

                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      updateForm(
                        "description",
                        event.target.value
                      )
                    }
                    disabled={saving}
                    rows={3}
                    maxLength={255}
                    placeholder="Enter an optional description..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  />

                  <p className="mt-1 text-right text-xs text-slate-400">
                    {form.description.length}/255
                  </p>
                </div>

                {/* ACTIVE STATUS */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Deduction Status
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Active deductions can be considered
                        during payroll processing.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateForm(
                          "is_active",
                          !form.is_active
                        )
                      }
                      disabled={saving}
                      className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                        form.is_active
                          ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                          : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                      }`}
                    >
                      {form.is_active ? (
                        <>
                          <ToggleRight
                            size={18}
                          />
                          Active
                        </>
                      ) : (
                        <>
                          <ToggleLeft
                            size={18}
                          />
                          Inactive
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* PREVIEW */}
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                        Deduction Preview
                      </p>

                      <p className="mt-1 text-xs text-amber-600">
                        This amount will be stored against
                        the selected staff member.
                      </p>
                    </div>

                    <p className="text-xl font-bold text-amber-700">
                      {money(form.amount)}
                    </p>
                  </div>
                </div>

              </div>

              {/* FOOTER */}
              <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && (
                    <RefreshCw
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {modalMode === "create"
                    ? "Add Deduction"
                    : "Save Changes"}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={21} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Delete Deduction?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              You are about to delete the{" "}
              <span className="font-semibold text-slate-700">
                {getDeductionTypeLabel(
                  deleteTarget.deduction_type
                )}
              </span>{" "}
              deduction for{" "}
              <span className="font-semibold text-slate-700">
                {getStaffName(
                  deleteTarget.staff
                )}
              </span>
              .
            </p>

            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-700">
              This action cannot be undone. The
              deduction record will be permanently
              removed from the payroll register.
            </div>

            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={() =>
                  setDeleteTarget(null)
                }
                disabled={saving}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving && (
                  <RefreshCw
                    size={16}
                    className="animate-spin"
                  />
                )}

                Delete Deduction
              </button>

            </div>
          </div>
        </div>
      )}

    </DashboardLayout>
  );
}

