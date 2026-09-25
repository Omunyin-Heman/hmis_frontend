"use client";

import ICDSearch from "../components/clinical/ICDSearch";

type Diagnosis = {
  code: string;
  name: string;
};

export default function DoctorDashboard() {
  const encounterId = 1; // 🔥 required

  function handleDiagnosisSelect(d: Diagnosis) {
    console.log("Selected diagnosis:", d);
  }

  return (
    <div className="flex h-screen bg-gray-900 text-white">

      {/* LEFT NAV */}
      <div className="w-60 bg-gray-800 p-4">
        <h2 className="text-xl mb-4">HMIS</h2>
        <div>Dashboard</div>
        <div>Patients</div>
        <div>Orders</div>
      </div>

      {/* MAIN */}
      <div className="flex-1 p-6 overflow-y-auto">

        <h1 className="text-2xl mb-4">Doctor Dashboard</h1>

        {/* SOAP */}
        <div className="bg-gray-800 p-4 mb-4 rounded">
          <h3>SOAP Notes</h3>
          <textarea className="w-full p-2 mt-2 text-black" placeholder="Subjective" />
          <textarea className="w-full p-2 mt-2 text-black" placeholder="Objective" />
          <textarea className="w-full p-2 mt-2 text-black" placeholder="Assessment" />
          <textarea className="w-full p-2 mt-2 text-black" placeholder="Plan" />
        </div>

        {/* ICD SEARCH ✅ FIXED */}
        <ICDSearch
          encounterId={encounterId}
          onSelect={handleDiagnosisSelect}
        />

      </div>

      {/* RIGHT PANEL */}
      <div className="w-80 bg-gray-800 p-4">
        <h3>Vitals</h3>
        <p>Temp: --</p>
        <p>Pulse: --</p>
        <p>BP: --</p>
        <p>SpO2: --</p>
      </div>

    </div>
  );
}