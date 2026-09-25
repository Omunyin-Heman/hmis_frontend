"use client";

import { useState } from "react";

import RadiologyDashboard from "@/app/components/radiology/RadiologyDashboard";
import RadiologyWorklist from "@/app/components/radiology/RadiologyWorklist";
import ImagingOrders from "@/app/components/radiology/ImagingOrders";

type RadiologyView = "dashboard" | "worklist" | "orders";

export default function RadiologyPage() {
  const [activeView, setActiveView] =
    useState<RadiologyView>("dashboard");

  return (
    <div className="space-y-6 p-6">
      {/* =====================================================
          PAGE HEADER
      ===================================================== */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Radiology
        </h1>

        <p className="mt-1 text-slate-500">
          Imaging, diagnostic studies, orders and radiology workflow
        </p>
      </div>

      {/* =====================================================
          NAVIGATION
      ===================================================== */}
      <div className="rounded-xl bg-white shadow">
        <div className="flex overflow-x-auto border-b">
          <button
            type="button"
            onClick={() => setActiveView("dashboard")}
            className={`whitespace-nowrap px-6 py-4 text-sm font-medium ${
              activeView === "dashboard"
                ? "border-b-2 border-blue-700 text-blue-700"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Dashboard
          </button>

          <button
            type="button"
            onClick={() => setActiveView("worklist")}
            className={`whitespace-nowrap px-6 py-4 text-sm font-medium ${
              activeView === "worklist"
                ? "border-b-2 border-blue-700 text-blue-700"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Worklist
          </button>

          <button
            type="button"
            onClick={() => setActiveView("orders")}
            className={`whitespace-nowrap px-6 py-4 text-sm font-medium ${
              activeView === "orders"
                ? "border-b-2 border-blue-700 text-blue-700"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Imaging Orders
          </button>
        </div>
      </div>

      {/* =====================================================
          CONTENT
      ===================================================== */}

      {activeView === "dashboard" && <RadiologyDashboard />}

      {activeView === "worklist" && <RadiologyWorklist />}

      {activeView === "orders" && <ImagingOrders />}
    </div>
  );
}