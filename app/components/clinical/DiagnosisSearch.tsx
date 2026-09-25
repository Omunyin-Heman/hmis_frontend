"use client";

import { useState } from "react";

export default function DiagnosisSearch({ onSelect }: any) {
  const [results, setResults] = useState([]);

  async function search(q: string) {
    const res = await fetch(
      `http://localhost:8000/api/v1/clinical/icd10/?q=${q}`
    );
    const data = await res.json();
    setResults(data);
  }

  return (
    <div>
      <input
        className="border p-2 w-full"
        placeholder="Search diagnosis..."
        onChange={(e) => search(e.target.value)}
      />

      {results.map((r: any) => (
        <div
          key={r.code}
          className="p-2 border cursor-pointer hover:bg-gray-100"
          onClick={() => onSelect(r)}
        >
          {r.code} — {r.name}
        </div>
      ))}
    </div>
  );
}