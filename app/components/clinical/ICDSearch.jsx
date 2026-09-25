"use client";

import { useState } from "react";

export default function ICDSearch({ encounterId, onSelect }) {
  const [results, setResults] = useState([]);

  async function searchICD(q) {
    if (!q) return setResults([]);

    const res = await fetch(
      `http://localhost:8000/api/v1/clinical/icd10/?q=${q}`
    );

    setResults(await res.json());
  }

  async function selectDiagnosis(item) {
    await fetch("http://localhost:8000/api/v1/clinical/diagnosis/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        encounter: encounterId,
        code: item.code,
        name: item.name,
      }),
    });

    onSelect && onSelect(item);
  }

  return (
    <div className="bg-gray-800 p-4 rounded">
      <input
        className="w-full p-2 text-black"
        placeholder="Search ICD..."
        onChange={(e) => searchICD(e.target.value)}
      />

      <div className="mt-2 max-h-40 overflow-y-auto">
        {results.map((r) => (
          <div
            key={r.code}
            onClick={() => selectDiagnosis(r)}
            className="p-2 hover:bg-gray-700 cursor-pointer text-white"
          >
            {r.code} - {r.name}
          </div>
        ))}
      </div>
    </div>
  );
}