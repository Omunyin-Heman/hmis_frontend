"use client";

import ICDSearch from "../components/clinical/ICDSearch";

type Diagnosis = {
  code: string;
  name: string;
};

export default function DoctorDashboard() {
  const encounterId = 1;

  async function saveDiagnosis(d: Diagnosis) {
    await fetch("http://localhost:8000/api/v1/clinical/diagnosis/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        encounter: encounterId,
        code: d.code,
        name: d.name,
      }),
    });
  }

  function handleDiagnosisSelect(d: Diagnosis) {
    console.log("Selected:", d);
    saveDiagnosis(d);
  }

  return (
    <div className="p-6 bg-gray-900 text-white min-h-screen">

      <h1 className="text-2xl mb-4">Doctor Dashboard</h1>

      {/* ✅ FIXED */}
      <ICDSearch
        encounterId={encounterId}
        onSelect={handleDiagnosisSelect}
      />

    </div>
  );
}