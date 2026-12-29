"use client";

import { useEffect, useMemo, useState } from "react";
import { getAuditLogs } from "../lib/api";

type AuditLog = {
  id: number;
  facility: number;
  user: number;
  user_name: string;
  action: string;
  model: string;
  object_id: string | null;
  timestamp: string;
  metadata: Record<string, unknown>;
};

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [search, setSearch] = useState("");
  const [modelFilter, setModelFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    let mounted = true;

    getAuditLogs()
      .then((data) => {
        if (!mounted) return;
        setLogs(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!mounted) return;
        setError("Unable to load audit logs.");
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const models = useMemo(
    () => Array.from(new Set(logs.map((log) => log.model))).sort(),
    [logs]
  );

  const actions = useMemo(
    () => Array.from(new Set(logs.map((log) => log.action))).sort(),
    [logs]
  );

  const filteredLogs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return logs.filter((log) => {
      const matchesSearch =
        !query ||
        log.user_name.toLowerCase().includes(query) ||
        log.action.toLowerCase().includes(query) ||
        log.model.toLowerCase().includes(query) ||
        String(log.object_id ?? "").toLowerCase().includes(query);

      const matchesModel =
        modelFilter === "all" || log.model === modelFilter;

      const matchesAction =
        actionFilter === "all" || log.action === actionFilter;

      return matchesSearch && matchesModel && matchesAction;
    });
  }, [logs, search, modelFilter, actionFilter]);

  const formatDate = (value: string) =>
    new Date(value).toLocaleString();

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Audit Logs
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review administrative and system activity for your facility.
          </p>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">Total Events</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {logs.length}
            </p>
          </div>

          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">Visible Events</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {filteredLogs.length}
            </p>
          </div>

          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">Modules</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {models.length}
            </p>
          </div>

          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">Users</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {new Set(logs.map((log) => log.user)).size}
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-lg border bg-white p-4 shadow-sm">
          <div className="grid gap-4 md:grid-cols-3">
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search user, action, module or object..."
              className="rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-300"
            />

            <select
              value={modelFilter}
              onChange={(event) => setModelFilter(event.target.value)}
              className="rounded-md border px-3 py-2 text-sm"
            >
              <option value="all">All modules</option>
              {models.map((model) => (
                <option key={model} value={model}>
                  {model}
                </option>
              ))}
            </select>

            <select
              value={actionFilter}
              onChange={(event) => setActionFilter(event.target.value)}
              className="rounded-md border px-3 py-2 text-sm"
            >
              <option value="all">All actions</option>
              {actions.map((action) => (
                <option key={action} value={action}>
                  {action}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && (
          <div className="rounded-lg border bg-white p-8 text-center text-slate-500">
            Loading audit logs...
          </div>
        )}

        {!loading && error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && filteredLogs.length === 0 && (
          <div className="rounded-lg border bg-white p-8 text-center text-slate-500">
            No audit events match the current filters.
          </div>
        )}

        {!loading && !error && filteredLogs.length > 0 && (
          <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="border-b bg-slate-100 text-left">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Time</th>
                    <th className="px-4 py-3 font-semibold">User</th>
                    <th className="px-4 py-3 font-semibold">Action</th>
                    <th className="px-4 py-3 font-semibold">Module</th>
                    <th className="px-4 py-3 font-semibold">Object</th>
                    <th className="px-4 py-3 font-semibold">Details</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {filteredLogs.map((log) => {
                    const expanded = expandedId === log.id;

                    return (
                      <tr key={log.id} className="align-top">
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                          {formatDate(log.timestamp)}
                        </td>

                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900">
                            {log.user_name}
                          </div>
                          <div className="text-xs text-slate-500">
                            User #{log.user}
                          </div>
                        </td>

                        <td className="px-4 py-3 font-medium text-slate-800">
                          {log.action}
                        </td>

                        <td className="px-4 py-3">
                          <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                            {log.model}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {log.object_id ?? "—"}
                        </td>

                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedId(expanded ? null : log.id)
                            }
                            className="text-sm font-medium text-slate-700 hover:underline"
                          >
                            {expanded ? "Hide" : "View"}
                          </button>

                          {expanded && (
                            <pre className="mt-2 max-w-md overflow-auto rounded bg-slate-100 p-3 text-xs text-slate-700">
                              {JSON.stringify(log.metadata, null, 2)}
                            </pre>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}