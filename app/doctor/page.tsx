"use client";

import { useEffect, useState } from "react";
import ICDSearch from "../components/clinical/ICDSearch";
import {
  fetchWithAuth,
  getDoctorDashboard,
  DoctorDashboardEncounter,
} from "../lib/api";

type Diagnosis = {
  code: string;
  name: string;
};

export default function DoctorDashboard() {
  const [encounters, setEncounters] = useState<
    DoctorDashboardEncounter[]
  >([]);
  const [selectedEncounterId, setSelectedEncounterId] =
    useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingDiagnosis, setSavingDiagnosis] = useState(false);

  async function loadDashboard() {
    try {
      setLoading(true);
      setError(null);

      const data = await getDoctorDashboard();

      setEncounters(data);

      if (data.length > 0) {
        setSelectedEncounterId(
          data[0].encounter_id
        );
      } else {
        setSelectedEncounterId(null);
      }
    } catch (err) {
      console.error(
        "Failed to load doctor dashboard:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load doctor dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function saveDiagnosis(d: Diagnosis) {
    if (!selectedEncounterId) {
      return;
    }

    try {
      setSavingDiagnosis(true);
      setError(null);

      await fetchWithAuth(
        "/clinical/diagnosis/",
        {
          method: "POST",
          body: JSON.stringify({
            encounter: selectedEncounterId,
            code: d.code,
            name: d.name,
          }),
        }
      );
    } catch (err) {
      console.error(
        "Failed to save diagnosis:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Failed to save diagnosis."
      );
    } finally {
      setSavingDiagnosis(false);
    }
  }

  function handleDiagnosisSelect(d: Diagnosis) {
    void saveDiagnosis(d);
  }

  const selectedEncounter =
    encounters.find(
      (encounter) =>
        encounter.encounter_id ===
        selectedEncounterId
    ) ?? null;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">
              Doctor Workspace
            </h1>
            <p className="text-gray-400 mt-1">
              Active clinical encounters assigned to you
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadDashboard()}
            disabled={loading}
            className="px-4 py-2 rounded bg-gray-700 hover:bg-gray-600 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded border border-red-700 bg-red-950/40 p-4 text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded bg-gray-800 p-6 text-gray-300">
            Loading doctor dashboard...
          </div>
        ) : encounters.length === 0 ? (
          <div className="rounded bg-gray-800 p-8 text-center">
            <h2 className="text-lg font-semibold">
              No active encounters
            </h2>
            <p className="text-gray-400 mt-2">
              There are currently no active encounters
              assigned to you.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="lg:col-span-1">
              <div className="bg-gray-800 rounded p-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">
                    My Queue
                  </h2>

                  <span className="text-sm text-gray-400">
                    {encounters.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {encounters.map((encounter) => {
                    const selected =
                      encounter.encounter_id ===
                      selectedEncounterId;

                    return (
                      <button
                        key={encounter.encounter_id}
                        type="button"
                        onClick={() =>
                          setSelectedEncounterId(
                            encounter.encounter_id
                          )
                        }
                        className={`w-full text-left rounded p-4 border ${
                          selected
                            ? "border-blue-500 bg-gray-700"
                            : "border-gray-700 bg-gray-900 hover:bg-gray-700"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold">
                              {encounter.patient_name}
                            </p>

                            <p className="text-sm text-gray-400 mt-1">
                              {encounter.patient_number}
                            </p>
                          </div>

                          {encounter.alert_count > 0 && (
                            <span className="text-xs rounded bg-red-700 px-2 py-1">
                              {encounter.alert_count} alert
                              {encounter.alert_count === 1
                                ? ""
                                : "s"}
                            </span>
                          )}
                        </div>

                        <div className="flex gap-2 mt-3 text-xs">
                          <span className="rounded bg-gray-700 px-2 py-1">
                            {encounter.encounter_type}
                          </span>

                          <span className="rounded bg-gray-700 px-2 py-1">
                            {encounter.status}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="lg:col-span-2 space-y-6">
              {selectedEncounter && (
                <>
                  <div className="bg-gray-800 rounded p-5">
                    <h2 className="text-xl font-semibold">
                      {selectedEncounter.patient_name}
                    </h2>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                      <div>
                        <p className="text-gray-400">
                          Patient No.
                        </p>
                        <p className="font-medium">
                          {
                            selectedEncounter.patient_number
                          }
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-400">
                          Visit No.
                        </p>
                        <p className="font-medium">
                          {selectedEncounter.visit_number}
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-400">
                          Encounter
                        </p>
                        <p className="font-medium">
                          {
                            selectedEncounter.encounter_type
                          }
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-400">
                          Status
                        </p>
                        <p className="font-medium">
                          {selectedEncounter.status}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-800 rounded p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold">
                        Diagnosis
                      </h2>

                      <a
                      href={`/clinical/encounter/${selectedEncounter.encounter_id}`}
                      className="mb-4 inline-flex items-center rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                    >
                      Open Consultation Workspace
                    </a>

                    {savingDiagnosis && (
                        <span className="text-sm text-gray-400">
                          Saving...
                        </span>
                      )}
                    </div>

                    <ICDSearch
                      encounterId={
                        selectedEncounter.encounter_id
                      }
                      onSelect={handleDiagnosisSelect}
                    />
                  </div>
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
