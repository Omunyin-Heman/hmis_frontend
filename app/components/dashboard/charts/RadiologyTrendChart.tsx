"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

interface Props {
  data: {
    label: string;
    value: number;
  }[];
}

export default function RadiologyTrendChart({ data }: Props) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

      <h2 className="mb-6 text-xl font-semibold">
        Radiology Workload
      </h2>

      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={data}>

          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="label" />

          <YAxis />

          <Tooltip />

          <Area
            dataKey="value"
            stroke="#0891b2"
            fill="#a5f3fc"
          />

        </AreaChart>
      </ResponsiveContainer>

    </div>
  );
}