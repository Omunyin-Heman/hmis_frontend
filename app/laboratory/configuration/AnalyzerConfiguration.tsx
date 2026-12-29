"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchWithAuth } from "@/app/lib/api";

type Row = Record<string, unknown>;

type Props = {
  currentRole: string;
};

const endpoints = {
  analyzers: "/laboratory/analyzers/",
  tests: "/laboratory/tests/",
  parameters: "/laboratory/parameters/",
  testMappings: "/laboratory/analyzer-test-mappings/",
  parameterMappings: "/laboratory/analyzer-parameter-mappings/",
};

function rowsFrom(payload: unknown): Row[] {
  if (Array.isArray(payload)) return payload as Row[];
  if (payload && typeof payload === "object") {
    const data = payload as Record<string, unknown>;
    if (Array.isArray(data.results)) return data.results as Row[];
    if (Array.isArray(data.data)) return data.data as Row[];
  }
  return [];
}

function idOf(row: Row): string {
  return String(row.id ?? "");
}

function labelOf(row: Row, fields: string[]): string {
  for (const field of fields) {
    const value = row[field];
    if (value !== null && value !== undefined && String(value).trim()) {
      return String(value);
    }
  }
  return `Record ${idOf(row)}`;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : "The request could not be completed.";
}

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
const buttonClass =
  "rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";
const secondaryButtonClass =
  "rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 disabled:opacity-50";

export default function AnalyzerConfiguration({ currentRole }: Props) {
  const canManage = currentRole === "lab" || currentRole === "admin";

  const [analyzers, setAnalyzers] = useState<Row[]>([]);
  const [tests, setTests] = useState<Row[]>([]);
  const [parameters, setParameters] = useState<Row[]>([]);
  const [testMappings, setTestMappings] = useState<Row[]>([]);
  const [parameterMappings, setParameterMappings] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [editingAnalyzerId, setEditingAnalyzerId] = useState("");
  const [analyzerDraft, setAnalyzerDraft] = useState({
    name: "",
    manufacturer: "",
    model: "",
    serial_number: "",
    department: "",
    interface_type: "manual",
    host: "",
    port: "",
    status: "active",
    active: true,
    notes: "",
  });

  const [testMappingDraft, setTestMappingDraft] = useState({
    analyzer: "",
    test: "",
    analyzer_test_code: "",
    analyzer_test_name: "",
    active: true,
  });

  const [parameterMappingDraft, setParameterMappingDraft] = useState({
    test_mapping: "",
    parameter: "",
    analyzer_parameter_code: "",
    analyzer_parameter_name: "",
    analyzer_unit: "",
    active: true,
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const results = await Promise.all([
        fetchWithAuth(endpoints.analyzers),
        fetchWithAuth(endpoints.tests),
        fetchWithAuth(endpoints.parameters),
        fetchWithAuth(endpoints.testMappings),
        fetchWithAuth(endpoints.parameterMappings),
      ]);
      setAnalyzers(rowsFrom(results[0]));
      setTests(rowsFrom(results[1]).filter((row) => row.is_active !== false));
      setParameters(rowsFrom(results[2]).filter((row) => row.active !== false));
      setTestMappings(rowsFrom(results[3]));
      setParameterMappings(rowsFrom(results[4]));
    } catch (loadError) {
      setError(messageOf(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const selectedTestMapping = useMemo(
    () => testMappings.find((row) => idOf(row) === parameterMappingDraft.test_mapping),
    [testMappings, parameterMappingDraft.test_mapping],
  );

  const eligibleParameters = useMemo(() => {
    if (!selectedTestMapping) return [];
    return parameters.filter(
      (parameter) => String(parameter.test ?? "") === String(selectedTestMapping.test ?? ""),
    );
  }, [parameters, selectedTestMapping]);

  function resetAnalyzerForm() {
    setEditingAnalyzerId("");
    setAnalyzerDraft({
      name: "",
      manufacturer: "",
      model: "",
      serial_number: "",
      department: "",
      interface_type: "manual",
      host: "",
      port: "",
      status: "active",
      active: true,
      notes: "",
    });
  }

  function editAnalyzer(row: Row) {
    setEditingAnalyzerId(idOf(row));
    setAnalyzerDraft({
      name: String(row.name ?? ""),
      manufacturer: String(row.manufacturer ?? ""),
      model: String(row.model ?? ""),
      serial_number: String(row.serial_number ?? ""),
      department: String(row.department ?? ""),
      interface_type: String(row.interface_type ?? "manual"),
      host: String(row.host ?? ""),
      port: row.port === null || row.port === undefined ? "" : String(row.port),
      status: String(row.status ?? "active"),
      active: row.active !== false,
      notes: String(row.notes ?? ""),
    });
    setNotice("");
    setError("");
  }

  async function submitAnalyzer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (analyzerDraft.interface_type === "tcp_ip") {
      const port = Number(analyzerDraft.port);
      if (!analyzerDraft.host.trim() || !Number.isInteger(port) || port < 1 || port > 65535) {
        setError("TCP/IP analyzers require a host and a valid port from 1 to 65535.");
        return;
      }
    }

    const payload = {
      ...analyzerDraft,
      host: analyzerDraft.host.trim(),
      port: analyzerDraft.port.trim() ? Number(analyzerDraft.port) : null,
    };

    setSaving(true);
    try {
      await fetchWithAuth(
        editingAnalyzerId
          ? `${endpoints.analyzers}${editingAnalyzerId}/`
          : endpoints.analyzers,
        {
          method: editingAnalyzerId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      setNotice(editingAnalyzerId ? "Analyzer updated." : "Analyzer registered.");
      resetAnalyzerForm();
      setRefreshKey((value) => value + 1);
    } catch (saveError) {
      setError(messageOf(saveError));
    } finally {
      setSaving(false);
    }
  }

  async function deactivateAnalyzer(row: Row) {
    if (!window.confirm(`Deactivate ${labelOf(row, ["name", "model"])}? Existing mappings will be retained.`)) return;
    setError("");
    setNotice("");
    try {
      await fetchWithAuth(`${endpoints.analyzers}${idOf(row)}/`, { method: "DELETE" });
      setNotice("Analyzer deactivated. Its mappings were retained.");
      setRefreshKey((value) => value + 1);
    } catch (actionError) {
      setError(messageOf(actionError));
    }
  }

  async function submitTestMapping(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      await fetchWithAuth(endpoints.testMappings, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testMappingDraft),
      });
      setNotice("Analyzer test mapping created.");
      setTestMappingDraft({
        analyzer: "",
        test: "",
        analyzer_test_code: "",
        analyzer_test_name: "",
        active: true,
      });
      setRefreshKey((value) => value + 1);
    } catch (saveError) {
      setError(messageOf(saveError));
    } finally {
      setSaving(false);
    }
  }

  async function deactivateTestMapping(row: Row) {
    if (!window.confirm("Deactivate this analyzer test mapping?")) return;
    setError("");
    try {
      await fetchWithAuth(`${endpoints.testMappings}${idOf(row)}/`, { method: "DELETE" });
      setNotice("Test mapping deactivated.");
      setRefreshKey((value) => value + 1);
    } catch (actionError) {
      setError(messageOf(actionError));
    }
  }

  async function submitParameterMapping(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      await fetchWithAuth(endpoints.parameterMappings, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parameterMappingDraft),
      });
      setNotice("Analyzer parameter mapping created.");
      setParameterMappingDraft({
        test_mapping: "",
        parameter: "",
        analyzer_parameter_code: "",
        analyzer_parameter_name: "",
        analyzer_unit: "",
        active: true,
      });
      setRefreshKey((value) => value + 1);
    } catch (saveError) {
      setError(messageOf(saveError));
    } finally {
      setSaving(false);
    }
  }

  async function deactivateParameterMapping(row: Row) {
    if (!window.confirm("Deactivate this analyzer parameter mapping?")) return;
    setError("");
    try {
      await fetchWithAuth(`${endpoints.parameterMappings}${idOf(row)}/`, { method: "DELETE" });
      setNotice("Parameter mapping deactivated.");
      setRefreshKey((value) => value + 1);
    } catch (actionError) {
      setError(messageOf(actionError));
    }
  }

  async function transitionConfiguration(resource: "analyzers" | "testMappings" | "parameterMappings", row: Row, action: "submit" | "verify" | "approve") {
    setError("");
    setNotice("");
    setSaving(true);
    try {
      await fetchWithAuth(`${endpoints[resource]}${idOf(row)}/${action}/`, { method: "POST" });
      setNotice(`Configuration ${action === "submit" ? "submitted for verification" : action === "verify" ? "verified" : "approved"} successfully.`);
      setRefreshKey((value) => value + 1);
    } catch (actionError) {
      setError(messageOf(actionError));
    } finally {
      setSaving(false);
    }
  }

  function workflowControls(resource: "analyzers" | "testMappings" | "parameterMappings", row: Row) {
    const status = String(row.configuration_status ?? "draft");
    const action = currentRole === "lab"
      ? status === "draft" ? "submit" : status === "pending_verification" ? "verify" : null
      : currentRole === "admin" && status === "verified" ? "approve" : null;
    const actionLabel = action === "submit" ? "Submit for verification" : action === "verify" ? "Verify" : "Approve";

    return (
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-600">Workflow: {status.replace(/_/g, " ")}</span>
        {canManage && row.active !== false && action && (
          <button
            type="button"
            className="rounded-lg border border-blue-300 px-2 py-1 text-xs font-medium text-blue-800 disabled:opacity-50"
            disabled={saving}
            onClick={() => void transitionConfiguration(resource, row, action)}
          >
            {actionLabel}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        <strong>Configuration only.</strong> These settings define analyzer and test
        mappings. They do not establish a live hardware connection or import results.
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          {notice}
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Facility-scoped analyzer configuration and mappings.
        </p>
        <button type="button" className={secondaryButtonClass} onClick={() => setRefreshKey((value) => value + 1)} disabled={loading}>
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="rounded-lg border border-slate-200 p-4 text-sm text-slate-600">Loading analyzer configuration…</p>
      ) : (
        <>
          <section className="space-y-4 rounded-xl border border-slate-200 p-4">
            <div>
              <h3 className="font-semibold text-slate-900">Analyzers</h3>
              <p className="text-sm text-slate-600">Register instruments and maintain their interface configuration.</p>
            </div>

            {canManage && (
              <form onSubmit={submitAnalyzer} className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <input className={inputClass} required maxLength={150} placeholder="Analyzer name *" value={analyzerDraft.name} onChange={(e) => setAnalyzerDraft({ ...analyzerDraft, name: e.target.value })} />
                <input className={inputClass} placeholder="Manufacturer" value={analyzerDraft.manufacturer} onChange={(e) => setAnalyzerDraft({ ...analyzerDraft, manufacturer: e.target.value })} />
                <input className={inputClass} placeholder="Model" value={analyzerDraft.model} onChange={(e) => setAnalyzerDraft({ ...analyzerDraft, model: e.target.value })} />
                <input className={inputClass} placeholder="Serial number" value={analyzerDraft.serial_number} onChange={(e) => setAnalyzerDraft({ ...analyzerDraft, serial_number: e.target.value })} />
                <input className={inputClass} placeholder="Department" value={analyzerDraft.department} onChange={(e) => setAnalyzerDraft({ ...analyzerDraft, department: e.target.value })} />
                <select className={inputClass} value={analyzerDraft.interface_type} onChange={(e) => setAnalyzerDraft({ ...analyzerDraft, interface_type: e.target.value })}>
                  <option value="manual">Manual</option>
                  <option value="astm">ASTM</option>
                  <option value="hl7">HL7</option>
                  <option value="serial">Serial</option>
                  <option value="tcp_ip">TCP/IP</option>
                  <option value="vendor_api">Vendor API</option>
                </select>
                <input className={inputClass} placeholder="Host / IP address" value={analyzerDraft.host} onChange={(e) => setAnalyzerDraft({ ...analyzerDraft, host: e.target.value })} />
                <input className={inputClass} type="number" min="1" max="65535" placeholder="Port" value={analyzerDraft.port} onChange={(e) => setAnalyzerDraft({ ...analyzerDraft, port: e.target.value })} />
                <select className={inputClass} value={analyzerDraft.status} onChange={(e) => setAnalyzerDraft({ ...analyzerDraft, status: e.target.value })}>
                  <option value="active">Active</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="offline">Offline</option>
                  <option value="inactive">Inactive</option>
                </select>
                <textarea className={`${inputClass} md:col-span-3`} rows={2} placeholder="Notes" value={analyzerDraft.notes} onChange={(e) => setAnalyzerDraft({ ...analyzerDraft, notes: e.target.value })} />
                <div className="flex flex-wrap gap-2 md:col-span-3">
                  <button className={buttonClass} disabled={saving}>{saving ? "Saving…" : editingAnalyzerId ? "Save analyzer changes" : "Register analyzer"}</button>
                  {editingAnalyzerId && <button type="button" className={secondaryButtonClass} onClick={resetAnalyzerForm}>Cancel edit</button>}
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>{["Name", "Manufacturer / model", "Serial number", "Interface", "Status", "Actions"].map((heading) => <th key={heading} className="px-3 py-2">{heading}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {analyzers.map((row) => (
                    <tr key={idOf(row)}>
                      <td className="px-3 py-2 font-medium">{labelOf(row, ["name"])}</td>
                      <td className="px-3 py-2">{[row.manufacturer, row.model].filter(Boolean).join(" ") || "—"}</td>
                      <td className="px-3 py-2">{String(row.serial_number ?? "—")}</td>
                      <td className="px-3 py-2">{String(row.interface_type ?? "—")}</td>
                      <td className="px-3 py-2">{String(row.status ?? "—")}{row.active === false ? " (deactivated)" : ""}</td>
                      <td className="whitespace-nowrap px-3 py-2">
                      {workflowControls("analyzers", row)}
                        {canManage && <>
                          <button type="button" className={secondaryButtonClass} onClick={() => editAnalyzer(row)}>Edit</button>
                          {row.active !== false && <button type="button" className="ml-2 rounded-lg border border-amber-300 px-3 py-2 text-xs text-amber-800" onClick={() => void deactivateAnalyzer(row)}>Deactivate</button>}
                        </>}
                      </td>
                    </tr>
                  ))}
                  {analyzers.length === 0 && <tr><td colSpan={6} className="px-3 py-4 text-slate-500">No analyzers registered for this facility.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-slate-200 p-4">
            <div>
              <h3 className="font-semibold text-slate-900">Analyzer test mappings</h3>
              <p className="text-sm text-slate-600">Associate an analyzer's test code with an active catalogue test.</p>
            </div>
            {canManage && (
              <form onSubmit={submitTestMapping} className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <select className={inputClass} required value={testMappingDraft.analyzer} onChange={(e) => setTestMappingDraft({ ...testMappingDraft, analyzer: e.target.value })}>
                  <option value="">Select analyzer *</option>
                  {analyzers.filter((row) => row.active !== false).map((row) => <option key={idOf(row)} value={idOf(row)}>{labelOf(row, ["name", "model"])}</option>)}
                </select>
                <select className={inputClass} required value={testMappingDraft.test} onChange={(e) => setTestMappingDraft({ ...testMappingDraft, test: e.target.value })}>
                  <option value="">Select catalogue test *</option>
                  {tests.map((row) => <option key={idOf(row)} value={idOf(row)}>{labelOf(row, ["name", "code"])}</option>)}
                </select>
                <input className={inputClass} required placeholder="Analyzer test code *" value={testMappingDraft.analyzer_test_code} onChange={(e) => setTestMappingDraft({ ...testMappingDraft, analyzer_test_code: e.target.value })} />
                <input className={inputClass} placeholder="Analyzer test name" value={testMappingDraft.analyzer_test_name} onChange={(e) => setTestMappingDraft({ ...testMappingDraft, analyzer_test_name: e.target.value })} />
                <button className={buttonClass} disabled={saving}>Add test mapping</button>
              </form>
            )}
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    {["Analyzer", "Catalogue test", "Analyzer test code", "Analyzer test name", "Status", "Actions"].map((heading) => (
                      <th key={heading} className="whitespace-nowrap px-3 py-2">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[...testMappings]
                    .sort((a, b) => Number(a.active === false) - Number(b.active === false))
                    .map((row) => (
                      <tr key={idOf(row)} className={row.active === false ? "bg-slate-50 text-slate-500" : ""}>
                        <td className="whitespace-nowrap px-3 py-2">{labelOf(analyzers.find((item) => idOf(item) === String(row.analyzer)) ?? {}, ["name", "model"])}</td>
                        <td className="px-3 py-2">{labelOf(tests.find((item) => idOf(item) === String(row.test)) ?? {}, ["name", "code"])}</td>
                        <td className="whitespace-nowrap px-3 py-2 font-medium">{String(row.analyzer_test_code ?? "?")}</td>
                        <td className="px-3 py-2">{String(row.analyzer_test_name ?? "?")}</td>
                        <td className="whitespace-nowrap px-3 py-2">{row.active === false ? "Inactive" : "Active"}</td>
                        <td className="whitespace-nowrap px-3 py-2">
                        {workflowControls("testMappings", row)}
                          {canManage && row.active !== false && (
                            <button type="button" className="text-xs font-medium text-amber-800" onClick={() => void deactivateTestMapping(row)}>Deactivate</button>
                          )}
                          {row.active === false && <span className="text-xs text-slate-400">?</span>}
                        </td>
                      </tr>
                    ))}
                  {testMappings.length === 0 && (
                    <tr><td colSpan={6} className="px-3 py-4 text-slate-500">No analyzer test mappings configured.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-slate-200 p-4">
            <div>
              <h3 className="font-semibold text-slate-900">Analyzer parameter mappings</h3>
              <p className="text-sm text-slate-600">Map analyzer parameter codes to parameters belonging to the selected catalogue test.</p>
            </div>
            {canManage && (
              <form onSubmit={submitParameterMapping} className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <select className={inputClass} required value={parameterMappingDraft.test_mapping} onChange={(e) => setParameterMappingDraft({ ...parameterMappingDraft, test_mapping: e.target.value, parameter: "" })}>
                  <option value="">Select analyzer test mapping *</option>
                  {testMappings.filter((row) => row.active !== false).map((row) => <option key={idOf(row)} value={idOf(row)}>{String(row.analyzer_test_code ?? "Test mapping")} — {labelOf(tests.find((item) => idOf(item) === String(row.test)) ?? {}, ["name", "code"])}</option>)}
                </select>
                <select className={inputClass} required value={parameterMappingDraft.parameter} onChange={(e) => setParameterMappingDraft({ ...parameterMappingDraft, parameter: e.target.value })} disabled={!selectedTestMapping}>
                  <option value="">Select test parameter *</option>
                  {eligibleParameters.map((row) => <option key={idOf(row)} value={idOf(row)}>{labelOf(row, ["name", "code"])}</option>)}
                </select>
                <input className={inputClass} required placeholder="Analyzer parameter code *" value={parameterMappingDraft.analyzer_parameter_code} onChange={(e) => setParameterMappingDraft({ ...parameterMappingDraft, analyzer_parameter_code: e.target.value })} />
                <input className={inputClass} placeholder="Analyzer parameter name" value={parameterMappingDraft.analyzer_parameter_name} onChange={(e) => setParameterMappingDraft({ ...parameterMappingDraft, analyzer_parameter_name: e.target.value })} />
                <input className={inputClass} placeholder="Analyzer unit" value={parameterMappingDraft.analyzer_unit} onChange={(e) => setParameterMappingDraft({ ...parameterMappingDraft, analyzer_unit: e.target.value })} />
                <button className={buttonClass} disabled={saving || !eligibleParameters.length}>Add parameter mapping</button>
                {selectedTestMapping && eligibleParameters.length === 0 && <p className="text-sm text-amber-800 md:col-span-2">No active parameters are available for this catalogue test. Configure its parameters first.</p>}
              </form>
            )}
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    {["Analyzer", "Catalogue test", "Analyzer test code", "Analyzer parameter code", "Analyzer parameter name", "Catalogue parameter", "Analyzer unit", "Status", "Actions"].map((heading) => (
                      <th key={heading} className="whitespace-nowrap px-3 py-2">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[...parameterMappings]
                    .sort((a, b) => Number(a.active === false) - Number(b.active === false))
                    .map((row) => {
                      const parentMapping = testMappings.find((item) => idOf(item) === String(row.test_mapping));
                      const analyzer = analyzers.find((item) => idOf(item) === String(parentMapping?.analyzer));
                      const test = tests.find((item) => idOf(item) === String(parentMapping?.test));
                      const parameter = parameters.find((item) => idOf(item) === String(row.parameter));
                      return (
                        <tr key={idOf(row)} className={row.active === false ? "bg-slate-50 text-slate-500" : ""}>
                          <td className="whitespace-nowrap px-3 py-2">{labelOf(analyzer ?? {}, ["name", "model"])}</td>
                          <td className="px-3 py-2">{labelOf(test ?? {}, ["name", "code"])}</td>
                          <td className="whitespace-nowrap px-3 py-2">{String(parentMapping?.analyzer_test_code ?? "?")}</td>
                          <td className="whitespace-nowrap px-3 py-2 font-medium">{String(row.analyzer_parameter_code ?? "?")}</td>
                          <td className="px-3 py-2">{String(row.analyzer_parameter_name ?? "?")}</td>
                          <td className="px-3 py-2">{labelOf(parameter ?? {}, ["name", "code"])}</td>
                          <td className="whitespace-nowrap px-3 py-2">{String(row.analyzer_unit ?? parameter?.unit ?? "?")}</td>
                          <td className="whitespace-nowrap px-3 py-2">{row.active === false ? "Inactive" : "Active"}</td>
                          <td className="whitespace-nowrap px-3 py-2">
                          {workflowControls("parameterMappings", row)}
                            {canManage && row.active !== false && (
                              <button type="button" className="text-xs font-medium text-amber-800" onClick={() => void deactivateParameterMapping(row)}>Deactivate</button>
                            )}
                            {row.active === false && <span className="text-xs text-slate-400">?</span>}
                          </td>
                        </tr>
                      );
                    })}
                  {parameterMappings.length === 0 && (
                    <tr><td colSpan={9} className="px-3 py-4 text-slate-500">No analyzer parameter mappings configured.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
