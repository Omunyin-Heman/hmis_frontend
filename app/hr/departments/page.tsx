"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Search,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
} from "lucide-react";

import DashboardLayout from "@/app/components/layout/DashboardLayout";

import {
  getDepartments,
  getStaff,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "@/app/lib/api";

interface Department {
  id: number;
  name: string;
  description?: string | null;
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
  date_joined?: string;
}

type ModalMode = "create" | "edit" | null;

interface DepartmentFormData {
  name: string;
  description: string;
}

const EMPTY_FORM: DepartmentFormData = {
  name: "",
  description: "",
};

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

            <div className="h-4 w-40 rounded bg-slate-200" />

            <div className="h-4 w-64 rounded bg-slate-200" />

            <div className="h-4 w-20 rounded bg-slate-200" />

            <div className="ml-auto h-9 w-20 rounded bg-slate-200" />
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

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const [search, setSearch] = useState("");

  const [modalMode, setModalMode] =
    useState<ModalMode>(null);

  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);

  const [form, setForm] =
    useState<DepartmentFormData>(EMPTY_FORM);

  const [deleteTarget, setDeleteTarget] =
    useState<Department | null>(null);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [departmentData, staffData] =
        await Promise.all([
          getDepartments(),
          getStaff(),
        ]);

      setDepartments(
        Array.isArray(departmentData)
          ? departmentData
          : departmentData?.results || []
      );

      setStaff(
        Array.isArray(staffData)
          ? staffData
          : staffData?.results || []
      );
    } catch (err) {
      console.error(err);

      setError(
        "Unable to load department data. Please check your session and backend connection."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const activeStaff = useMemo(
    () => staff.filter((item) => item.is_active),
    [staff]
  );

  const inactiveStaff = useMemo(
    () => staff.filter((item) => !item.is_active),
    [staff]
  );

  const unassignedStaff = useMemo(
    () =>
      staff.filter(
        (item) =>
          item.department === null ||
          item.department === undefined
      ),
    [staff]
  );

  const filteredDepartments = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return departments;
    }

    return departments.filter((department) => {
      return (
        department.name
          ?.toLowerCase()
          .includes(query) ||
        department.description
          ?.toLowerCase()
          .includes(query)
      );
    });
  }, [departments, search]);

  function getDepartmentStaffCount(
    departmentId: number
  ) {
    return staff.filter(
      (item) => item.department === departmentId
    ).length;
  }

  function getDepartmentActiveStaffCount(
    departmentId: number
  ) {
    return staff.filter(
      (item) =>
        item.department === departmentId &&
        item.is_active
    ).length;
  }

  function openCreateModal() {
    setSelectedDepartment(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalMode("create");
  }

  function openEditModal(
    department: Department
  ) {
    setSelectedDepartment(department);

    setForm({
      name: department.name || "",
      description: department.description || "",
    });

    setFormError("");
    setModalMode("edit");
  }

  function closeModal() {
    if (saving) return;

    setModalMode(null);
    setSelectedDepartment(null);
    setForm(EMPTY_FORM);
    setFormError("");
  }

  function updateForm(
    field: keyof DepartmentFormData,
    value: string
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

    const departmentName =
      form.name.trim();

    if (!departmentName) {
      setFormError(
        "Department name is required."
      );
      return;
    }

    const duplicate = departments.some(
      (department) =>
        department.name.trim().toLowerCase() ===
          departmentName.toLowerCase() &&
        department.id !== selectedDepartment?.id
    );

    if (duplicate) {
      setFormError(
        "A department with this name already exists."
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: departmentName,
        description:
          form.description.trim() || null,
      };

      if (modalMode === "create") {
        await createDepartment(payload);
      } else if (
        modalMode === "edit" &&
        selectedDepartment
      ) {
        await updateDepartment(
          selectedDepartment.id,
          payload
        );
      }

      closeModal();

      await loadData();
    } catch (err) {
      console.error(err);

      setFormError(
        "Unable to save the department. Please verify the department information and try again."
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

      await deleteDepartment(
        deleteTarget.id
      );

      setDeleteTarget(null);

      await loadData();
    } catch (err) {
      console.error(err);

      setError(
        "Unable to delete this department. It may still be linked to staff records."
      );
    } finally {
      setSaving(false);
    }
  }

  function clearSearch() {
    setSearch("");
  }

  return (
    <DashboardLayout>
      <div className="space-y-7">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <span>Human Resources</span>

              <span>/</span>

              <span className="text-blue-600">
                Departments
              </span>
            </div>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Department Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage facility departments and monitor
              staff allocation from one centralized
              HR workspace.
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

              Add Department
            </button>
          </div>
        </div>

        {/* =====================================================
            ERROR
        ===================================================== */}

        {error && (
          <div className="flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              className="font-bold text-red-500 hover:text-red-700"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* =====================================================
            STATISTICS
        ===================================================== */}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Departments"
            value={departments.length}
            subtitle="Configured facility departments"
            icon={Building2}
            iconClass="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Total Staff"
            value={staff.length}
            subtitle="Employees across all departments"
            icon={Users}
            iconClass="bg-indigo-50 text-indigo-600"
          />

          <StatCard
            title="Active Staff"
            value={activeStaff.length}
            subtitle="Currently active employees"
            icon={UserCheck}
            iconClass="bg-emerald-50 text-emerald-600"
          />

          <StatCard
            title="Unassigned Staff"
            value={unassignedStaff.length}
            subtitle="Staff without a department"
            icon={UserX}
            iconClass="bg-amber-50 text-amber-600"
          />
        </div>

        {/* =====================================================
            SEARCH
        ===================================================== */}

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

            <div className="relative w-full lg:max-w-xl">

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
                placeholder="Search departments by name or description..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex items-center justify-between gap-4">

              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {filteredDepartments.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {departments.length}
                </span>{" "}
                departments
              </p>

              {search && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* =====================================================
            DEPARTMENT TABLE
        ===================================================== */}

        {loading ? (
          <LoadingTable />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* TABLE HEADER */}

            <div className="flex flex-col gap-1 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h2 className="font-bold text-slate-800">
                  Department Directory
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {filteredDepartments.length} department
                  {filteredDepartments.length === 1
                    ? ""
                    : "s"} displayed
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck
                  size={15}
                  className="text-emerald-500"
                />

                Facility departments
              </div>
            </div>

            {filteredDepartments.length === 0 ? (
              <div className="px-6 py-16 text-center">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Building2 size={26} />
                </div>

                <h3 className="mt-4 font-semibold text-slate-800">
                  No departments found
                </h3>

                <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                  No departments match the current
                  search.
                </p>

                {search && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Clear search
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">

                <table className="min-w-[900px] w-full text-left text-sm">

                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">

                    <tr>
                      <th className="px-6 py-4 font-semibold">
                        Department
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Description
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Total Staff
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Active Staff
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        ID
                      </th>

                      <th className="px-6 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {filteredDepartments.map(
                      (department) => {

                        const totalStaff =
                          getDepartmentStaffCount(
                            department.id
                          );

                        const activeDepartmentStaff =
                          getDepartmentActiveStaffCount(
                            department.id
                          );

                        return (
                          <tr
                            key={department.id}
                            className="transition hover:bg-slate-50"
                          >

                            {/* DEPARTMENT */}

                            <td className="px-6 py-4">

                              <div className="flex items-center gap-3">

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                  <Building2
                                    size={19}
                                  />
                                </div>

                                <div>
                                  <p className="font-semibold text-slate-800">
                                    {department.name}
                                  </p>

                                  <p className="mt-0.5 text-xs text-slate-500">
                                    Facility department
                                  </p>
                                </div>

                              </div>

                            </td>

                            {/* DESCRIPTION */}

                            <td className="max-w-md px-6 py-4">

                              <p className="truncate text-slate-600">
                                {department.description ||
                                  "No description provided"}
                              </p>

                            </td>

                            {/* TOTAL STAFF */}

                            <td className="px-6 py-4">

                              <div className="flex items-center gap-2">

                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                  <Users size={15} />
                                </div>

                                <span className="font-semibold text-slate-700">
                                  {totalStaff}
                                </span>

                              </div>

                            </td>

                            {/* ACTIVE STAFF */}

                            <td className="px-6 py-4">

                              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">

                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

                                {activeDepartmentStaff}
                                {" "}
                                active

                              </span>

                            </td>

                            {/* ID */}

                            <td className="px-6 py-4">

                              <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-600">
                                #{department.id}
                              </span>

                            </td>

                            {/* ACTIONS */}

                            <td className="px-6 py-4">

                              <div className="flex justify-end gap-2">

                                <button
                                  type="button"
                                  onClick={() =>
                                    openEditModal(
                                      department
                                    )
                                  }
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                                  title="Edit department"
                                >
                                  <Pencil
                                    size={16}
                                  />
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setDeleteTarget(
                                      department
                                    )
                                  }
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                  title="Delete department"
                                >
                                  <Trash2
                                    size={16}
                                  />
                                </button>

                              </div>

                            </td>

                          </tr>
                        );
                      }
                    )}

                  </tbody>

                </table>

              </div>
            )}
          </div>
        )}

        {/* =====================================================
            STAFF ALLOCATION SUMMARY
        ===================================================== */}

        {!loading && departments.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="mb-5">

              <h2 className="font-bold text-slate-800">
                Staff Allocation
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Overview of how staff are distributed
                across facility departments.
              </p>

            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

              {departments
                .slice(0, 8)
                .map((department) => {

                  const total =
                    getDepartmentStaffCount(
                      department.id
                    );

                  const active =
                    getDepartmentActiveStaffCount(
                      department.id
                    );

                  return (
                    <div
                      key={department.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                    >

                      <div className="flex items-center justify-between gap-3">

                        <div className="flex min-w-0 items-center gap-2">

                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                            <Building2
                              size={15}
                            />
                          </div>

                          <p className="truncate text-sm font-semibold text-slate-700">
                            {department.name}
                          </p>

                        </div>

                        <span className="text-sm font-bold text-blue-600">
                          {total}
                        </span>

                      </div>

                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">

                        <div
                          className="h-full rounded-full bg-blue-500 transition-all"
                          style={{
                            width:
                              total > 0
                                ? `${Math.min(
                                    (active /
                                      total) *
                                      100,
                                    100
                                  )}%`
                                : "0%",
                          }}
                        />

                      </div>

                      <div className="mt-2 flex justify-between text-xs text-slate-500">

                        <span>
                          {active} active
                        </span>

                        <span>
                          {total - active} inactive
                        </span>

                      </div>

                    </div>
                  );
                })}

            </div>

            {unassignedStaff.length > 0 && (
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">

                <UserX
                  size={18}
                  className="text-amber-600"
                />

                <p className="text-sm text-amber-800">
                  <span className="font-semibold">
                    {unassignedStaff.length}
                  </span>{" "}
                  staff member
                  {unassignedStaff.length === 1
                    ? ""
                    : "s"} currently have no
                  department assigned.
                </p>

              </div>
            )}

          </div>
        )}
      </div>

      {/* =====================================================
          CREATE / EDIT MODAL
      ===================================================== */}

      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">

              <div>

                <h2 className="text-lg font-bold text-slate-900">
                  {modalMode === "create"
                    ? "Add Department"
                    : "Edit Department"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {modalMode === "create"
                    ? "Create a new facility department."
                    : "Update the department information."}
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

              <div className="space-y-5 px-6 py-6">

                {formError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {formError}
                  </div>
                )}

                {/* NAME */}

                <div>

                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Department Name
                    <span className="ml-1 text-red-500">
                      *
                    </span>
                  </label>

                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      updateForm(
                        "name",
                        event.target.value
                      )
                    }
                    disabled={saving}
                    placeholder="e.g. Outpatient Department"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  />

                  <p className="mt-1.5 text-xs text-slate-400">
                    Enter the official name of the
                    facility department.
                  </p>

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
                    rows={5}
                    placeholder="Describe the department and its main responsibilities..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm leading-6 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  />

                  <p className="mt-1.5 text-xs text-slate-400">
                    Optional department description.
                  </p>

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
                    ? "Create Department"
                    : "Save Changes"}

                </button>

              </div>

            </form>

          </div>
        </div>
      )}

      {/* =====================================================
          DELETE CONFIRMATION
      ===================================================== */}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={21} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Delete Department?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">

              You are about to delete the department{" "}

              <span className="font-semibold text-slate-700">
                {deleteTarget.name}
              </span>
              .

            </p>

            {getDepartmentStaffCount(
              deleteTarget.id
            ) > 0 ? (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-700">

                <span className="font-semibold">
                  Warning:
                </span>{" "}

                This department currently has{" "}
                <span className="font-semibold">
                  {getDepartmentStaffCount(
                    deleteTarget.id
                  )}
                </span>{" "}
                staff member
                {getDepartmentStaffCount(
                  deleteTarget.id
                ) === 1
                  ? ""
                  : "s"} assigned to it.

                Django's{" "}
                <code className="font-semibold">
                  SET_NULL
                </code>{" "}
                relationship means those staff records
                should remain, but their department
                will become unassigned.

              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                No staff members are currently assigned
                to this department.
              </div>
            )}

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

                Delete Department

              </button>

            </div>

          </div>

        </div>
      )}
    </DashboardLayout>
  );
}