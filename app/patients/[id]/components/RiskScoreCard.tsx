"use client";

import {
  Activity,
  HeartPulse,
  Brain,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";

interface RiskScores {
  news2?: number;
  sepsis?: number;
  stroke?: number;
  mortality?: number;
}

interface Props {
  scores?: RiskScores;
}

function scoreColor(value: number) {
  if (value >= 8)
    return "text-red-600";

  if (value >= 5)
    return "text-orange-500";

  if (value >= 3)
    return "text-yellow-500";

  return "text-green-600";
}

function scoreBadge(value: number) {
  if (value >= 8)
    return "Critical";

  if (value >= 5)
    return "High";

  if (value >= 3)
    return "Moderate";

  return "Low";
}

export default function RiskScoreCard({
  scores = {},
}: Props) {

  const {

    news2 = 0,

    sepsis = 0,

    stroke = 0,

    mortality = 0,

  } = scores;

  return (

    <div className="rounded-xl bg-white shadow">

      <div className="border-b px-6 py-4">

        <h2 className="text-lg font-bold">
          Clinical Risk Scores
        </h2>

        <p className="text-sm text-gray-500">
          AI-assisted patient deterioration monitoring
        </p>

      </div>

      <div className="grid grid-cols-2 gap-5 p-6">

        <ScoreBox
          title="NEWS2"
          value={news2}
          icon={<Activity size={20} />}
        />

        <ScoreBox
          title="Sepsis"
          value={sepsis}
          icon={<ShieldAlert size={20} />}
        />

        <ScoreBox
          title="Stroke"
          value={stroke}
          icon={<Brain size={20} />}
        />

        <ScoreBox
          title="Mortality"
          value={mortality}
          icon={<HeartPulse size={20} />}
        />

      </div>

      <div className="border-t bg-gray-50 px-6 py-4">

        <div className="flex items-center gap-2">

          <TrendingUp
            size={18}
            className="text-blue-600"
          />

          <span className="text-sm text-gray-600">

            Highest Risk:

          </span>

          <span
            className={`font-semibold ${scoreColor(
              Math.max(news2, sepsis, stroke, mortality)
            )}`}
          >

            {scoreBadge(
              Math.max(news2, sepsis, stroke, mortality)
            )}

          </span>

        </div>

      </div>

    </div>

  );

}

function ScoreBox({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {

  return (

    <div className="rounded-lg border p-4 hover:shadow transition">

      <div className="flex items-center justify-between">

        <span className="font-medium">

          {title}

        </span>

        {icon}

      </div>

      <div
        className={`mt-4 text-4xl font-bold ${scoreColor(
          value
        )}`}
      >

        {value}

      </div>

      <div
        className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
          value >= 8
            ? "bg-red-100 text-red-700"
            : value >= 5
            ? "bg-orange-100 text-orange-700"
            : value >= 3
            ? "bg-yellow-100 text-yellow-700"
            : "bg-green-100 text-green-700"
        }`}
      >

        {scoreBadge(value)}

      </div>

    </div>

  );

}