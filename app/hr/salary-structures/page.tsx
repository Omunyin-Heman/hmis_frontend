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
  Wallet,
  Banknote,
  TrendingUp,
  Calculator,
  AlertCircle,
  ChevronDown,
} from "lucide-react";

import DashboardLayout from "@/app/components/layout/DashboardLayout";

import {
  getSalaryStructures,
  createSalaryStructure,
  updateSalaryStructure,
  deleteSalaryStructure,
  getStaff,
} from "@/app/lib/api";

interface SalaryStructure {
  id: number;
  staff: number;
  basic_salary: string | number;
  house_allowance: string | number;
  medical_allowance: string | number;
  transport_allowance: string | number;
  total_earnings: string | number;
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

interface SalaryForm {
  staff: string;
  basic_salary: string;
  house_allowance: string;
  medical_allowance: string;
  transport_allowance: string;
}

const EMPTY_FORM: SalaryForm = {
  staff: "",
  basic_salary: "",
  house_allowance: "0",
  medical_allowance: "0",
  transport_allowance: "0",
};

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

export default function SalaryStructuresPage() {
  const [salaryStructures, setSalaryStructures] = useState<
    SalaryStructure[]
  >([]);

  const [staff, setStaff] = useState<StaffMember[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [modalMode, setModalMode] =
    useState<ModalMode>(null);

  const [selectedStructure, setSelectedStructure] =
    useState<SalaryStructure | null>(null);

  const [form, setForm] =
    useState<SalaryForm>(EMPTY_FORM);

  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] =
    useState<SalaryStructure | null>(null);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [salaryData, staffData] =
        await Promise.all([
          getSalaryStructures(),
          getStaff(),
        ]);

      setSalaryStructures(
        Array.isArray(salaryData)
          ? salaryData
          : salaryData?.results || []
      );

      setStaff(
        Array.isArray(staffData)
          ? staffData
          : staffData?.results || []
      );
    } catch (err) {
      console.error(err);

      setError(
        "Unable to load salary structures. Please check your session and backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const totalBasicSalary = useMemo(
    () =>
      salaryStructures.reduce(
        (total, item) =>
          total + numberValue(item.basic_salary),
        0
      ),
    [salaryStructures]
  );

  const totalAllowances = useMemo(
    () =>
      salaryStructures.reduce(
        (total, item) =>
          total +
          numberValue(item.house_allowance) +
          numberValue(item.medical_allowance) +
          numberValue(item.transport_allowance),
        0
      ),
    [salaryStructures]
  );

  const totalPayroll = useMemo(
    () =>
      salaryStructures.reduce(
        (total, item) =>
          total + numberValue(item.total_earnings),
        0
      ),
    [salaryStructures]
  );

  const filteredStructures = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return salaryStructures;
    }

    return salaryStructures.filter((item) => {
      const member = staff.find(
        (staffMember) =>
          staffMember.id === item.staff
      );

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
        String(item.staff).includes(query)
      );
    });
  }, [salaryStructures, staff, search]);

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
      getStaffMember(staffId)?.role || "Staff"
    );
  }

  function openCreateModal() {
    setSelectedStructure(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalMode("create");
  }

  function openEditModal(
    structure: SalaryStructure
  ) {
    setSelectedStructure(structure);

    setForm({
      staff: String(structure.staff),
      basic_salary: String(
        structure.basic_salary ?? ""
      ),
      house_allowance: String(
        structure.house_allowance ?? 0
      ),
      medical_allowance: String(
        structure.medical_allowance ?? 0
      ),
      transport_allowance: String(
        structure.transport_allowance ?? 0
      ),
    });

    setFormError("");
    setModalMode("edit");
  }

  function closeModal() {
    if (saving) return;

    setModalMode(null);
    setSelectedStructure(null);
    setForm(EMPTY_FORM);
    setFormError("");
  }

  function updateForm(
    field: keyof SalaryForm,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function calculateFormTotal() {
    return (
      numberValue(form.basic_salary) +
      numberValue(form.house_allowance) +
      numberValue(form.medical_allowance) +
      numberValue(form.transport_allowance)
    );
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
      !form.basic_salary ||
      numberValue(form.basic_salary) <= 0
    ) {
      setFormError(
        "Basic salary must be greater than zero."
      );
      return;
    }

    const allowances = [
      form.house_allowance,
      form.medical_allowance,
      form.transport_allowance,
    ];

    if (
      allowances.some(
        (value) =>
          value !== "" &&
          numberValue(value) < 0
      )
    ) {
      setFormError(
        "Allowances cannot be negative."
      );
      return;
    }

    if (modalMode === "create") {
      const alreadyExists =
        salaryStructures.some(
          (item) =>
            String(item.staff) === form.staff
        );

      if (alreadyExists) {
        setFormError(
          "This staff member already has a salary structure. Please edit the existing structure instead."
        );
        return;
      }
    }

    try {
      setSaving(true);

      const payload = {
        staff: Number(form.staff),
        basic_salary: Number(
          form.basic_salary
        ),
        house_allowance: Number(
          form.house_allowance || 0
        ),
        medical_allowance: Number(
          form.medical_allowance || 0
        ),
        transport_allowance: Number(
          form.transport_allowance || 0
        ),
      };

      if (modalMode === "create") {
        await createSalaryStructure(
          payload
        );
      } else if (
        modalMode === "edit" &&
        selectedStructure
      ) {
        await updateSalaryStructure(
          selectedStructure.id,
          payload
        );
      }

      closeModal();

      await loadData();
    } catch (err) {
      console.error(err);

      setFormError(
        "Unable to save salary structure. Please verify the staff member and salary details."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    const targetId = deleteTarget.id;

    try {
        setSaving(true);
        setError("");

        await deleteSalaryStructure(targetId);

        // Remove it immediately from the UI
        setSalaryStructures((current) =>
        current.filter((item) => item.id !== targetId)
        );

        setDeleteTarget(null);

        // Refresh from backend
        await loadData();
    } catch (err) {
        console.error(err);

        const message =
        err instanceof Error
            ? err.message
            : String(err);

        // If the backend says it no longer exists,
        // treat it as already deleted.
        if (
        message.includes(
            "No SalaryStructure matches the given query"
        )
        ) {
        setSalaryStructures((current) =>
            current.filter((item) => item.id !== targetId)
        );

        setDeleteTarget(null);

        await loadData();
        return;
        }

        setError(
        "Unable to delete this salary structure."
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
                Salary Structures
              </span>
            </div>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Salary Structures
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage staff salary structures,
              allowances and total monthly
              earnings from one centralized
              payroll workspace.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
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

              Add Salary Structure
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
            title="Salary Structures"
            value={String(
              salaryStructures.length
            )}
            subtitle="Configured staff salaries"
            icon={Users}
            iconClass="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Basic Salaries"
            value={money(totalBasicSalary)}
            subtitle="Combined basic salary"
            icon={Banknote}
            iconClass="bg-emerald-50 text-emerald-600"
          />

          <StatCard
            title="Allowances"
            value={money(totalAllowances)}
            subtitle="Combined staff allowances"
            icon={TrendingUp}
            iconClass="bg-amber-50 text-amber-600"
          />

          <StatCard
            title="Total Payroll"
            value={money(totalPayroll)}
            subtitle="Combined total earnings"
            icon={Calculator}
            iconClass="bg-purple-50 text-purple-600"
          />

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
              placeholder="Search staff ID, role, phone or staff number..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {search && (
            <div className="mt-3 border-t border-slate-100 pt-3">
              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {filteredStructures.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {salaryStructures.length}
                </span>{" "}
                salary structures
              </p>
            </div>
          )}
        </div>

        {/* TABLE */}
        {loading ? (
          <LoadingTable />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-slate-800">
                  Salary Register
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {filteredStructures.length} salary structure
                  {filteredStructures.length === 1
                    ? ""
                    : "s"} displayed
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Wallet
                  size={15}
                  className="text-blue-500"
                />

                Staff payroll configuration
              </div>
            </div>

            {filteredStructures.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Wallet size={26} />
                </div>

                <h3 className="mt-4 font-semibold text-slate-800">
                  No salary structures found
                </h3>

                <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                  {search
                    ? "No salary structures match your search."
                    : "No salary structures have been configured yet."}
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
                    Add salary structure
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-[1200px] w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">
                        Staff
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Basic Salary
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        House
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Medical
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Transport
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Total Earnings
                      </th>

                      <th className="px-6 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredStructures.map(
                      (item) => (
                        <tr
                          key={item.id}
                          className="transition hover:bg-slate-50"
                        >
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

                          <td className="px-6 py-4 font-semibold text-slate-700">
                            {money(
                              item.basic_salary
                            )}
                          </td>

                          <td className="px-6 py-4 text-slate-600">
                            {money(
                              item.house_allowance
                            )}
                          </td>

                          <td className="px-6 py-4 text-slate-600">
                            {money(
                              item.medical_allowance
                            )}
                          </td>

                          <td className="px-6 py-4 text-slate-600">
                            {money(
                              item.transport_allowance
                            )}
                          </td>

                          <td className="px-6 py-4">
                            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                              {money(
                                item.total_earnings
                              )}
                            </span>
                          </td>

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
                                title="Edit salary structure"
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
                                title="Delete salary structure"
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

            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {modalMode === "create"
                    ? "Add Salary Structure"
                    : "Edit Salary Structure"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {modalMode === "create"
                    ? "Configure salary and allowances for a staff member."
                    : "Update the selected staff salary structure."}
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
                            String(member.id) ===
                              form.staff
                        )
                        .filter((member) => {
                          if (
                            modalMode ===
                            "edit"
                          ) {
                            return true;
                          }

                          return !salaryStructures.some(
                            (structure) =>
                              structure.staff ===
                              member.id
                          );
                        })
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
                      changed when editing a salary
                      structure.
                    </p>
                  )}
                </div>

                {/* BASIC SALARY */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Basic Salary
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
                      value={
                        form.basic_salary
                      }
                      onChange={(event) =>
                        updateForm(
                          "basic_salary",
                          event.target.value
                        )
                      }
                      disabled={saving}
                      placeholder="0.00"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-12 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    />
                  </div>
                </div>

                {/* ALLOWANCES */}
                <div>
                  <div className="mb-3">
                    <h3 className="text-sm font-bold text-slate-800">
                      Allowances
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Enter any applicable monthly
                      staff allowances.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                    {/* HOUSE */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                        House Allowance
                      </label>

                      <div className="relative">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                          KES
                        </span>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={
                            form.house_allowance
                          }
                          onChange={(event) =>
                            updateForm(
                              "house_allowance",
                              event.target.value
                            )
                          }
                          disabled={saving}
                          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-12 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                        />
                      </div>
                    </div>

                    {/* MEDICAL */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                        Medical Allowance
                      </label>

                      <div className="relative">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                          KES
                        </span>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={
                            form.medical_allowance
                          }
                          onChange={(event) =>
                            updateForm(
                              "medical_allowance",
                              event.target.value
                            )
                          }
                          disabled={saving}
                          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-12 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                        />
                      </div>
                    </div>

                    {/* TRANSPORT */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                        Transport Allowance
                      </label>

                      <div className="relative">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                          KES
                        </span>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={
                            form.transport_allowance
                          }
                          onChange={(event) =>
                            updateForm(
                              "transport_allowance",
                              event.target.value
                            )
                          }
                          disabled={saving}
                          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-12 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                        />
                      </div>
                    </div>

                  </div>
                </div>

                {/* TOTAL PREVIEW */}
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                        Total Earnings Preview
                      </p>

                      <p className="mt-1 text-xs text-emerald-600">
                        Django will calculate the final
                        total earnings after saving.
                      </p>
                    </div>

                    <p className="text-xl font-bold text-emerald-700">
                      {money(
                        calculateFormTotal()
                      )}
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
                    ? "Add Salary Structure"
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
              Delete Salary Structure?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              You are about to delete the salary
              structure for{" "}
              <span className="font-semibold text-slate-700">
                {getStaffName(
                  deleteTarget.staff
                )}
              </span>
              .
            </p>

            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-700">
              This action cannot be undone. The
              salary configuration will be permanently
              removed from the HR payroll register.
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

                Delete Salary Structure
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
