"use client";

import PatientTrendChart from "./charts/PatientTrendChart";
import AdmissionTrendChart from "./charts/AdmissionTrendChart";
import RevenueTrendChart from "./charts/RevenueTrendChart";
import LaboratoryTrendChart from "./charts/LaboratoryTrendChart";
import RadiologyTrendChart from "./charts/RadiologyTrendChart";

interface DashboardChartsProps {
  charts: {
    patient_trends: any[];
    admission_trends: any[];
    revenue_trends: any[];
    laboratory_workload: any[];
    radiology_workload: any[];
  };
}

export default function DashboardCharts({
  charts,
}: DashboardChartsProps) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">

      <PatientTrendChart
        data={charts.patient_trends}
      />

      <AdmissionTrendChart
        data={charts.admission_trends}
      />

      <RevenueTrendChart
        data={charts.revenue_trends}
      />

      <LaboratoryTrendChart
        data={charts.laboratory_workload}
      />

      <RadiologyTrendChart
        data={charts.radiology_workload}
      />

    </div>
  );
}