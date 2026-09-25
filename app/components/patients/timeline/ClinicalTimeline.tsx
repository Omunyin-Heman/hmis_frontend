"use client";

import { useState } from "react";

import TimelineFilters from "./TimelineFilters";
import EncounterTimeline from "./EncounterTimeline";
import AdmissionTimeline from "./AdmissionTimeline";
import LaboratoryTimeline from "./LaboratoryTimeline";
import RadiologyTimeline from "./RadiologyTimeline";
import MedicationTimeline from "./MedicationTimeline";
import ProcedureTimeline from "./ProcedureTimeline";
import ClinicalNotesTimeline from "./ClinicalNotesTimeline";
import AIClinicalSummary from "./AIClinicalSummary";
import LiveTimeline from "./LiveTimeline";

interface Props {
  patientId: number;
}

export default function ClinicalTimeline({
  patientId,
}: Props) {

  const [filters, setFilters] = useState({
    encounters: true,
    admissions: true,
    laboratory: true,
    radiology: true,
    medications: true,
    procedures: true,
    notes: true,
  });

  return (

    <div className="space-y-8">

      {/* HEADER */}

      <div className="flex items-center justify-between">

        <div>

          <h2 className="text-3xl font-bold text-slate-800">

            Clinical Timeline

          </h2>

          <p className="mt-2 text-slate-500">

            Complete longitudinal electronic medical record

          </p>

        </div>

      </div>

      {/* FILTERS */}

      <TimelineFilters
        filters={filters}
        onChange={setFilters}
      />

      {/* AI SUMMARY */}

      <AIClinicalSummary patientId={patientId} />

      {/* LIVE STATUS */}

      <LiveTimeline patientId={patientId} />

      {/* TIMELINE */}

      <div className="space-y-6">

        {filters.encounters && (
          <EncounterTimeline patientId={patientId} />
        )}

        {filters.admissions && (
          <AdmissionTimeline patientId={patientId} />
        )}

        {filters.laboratory && (
          <LaboratoryTimeline patientId={patientId} />
        )}

        {filters.radiology && (
          <RadiologyTimeline patientId={patientId} />
        )}

        {filters.medications && (
          <MedicationTimeline patientId={patientId} />
        )}

        {filters.procedures && (
          <ProcedureTimeline patientId={patientId} />
        )}

        {filters.notes && (
          <ClinicalNotesTimeline patientId={patientId} />
        )}

      </div>

    </div>

  );
}