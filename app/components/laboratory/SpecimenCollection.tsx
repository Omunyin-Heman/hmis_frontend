"use client";

import { useState } from "react";

import {
  ScanLine,
  TestTube2,
  User,
  CalendarClock,
  CheckCircle2,
  Printer,
  Barcode,
  Clock3,
} from "lucide-react";

interface SpecimenForm {
  barcode: string;
  patient: string;
  mrn: string;
  test: string;
  specimenType: string;
  collector: string;
  collectionDate: string;
  collectionTime: string;
  priority: string;
}

export default function SpecimenCollection() {

  const now = new Date();

  const [form, setForm] = useState<SpecimenForm>({
    barcode: "",
    patient: "",
    mrn: "",
    test: "",
    specimenType: "Whole Blood",
    collector: "",
    collectionDate: now.toISOString().split("T")[0],
    collectionTime: now.toTimeString().substring(0, 5),
    priority: "Routine",
  });

  function update<K extends keyof SpecimenForm>(
    key: K,
    value: SpecimenForm[K]
  ) {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  function generateBarcode() {
    update(
      "barcode",
      `LAB-${Date.now()}`
    );
  }

  function saveCollection() {
    console.log(form);

    alert("Specimen collected successfully.");
  }

  return (

    <div className="space-y-8">

      {/* HEADER */}

      <div className="rounded-3xl bg-gradient-to-r from-indigo-700 to-cyan-600 p-8 text-white shadow-xl">

        <div className="flex items-center gap-4">

          <div className="rounded-2xl bg-white/20 p-4">

            <TestTube2 size={34} />

          </div>

          <div>

            <h1 className="text-3xl font-bold">

              Specimen Collection

            </h1>

            <p className="mt-2 text-blue-100">

              Barcode Tracking • Chain of Custody • Collection Verification

            </p>

          </div>

        </div>

      </div>

      {/* FORM */}

      <div className="grid gap-6 xl:grid-cols-2">

        {/* LEFT */}

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">

          <h2 className="text-xl font-bold">

            Patient Information

          </h2>

          <Input
            label="Patient Name"
            icon={<User size={18} />}
            value={form.patient}
            onChange={(v) => update("patient", v)}
          />

          <Input
            label="Medical Record Number"
            icon={<Barcode size={18} />}
            value={form.mrn}
            onChange={(v) => update("mrn", v)}
          />

          <Input
            label="Requested Test"
            icon={<TestTube2 size={18} />}
            value={form.test}
            onChange={(v) => update("test", v)}
          />

          <div>

            <label className="mb-2 block font-medium">

              Specimen Type

            </label>

            <select
              value={form.specimenType}
              onChange={(e) =>
                update("specimenType", e.target.value)
              }
              className="w-full rounded-xl border p-3"
            >

              <option>Whole Blood</option>

              <option>Serum</option>

              <option>Plasma</option>

              <option>Urine</option>

              <option>CSF</option>

              <option>Stool</option>

              <option>Sputum</option>

              <option>Swab</option>

            </select>

          </div>

          <div>

            <label className="mb-2 block font-medium">

              Priority

            </label>

            <select
              value={form.priority}
              onChange={(e) =>
                update("priority", e.target.value)
              }
              className="w-full rounded-xl border p-3"
            >

              <option>Routine</option>

              <option>Urgent</option>

              <option>STAT</option>

            </select>

          </div>

        </div>

        {/* RIGHT */}

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">

          <h2 className="text-xl font-bold">

            Collection Details

          </h2>

          <div className="flex gap-3">

            <Input
              label="Barcode"
              icon={<ScanLine size={18} />}
              value={form.barcode}
              onChange={(v) => update("barcode", v)}
            />

            <button
              onClick={generateBarcode}
              className="mt-8 rounded-xl bg-blue-600 px-4 text-white hover:bg-blue-700"
            >

              Generate

            </button>

          </div>

          <Input
            label="Collector"
            icon={<User size={18} />}
            value={form.collector}
            onChange={(v) => update("collector", v)}
          />

          <div className="grid gap-4 md:grid-cols-2">

            <div>

              <label className="mb-2 block font-medium">

                Collection Date

              </label>

              <input
                type="date"
                value={form.collectionDate}
                onChange={(e) =>
                  update("collectionDate", e.target.value)
                }
                className="w-full rounded-xl border p-3"
              />

            </div>

            <div>

              <label className="mb-2 block font-medium">

                Collection Time

              </label>

              <input
                type="time"
                value={form.collectionTime}
                onChange={(e) =>
                  update("collectionTime", e.target.value)
                }
                className="w-full rounded-xl border p-3"
              />

            </div>

          </div>

          <div className="grid gap-4 md:grid-cols-2">

            <button
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-700 py-3 text-white hover:bg-slate-800"
            >

              <Printer size={18} />

              Print Barcode Label

            </button>

            <button
              onClick={saveCollection}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-white hover:bg-emerald-700"
            >

              <CheckCircle2 size={18} />

              Confirm Collection

            </button>

          </div>

        </div>

      </div>

      {/* CHAIN OF CUSTODY */}

      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">

        <h2 className="mb-6 text-xl font-bold">

          Specimen Tracking Timeline

        </h2>

        <div className="space-y-5">

          <TimelineItem
            icon={<Clock3 size={18} />}
            title="Laboratory Order Created"
            value="Awaiting specimen collection"
          />

          <TimelineItem
            icon={<ScanLine size={18} />}
            title="Barcode Assigned"
            value={form.barcode || "Not generated"}
          />

          <TimelineItem
            icon={<CalendarClock size={18} />}
            title="Collection Scheduled"
            value={`${form.collectionDate} ${form.collectionTime}`}
          />

          <TimelineItem
            icon={<TestTube2 size={18} />}
            title="Specimen Status"
            value="Ready for laboratory reception"
          />

        </div>

      </div>

    </div>

  );

}

interface InputProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  onChange: (value: string) => void;
}

function Input({
  label,
  value,
  icon,
  onChange,
}: InputProps) {

  return (

    <div>

      <label className="mb-2 block font-medium">

        {label}

      </label>

      <div className="flex items-center gap-3 rounded-xl border p-3">

        <div className="text-slate-500">

          {icon}

        </div>

        <input
          className="w-full outline-none"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />

      </div>

    </div>

  );

}

interface TimelineItemProps {
  icon: React.ReactNode;
  title: string;
  value: string;
}

function TimelineItem({
  icon,
  title,
  value,
}: TimelineItemProps) {

  return (

    <div className="flex items-start gap-4 rounded-xl border border-slate-200 p-4">

      <div className="rounded-full bg-blue-100 p-3 text-blue-700">

        {icon}

      </div>

      <div>

        <h3 className="font-semibold">

          {title}

        </h3>

        <p className="mt-1 text-sm text-slate-500">

          {value}

        </p>

      </div>

    </div>

  );

}