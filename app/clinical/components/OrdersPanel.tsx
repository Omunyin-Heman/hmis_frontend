"use client";

import { useState } from "react";

import {
  FlaskConical,
  Pill,
  ScanLine,
  Scissors,
  ArrowRightCircle,
} from "lucide-react";

import LabOrders from "./orders/LabOrders";
import RadiologyOrders from "./orders/RadiologyOrders";
import MedicationOrders from "./orders/MedicationOrders";
import ProcedureOrders from "./orders/ProcedureOrders";
import ReferralOrders from "./orders/ReferralOrders";

interface Props {
  encounterId: number;
}

type OrderTab =
  | "LAB"
  | "RAD"
  | "MED"
  | "PROC"
  | "REF";

export default function OrdersPanel({
  encounterId,
}: Props) {
  const [activeTab, setActiveTab] =
    useState<OrderTab>("LAB");

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
      {/* ===================================================== */}
      {/* HEADER */}
      {/* ===================================================== */}

      <div className="border-b p-6">
        <h2 className="text-xl font-bold">
          Orders
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Create laboratory requests,
          radiology studies,
          prescriptions, procedures and
          referrals.
        </p>
      </div>

      {/* ===================================================== */}
      {/* TABS */}
      {/* ===================================================== */}

      <div className="flex gap-3 overflow-x-auto border-b p-4">
        <Tab
          active={activeTab === "LAB"}
          icon={<FlaskConical size={18} />}
          title="Laboratory"
          onClick={() =>
            setActiveTab("LAB")
          }
        />

        <Tab
          active={activeTab === "RAD"}
          icon={<ScanLine size={18} />}
          title="Radiology"
          onClick={() =>
            setActiveTab("RAD")
          }
        />

        <Tab
          active={activeTab === "MED"}
          icon={<Pill size={18} />}
          title="Medication"
          onClick={() =>
            setActiveTab("MED")
          }
        />

        <Tab
          active={activeTab === "PROC"}
          icon={<Scissors size={18} />}
          title="Procedure"
          onClick={() =>
            setActiveTab("PROC")
          }
        />

        <Tab
          active={activeTab === "REF"}
          icon={
            <ArrowRightCircle size={18} />
          }
          title="Referral"
          onClick={() =>
            setActiveTab("REF")
          }
        />
      </div>

      {/* ===================================================== */}
      {/* WORKSPACE */}
      {/* ===================================================== */}

      <div className="p-6">
        {activeTab === "LAB" && (
          <LabOrders
            encounterId={encounterId}
          />
        )}

        {activeTab === "RAD" && (
          <RadiologyOrders
            encounterId={encounterId}
          />
        )}

        {activeTab === "MED" && (
          <MedicationOrders
            encounterId={encounterId}
          />
        )}

        {activeTab === "PROC" && (
          <ProcedureOrders
            encounterId={encounterId}
          />
        )}

        {activeTab === "REF" && (
          <ReferralOrders
            encounterId={encounterId}
          />
        )}
      </div>
    </div>
  );
}

/* ===================================================== */
/* TAB */
/* ===================================================== */

interface TabProps {
  active: boolean;
  icon: React.ReactNode;
  title: string;
  onClick: () => void;
}

function Tab({
  active,
  icon,
  title,
  onClick,
}: TabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
        active
          ? "bg-blue-600 text-white shadow"
          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
      }`}
    >
      {icon}

      <span>{title}</span>
    </button>
  );
}