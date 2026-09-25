"use client";

import {
  Building2,
  User,
  Calendar,
  FlaskConical,
  ShieldCheck,
  FileCheck2,
  QrCode,
  Barcode,
  Printer,
  Download,
} from "lucide-react";

interface ReportRow {
  parameter: string;
  result: string;
  unit: string;
  reference: string;
  interpretation: "Normal" | "High" | "Low";
}

export default function LaboratoryReport() {

  const report: ReportRow[] = [
    {
      parameter: "Hemoglobin",
      result: "11.2",
      unit: "g/dL",
      reference: "13 - 17",
      interpretation: "Low",
    },
    {
      parameter: "WBC",
      result: "7.8",
      unit: "10⁹/L",
      reference: "4 - 11",
      interpretation: "Normal",
    },
    {
      parameter: "Platelets",
      result: "186",
      unit: "10⁹/L",
      reference: "150 - 450",
      interpretation: "Normal",
    },
    {
      parameter: "Hematocrit",
      result: "34",
      unit: "%",
      reference: "40 - 52",
      interpretation: "Low",
    },
  ];

  return (

    <div className="mx-auto max-w-7xl space-y-8">

      {/* Toolbar */}

      <div className="flex flex-wrap justify-end gap-4">

        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >

          <Printer size={18} />

          Print

        </button>

        <button
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-white hover:bg-emerald-700"
        >

          <Download size={18} />

          Export PDF

        </button>

      </div>

      {/* Report */}

      <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-lg">

        {/* Hospital Header */}

        <div className="flex flex-col gap-6 border-b pb-8 md:flex-row md:justify-between">

          <div className="flex gap-4">

            <div className="rounded-2xl bg-blue-600 p-4 text-white">

              <Building2 size={42} />

            </div>

            <div>

              <h1 className="text-3xl font-bold">

                Enterprise Hospital

              </h1>

              <p className="text-slate-500">

                Laboratory Information System

              </p>

              <p className="text-sm text-slate-500">

                P.O Box 12345 Nairobi, Kenya

              </p>

              <p className="text-sm text-slate-500">

                Tel: +254 700 000000

              </p>

            </div>

          </div>

          <div className="text-right">

            <div className="flex justify-end">

              <QrCode size={64} />

            </div>

            <div className="mt-4 flex justify-end">

              <Barcode size={64} />

            </div>

          </div>

        </div>

        {/* Report Title */}

        <div className="py-8 text-center">

          <h2 className="text-3xl font-bold">

            LABORATORY REPORT

          </h2>

          <p className="mt-2 text-slate-500">

            Verified Official Laboratory Result

          </p>

        </div>

        {/* Patient Information */}

        <div className="grid gap-6 rounded-2xl bg-slate-50 p-6 md:grid-cols-4">

          <Info
            icon={<User size={18} />}
            label="Patient"
            value="John Mwangi"
          />

          <Info
            icon={<FileCheck2 size={18} />}
            label="MRN"
            value="MRN-100245"
          />

          <Info
            icon={<FlaskConical size={18} />}
            label="Investigation"
            value="Full Blood Count"
          />

          <Info
            icon={<Calendar size={18} />}
            label="Report Date"
            value="10 Jul 2026"
          />

        </div>

        {/* Results */}

        <div className="mt-10 overflow-hidden rounded-2xl border">

          <table className="min-w-full">

            <thead className="bg-slate-100">

              <tr>

                <th className="px-4 py-3 text-left">

                  Parameter

                </th>

                <th className="px-4 py-3 text-left">

                  Result

                </th>

                <th className="px-4 py-3 text-left">

                  Unit

                </th>

                <th className="px-4 py-3 text-left">

                  Reference Range

                </th>

                <th className="px-4 py-3 text-left">

                  Interpretation

                </th>

              </tr>

            </thead>

            <tbody>

              {report.map((row) => (

                <tr
                  key={row.parameter}
                  className="border-b"
                >

                  <td className="px-4 py-4 font-medium">

                    {row.parameter}

                  </td>

                  <td className="px-4 py-4">

                    {row.result}

                  </td>

                  <td className="px-4 py-4">

                    {row.unit}

                  </td>

                  <td className="px-4 py-4">

                    {row.reference}

                  </td>

                  <td className="px-4 py-4">

                    <Badge
                      value={row.interpretation}
                    />

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {/* Interpretation */}

        <div className="mt-10 rounded-2xl border border-blue-200 bg-blue-50 p-6">

          <h3 className="text-xl font-bold">

            Clinical Interpretation

          </h3>

          <p className="mt-3 leading-7 text-slate-700">

            Mild anemia demonstrated by reduced Hemoglobin
            and Hematocrit. White Blood Cell count and
            Platelet count remain within normal limits.
            Clinical correlation is recommended together
            with iron studies if indicated.

          </p>

        </div>

        {/* Verification */}

        <div className="mt-12 grid gap-8 md:grid-cols-2">

          <div>

            <h3 className="mb-3 text-lg font-bold">

              Verified By

            </h3>

            <div className="rounded-xl border p-5">

              <div className="flex items-center gap-3">

                <ShieldCheck
                  className="text-green-600"
                  size={26}
                />

                <div>

                  <h4 className="font-semibold">

                    Dr. Heman Omunyin

                  </h4>

                  <p className="text-sm text-slate-500">

                    Consultant Pathologist

                  </p>

                </div>

              </div>

            </div>

          </div>

          <div>

            <h3 className="mb-3 text-lg font-bold">

              Digital Signature

            </h3>

            <div className="flex h-32 items-center justify-center rounded-xl border-2 border-dashed border-slate-300">

              <p className="text-slate-500">

                Electronically Signed

              </p>

            </div>

          </div>

        </div>

        {/* Footer */}

        <div className="mt-12 border-t pt-6 text-center text-sm text-slate-500">

          This report was generated electronically by the
          Enterprise Hospital Information System.
          Any alteration invalidates this report.

        </div>

      </div>

    </div>

  );

}

function Badge({
  value,
}: {
  value: "Normal" | "High" | "Low";
}) {

  const colors = {
    Normal: "bg-green-100 text-green-700",
    High: "bg-red-100 text-red-700",
    Low: "bg-yellow-100 text-yellow-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${colors[value]}`}
    >
      {value}
    </span>
  );
}

function Info({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {

  return (

    <div>

      <div className="mb-2 flex items-center gap-2 text-slate-500">

        {icon}

        <span>{label}</span>

      </div>

      <h3 className="font-semibold">

        {value}

      </h3>

    </div>

  );

}