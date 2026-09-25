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
  Building2,
  Phone,
  UserCheck,
  UserX,
  CalendarDays,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";

import DashboardLayout from "@/app/components/layout/DashboardLayout";

import {
  getStaff,
  getDepartments,
  createStaff,
  updateStaff,
  deleteStaff,
} from "@/app/lib/api";

/* ==========================================================
   TYPES
========================================================== */

interface StaffMember {
  id: number;
  user: number;
  staff_id: string;
  role: string;
  department?: number | null;
  phone?: string | null;
  is_active: boolean;
  date_joined: string;
  facility?: number;
}

interface Department {
  id: number;
  name: string;
  description?: string | null;
}

interface StaffFormData {
  user: string;
  staff_id: string;
  role: string;
  department: string;
  phone: string;
  is_active: boolean;
}

type ModalMode = "create" | "edit" | null;

/* ==========================================================
   CONSTANTS
========================================================== */

const ROLE_OPTIONS = [
  { value: "DOCTOR", label: "Doctor" },
  { value: "NURSE", label: "Nurse" },
  { value: "ADMIN", label: "Admin" },
  { value: "RECEPTIONIST", label: "Receptionist" },
  { value: "NUTRITIONIST", label: "Nutritionist" },
  { value: "LAB", label: "Laboratory Technician" },
  { value: "PHARMACY", label: "Pharmacist" },
  { value: "RADIOGRAPHER", label: "Radiographer" },
  { value: "DENTIST", label: "Dentist" },
  { value: "OPTOMETRIST", label: "Optometrist" },
  { value: "PHYSIOTHERAPIST", label: "Physiotherapist" },
  { value: "PSYCHOLOGIST", label: "Psychologist" },
  {
    value: "OCCUPATIONAL_THERAPIST",
    label: "Occupational Therapist",
  },
  {
    value: "ORTHOPAEDIC_TRAUMA",
    label: "Orthopaedic & Trauma",
  },
];

const EMPTY_FORM: StaffFormData = {
  user: "",
  staff_id: "",
  role: "NURSE",
  department: "",
  phone: "",
  is_active: true,
};

/* ==========================================================
   HELPERS
========================================================== */

function getRoleLabel(role: string) {
  return (
    ROLE_OPTIONS.find((item) => item.value === role)?.label ||
    role
  );
}

function getDepartmentName(
  departmentId: number | null | undefined,
  departments: Department[]
) {
  if (!departmentId) {
    return "Unassigned";
  }

  return (
    departments.find(
      (department) => department.id === departmentId
    )?.name || `Department #${departmentId}`
  );
}

function formatDate(dateString?: string) {
  if (!dateString) {
    return "—";
  }

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return date.toLocaleDateString("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusClasses(isActive: boolean) {
  return isActive
    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
    : "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
}

/* ==========================================================
   STAT CARD
========================================================== */

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ElementType;
  iconClass: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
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

/* ==========================================================
   LOADING TABLE
========================================================== */

function LoadingTable() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="animate-pulse">
        <div className="h-14 bg-slate-100" />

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

/* ==========================================================
   PAGE
========================================================== */

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  /* ========================================================
     FILTERS
  ======================================================== */

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  /* ========================================================
     MODALS
  ======================================================== */

  const [modalMode, setModalMode] =
    useState<ModalMode>(null);

  const [selectedStaff, setSelectedStaff] =
    useState<StaffMember | null>(null);

  const [deleteTarget, setDeleteTarget] =
    useState<StaffMember | null>(null);

  const [form, setForm] =
    useState<StaffFormData>(EMPTY_FORM);

  const [formError, setFormError] = useState("");

  /* ========================================================
     LOAD DATA
  ======================================================== */

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [staffData, departmentData] =
        await Promise.all([
          getStaff(),
          getDepartments(),
        ]);

      const normalizedStaff = Array.isArray(staffData)
        ? staffData
        : staffData?.results || [];

      const normalizedDepartments =
        Array.isArray(departmentData)
          ? departmentData
          : departmentData?.results || [];

      setStaff(normalizedStaff);
      setDepartments(normalizedDepartments);
    } catch (err) {
      console.error("HR staff loading error:", err);

      setError(
        "Unable to load staff records. Please check your session and backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  /* ========================================================
     STATISTICS
  ======================================================== */

  const activeStaff = useMemo(
    () =>
      staff.filter(
        (item) => item.is_active
      ),
    [staff]
  );

  const inactiveStaff = useMemo(
    () =>
      staff.filter(
        (item) => !item.is_active
      ),
    [staff]
  );

  /* ========================================================
     FILTERED STAFF
  ======================================================== */

  const filteredStaff = useMemo(() => {
    const query = search.trim().toLowerCase();

    return staff.filter((item) => {
      const matchesSearch =
        !query ||
        item.staff_id
          ?.toLowerCase()
          .includes(query) ||
        item.phone
          ?.toLowerCase()
          .includes(query) ||
        String(item.user).includes(query);

      const matchesRole =
        !roleFilter ||
        item.role === roleFilter;

      const matchesDepartment =
        !departmentFilter ||
        String(item.department || "") ===
          departmentFilter;

      const matchesStatus =
        !statusFilter ||
        (statusFilter === "active"
          ? item.is_active
          : !item.is_active);

      return (
        matchesSearch &&
        matchesRole &&
        matchesDepartment &&
        matchesStatus
      );
    });
  }, [
    staff,
    search,
    roleFilter,
    departmentFilter,
    statusFilter,
  ]);

  const hasFilters =
    Boolean(search) ||
    Boolean(roleFilter) ||
    Boolean(departmentFilter) ||
    Boolean(statusFilter);

  /* ========================================================
     FORM HELPERS
  ======================================================== */

  function updateForm(
    field: keyof StaffFormData,
    value: string | boolean
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function openCreateModal() {
    setSelectedStaff(null);
    setForm({ ...EMPTY_FORM });
    setFormError("");
    setModalMode("create");
  }

  function openEditModal(item: StaffMember) {
    setSelectedStaff(item);

    setForm({
      user: String(item.user || ""),
      staff_id: item.staff_id || "",
      role: item.role || "NURSE",
      department: item.department
        ? String(item.department)
        : "",
      phone: item.phone || "",
      is_active: item.is_active,
    });

    setFormError("");
    setModalMode("edit");
  }

  function closeModal() {
    if (saving) {
      return;
    }

    setModalMode(null);
    setSelectedStaff(null);
    setForm({ ...EMPTY_FORM });
    setFormError("");
  }

  function clearFilters() {
    setSearch("");
    setRoleFilter("");
    setDepartmentFilter("");
    setStatusFilter("");
  }

  /* ========================================================
     CREATE / UPDATE
  ======================================================== */

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setFormError("");

    if (!form.user.trim()) {
      setFormError(
        "User ID is required."
      );
      return;
    }

    if (!form.staff_id.trim()) {
      setFormError(
        "Staff ID is required."
      );
      return;
    }

    if (!form.role) {
      setFormError(
        "Please select a staff role."
      );
      return;
    }

    const userId = Number(form.user);

    if (
      !Number.isInteger(userId) ||
      userId <= 0
    ) {
      setFormError(
        "User ID must be a valid positive number."
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        user: userId,
        staff_id: form.staff_id.trim(),
        role: form.role,
        department: form.department
          ? Number(form.department)
          : null,
        phone: form.phone.trim() || null,
        is_active: form.is_active,
      };

      if (modalMode === "create") {
        await createStaff(payload);
      }

      if (
        modalMode === "edit" &&
        selectedStaff
      ) {
        await updateStaff(
          selectedStaff.id,
          payload
        );
      }

      setModalMode(null);
      setSelectedStaff(null);
      setForm({ ...EMPTY_FORM });

      await loadData();
    } catch (err) {
      console.error(
        "Staff save error:",
        err
      );

      setFormError(
        "Unable to save this staff record. Please verify the User ID, Staff ID and other information."
      );
    } finally {
      setSaving(false);
    }
  }

  /* ========================================================
     DELETE
  ======================================================== */

  async function handleDelete() {
    if (!deleteTarget) {
      return;
    }

    try {
      setSaving(true);
      setError("");

      await deleteStaff(
        deleteTarget.id
      );

      setDeleteTarget(null);

      await loadData();
    } catch (err) {
      console.error(
        "Staff deletion error:",
        err
      );

      setError(
        "Unable to delete this staff record. It may be linked to attendance, leave, payroll or other HR records."
      );
    } finally {
      setSaving(false);
    }
  }

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <DashboardLayout>
      <div className="space-y-7">

        {/* ==================================================
            PAGE HEADER
        ================================================== */}

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <span>Human Resources</span>

              <span>/</span>

              <span className="text-blue-600">
                Staff
              </span>
            </div>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Staff Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage employees, staff roles,
              department assignments and
              employment status.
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

              Add Staff
            </button>

          </div>
        </div>

        {/* ==================================================
            ERROR
        ================================================== */}

        {error && (
          <div className="flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              className="text-red-500 hover:text-red-700"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* ==================================================
            STATISTICS
        ================================================== */}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

          <StatCard
            title="Total Staff"
            value={staff.length}
            subtitle="Registered staff records"
            icon={Users}
            iconClass="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Active Staff"
            value={activeStaff.length}
            subtitle="Currently active employees"
            icon={UserCheck}
            iconClass="bg-emerald-50 text-emerald-600"
          />

          <StatCard
            title="Inactive Staff"
            value={inactiveStaff.length}
            subtitle="Inactive staff records"
            icon={UserX}
            iconClass="bg-slate-100 text-slate-500"
          />

        </div>

        {/* ==================================================
            FILTER BAR
        ================================================== */}

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">

            {/* SEARCH */}

            <div className="relative lg:col-span-5">

              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
                placeholder="Search staff ID, phone or user ID..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />

            </div>

            {/* ROLE */}

            <div className="relative lg:col-span-2">

              <select
                value={roleFilter}
                onChange={(event) =>
                  setRoleFilter(
                    event.target.value
                  )
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pr-9 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  All roles
                </option>

                {ROLE_OPTIONS.map(
                  (role) => (
                    <option
                      key={role.value}
                      value={role.value}
                    >
                      {role.label}
                    </option>
                  )
                )}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

            </div>

            {/* DEPARTMENT */}

            <div className="relative lg:col-span-2">

              <select
                value={departmentFilter}
                onChange={(event) =>
                  setDepartmentFilter(
                    event.target.value
                  )
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pr-9 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  All departments
                </option>

                {departments.map(
                  (department) => (
                    <option
                      key={department.id}
                      value={department.id}
                    >
                      {department.name}
                    </option>
                  )
                )}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

            </div>

            {/* STATUS */}

            <div className="relative lg:col-span-2">

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value
                  )
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pr-9 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  All statuses
                </option>

                <option value="active">
                  Active
                </option>

                <option value="inactive">
                  Inactive
                </option>
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

            </div>

          </div>

          {hasFilters && (
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">

              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {filteredStaff.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {staff.length}
                </span>{" "}
                staff records
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Clear filters
              </button>

            </div>
          )}

        </div>

        {/* ==================================================
            STAFF TABLE
        ================================================== */}

        {loading ? (
          <LoadingTable />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* TABLE HEADER */}

            <div className="flex flex-col gap-1 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h2 className="font-bold text-slate-800">
                  Staff Directory
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {filteredStaff.length} staff record
                  {filteredStaff.length === 1
                    ? ""
                    : "s"} displayed
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck
                  size={15}
                  className="text-emerald-500"
                />

                Facility staff records
              </div>

            </div>

            {/* EMPTY */}

            {filteredStaff.length === 0 ? (
              <div className="px-6 py-16 text-center">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Users size={26} />
                </div>

                <h3 className="mt-4 font-semibold text-slate-800">
                  No staff found
                </h3>

                <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                  No staff records match the
                  current filters.
                </p>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Clear filters
                  </button>
                )}

              </div>
            ) : (

              <div className="overflow-x-auto">

                <table className="min-w-[1050px] w-full text-left text-sm">

                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">

                    <tr>

                      <th className="px-6 py-4 font-semibold">
                        Staff
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Role
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Department
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Contact
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Joined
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

                    {filteredStaff.map(
                      (item) => (
                        <tr
                          key={item.id}
                          className="transition hover:bg-slate-50"
                        >

                          {/* STAFF */}

                          <td className="px-6 py-4">

                            <div className="flex items-center gap-3">

                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">
                                {item.staff_id
                                  ?.slice(0, 2)
                                  .toUpperCase()}
                              </div>

                              <div>

                                <p className="font-semibold text-slate-800">
                                  {item.staff_id}
                                </p>

                                <p className="mt-0.5 text-xs text-slate-500">
                                  User #{item.user}
                                </p>

                              </div>

                            </div>

                          </td>

                          {/* ROLE */}

                          <td className="px-6 py-4">

                            <span className="inline-flex rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                              {getRoleLabel(
                                item.role
                              )}
                            </span>

                          </td>

                          {/* DEPARTMENT */}

                          <td className="px-6 py-4">

                            <div className="flex items-center gap-2 text-slate-700">

                              <Building2
                                size={16}
                                className="text-slate-400"
                              />

                              <span>
                                {getDepartmentName(
                                  item.department,
                                  departments
                                )}
                              </span>

                            </div>

                          </td>

                          {/* PHONE */}

                          <td className="px-6 py-4">

                            {item.phone ? (
                              <div className="flex items-center gap-2 text-slate-600">

                                <Phone
                                  size={15}
                                  className="text-slate-400"
                                />

                                {item.phone}

                              </div>
                            ) : (
                              <span className="text-slate-400">
                                No phone
                              </span>
                            )}

                          </td>

                          {/* DATE */}

                          <td className="px-6 py-4">

                            <div className="flex items-center gap-2 text-slate-600">

                              <CalendarDays
                                size={15}
                                className="text-slate-400"
                              />

                              {formatDate(
                                item.date_joined
                              )}

                            </div>

                          </td>

                          {/* STATUS */}

                          <td className="px-6 py-4">

                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClasses(
                                item.is_active
                              )}`}
                            >

                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  item.is_active
                                    ? "bg-emerald-500"
                                    : "bg-slate-400"
                                }`}
                              />

                              {item.is_active
                                ? "Active"
                                : "Inactive"}

                            </span>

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
                                title="Edit staff"
                              >
                                <Pencil
                                  size={16}
                                />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget(
                                    item
                                  )
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                title="Delete staff"
                              >
                                <Trash2
                                  size={16}
                                />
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

      {/* ====================================================
          CREATE / EDIT MODAL
      ==================================================== */}

      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">

              <div>

                <h2 className="text-lg font-bold text-slate-900">
                  {modalMode === "create"
                    ? "Add Staff Member"
                    : "Edit Staff Member"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {modalMode === "create"
                    ? "Create a staff record for an existing system user."
                    : "Update this staff member's HR information."}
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

            {/* FORM */}

            <form onSubmit={handleSubmit}>

              <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-6">

                {formError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {formError}
                  </div>
                )}

                {/* USER */}

                <div>

                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    User ID
                    <span className="ml-1 text-red-500">
                      *
                    </span>
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={form.user}
                    onChange={(event) =>
                      updateForm(
                        "user",
                        event.target.value
                      )
                    }
                    disabled={
                      saving ||
                      modalMode === "edit"
                    }
                    placeholder="e.g. 1"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-500"
                  />

                  <p className="mt-1.5 text-xs text-slate-400">
                    Must reference an existing
                    system user.
                  </p>

                </div>

                {/* STAFF ID */}

                <div>

                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Staff ID
                    <span className="ml-1 text-red-500">
                      *
                    </span>
                  </label>

                  <input
                    type="text"
                    value={form.staff_id}
                    onChange={(event) =>
                      updateForm(
                        "staff_id",
                        event.target.value
                      )
                    }
                    disabled={saving}
                    placeholder="e.g. STF-001"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  />

                </div>

                {/* ROLE + DEPARTMENT */}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>

                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Role
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <select
                      value={form.role}
                      onChange={(event) =>
                        updateForm(
                          "role",
                          event.target.value
                        )
                      }
                      disabled={saving}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    >
                      {ROLE_OPTIONS.map(
                        (role) => (
                          <option
                            key={role.value}
                            value={role.value}
                          >
                            {role.label}
                          </option>
                        )
                      )}
                    </select>

                  </div>

                  <div>

                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Department
                    </label>

                    <select
                      value={form.department}
                      onChange={(event) =>
                        updateForm(
                          "department",
                          event.target.value
                        )
                      }
                      disabled={saving}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    >
                      <option value="">
                        Unassigned
                      </option>

                      {departments.map(
                        (department) => (
                          <option
                            key={department.id}
                            value={department.id}
                          >
                            {department.name}
                          </option>
                        )
                      )}
                    </select>

                  </div>

                </div>

                {/* PHONE */}

                <div>

                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Phone
                  </label>

                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(event) =>
                      updateForm(
                        "phone",
                        event.target.value
                      )
                    }
                    disabled={saving}
                    placeholder="e.g. 0700123456"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  />

                </div>

                {/* STATUS */}

                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">

                  <div>

                    <p className="text-sm font-semibold text-slate-700">
                      Staff Status
                    </p>

                    <p className="mt-0.5 text-xs text-slate-500">
                      Determine whether this staff
                      member is active.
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
                    className={`relative h-6 w-11 rounded-full transition ${
                      form.is_active
                        ? "bg-emerald-500"
                        : "bg-slate-300"
                    }`}
                    aria-label="Toggle staff status"
                  >

                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
                        form.is_active
                          ? "left-6"
                          : "left-1"
                      }`}
                    />

                  </button>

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
                    ? "Create Staff"
                    : "Save Changes"}

                </button>

              </div>

            </form>

          </div>

        </div>
      )}

      {/* ====================================================
          DELETE CONFIRMATION
      ==================================================== */}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={21} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Delete Staff Record?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              You are about to delete staff member{" "}
              <span className="font-semibold text-slate-700">
                {deleteTarget.staff_id}
              </span>
              .
            </p>

            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-700">
              This staff record may be referenced by
              attendance, leave, salary structures,
              deductions and payslips. The backend
              database relationships determine whether
              deletion is allowed.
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

                Delete Staff

              </button>

            </div>

          </div>

        </div>
      )}

    </DashboardLayout>
  );
}