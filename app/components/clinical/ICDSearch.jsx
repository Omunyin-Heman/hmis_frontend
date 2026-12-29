"use client";

import { useState } from "react";
import { fetchWithAuth } from "../../lib/api";

export default function ICDSearch({ encounterId, onSelect }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function searchICD(q) {
    setQuery(q);

    const searchTerm = q.trim();

    if (!searchTerm) {
      setResults([]);
      setError(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const data = await fetchWithAuth(
        `/clinical/icd10/?q=${encodeURIComponent(searchTerm)}`
      );

      if (Array.isArray(data)) {
        setResults(data);
      } else {
        setResults([]);
        setError("Unexpected ICD search response.");
      }
    } catch (err) {
      console.error("Failed to search ICD-10:", err);

      setResults([]);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to search ICD-10."
      );
    } finally {
      setLoading(false);
    }
  }

  function selectDiagnosis(item) {
    setQuery(`${item.code} - ${item.name}`);
    setResults([]);
    onSelect?.(item);
  }

  return (
    <div className="bg-gray-800 p-4 rounded">
      <input
        className="w-full p-2 text-black rounded"
        placeholder="Search ICD..."
        value={query}
        onChange={(e) => void searchICD(e.target.value)}
      />

      {loading && (
        <p className="mt-2 text-sm text-gray-400">
          Searching ICD-10...
        </p>
      )}

      {error && (
        <p className="mt-2 text-sm text-red-400">
          {error}
        </p>
      )}

      {results.length > 0 && (
        <div className="mt-2 max-h-40 overflow-y-auto">
          {results.map((r) => (
            <button
              key={r.code}
              type="button"
              onClick={() => selectDiagnosis(r)}
              className="w-full text-left p-2 hover:bg-gray-700 cursor-pointer text-white"
            >
              {r.code} - {r.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
