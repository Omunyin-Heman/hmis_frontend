"use client";

import { useState } from "react";

export default function AIClinicalAssistant() {
  const [symptoms, setSymptoms] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function analyze() {
    setLoading(true);
    setResult("");

    try {
      const res = await fetch("/api/ai/clinical", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ symptoms }),
      });

      const data = await res.json();
      setResult(data.result);

    } catch (err) {
      setResult("❌ AI error");
    }

    setLoading(false);
  }

  return (
    <div className="border p-4 rounded mt-6">
      <h2 className="font-bold mb-2">🧠 AI Clinical Assistant</h2>

      <textarea
        className="border p-2 w-full mb-2"
        placeholder="Enter symptoms (e.g. fever, chills, headache)..."
        onChange={(e) => setSymptoms(e.target.value)}
      />

      <button
        onClick={analyze}
        className="bg-green-600 text-white px-4 py-2 rounded"
      >
        {loading ? "Analyzing..." : "Analyze"}
      </button>

      {result && (
        <div className="mt-4 bg-gray-100 p-3 rounded whitespace-pre-wrap">
          {result}
        </div>
      )}
    </div>
  );
}