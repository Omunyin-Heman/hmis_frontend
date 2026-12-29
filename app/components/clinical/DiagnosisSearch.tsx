"use client";

import { useState } from "react";

interface Diagnosis {
  code: string;
  name: string;
  description?: string;
}

export default function DiagnosisSearch({
  onSelect,
}: {
  onSelect: (diagnosis: Diagnosis) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Diagnosis[]>([]);

  async function search(q: string) {
    setQuery(q);

    if (!q.trim()) {
      setResults([]);
      return;
    }

    const res = await fetch(
      `http://localhost:8000/api/v1/clinical/icd10/?q=${encodeURIComponent(q)}`
    );

    const data = await res.json();
    setResults(data);
  }

  function handleSelect(diagnosis: Diagnosis) {
    setQuery(`${diagnosis.code} ? ${diagnosis.name}`);
    setResults([]);
    onSelect(diagnosis);
  }

  return (
    <div className="relative">
      <input
        className="border p-2 w-full"
        placeholder="Search diagnosis..."
        value={query}
        onChange={(e) => search(e.target.value)}
      />

      {results.length > 0 && (
        <div className="absolute z-50 w-full bg-white border">
          {results.map((r) => (
            <div
              key={r.code}
              className="p-2 border-b cursor-pointer hover:bg-gray-100"
              onClick={() => handleSelect(r)}
            >
              {r.code} ? {r.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
