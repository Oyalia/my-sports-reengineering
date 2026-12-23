"use client";

import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface TeamFormPoint {
  matchDay: number;
  points: number;
  result: "W" | "D" | "L";
  opponent: string;
  score: string;
}

interface TeamFormChartProps {
  data: TeamFormPoint[];
}

interface FormTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: TeamFormPoint }>;
}

const CustomTooltip = ({ active, payload }: FormTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const resultColor = data.result === "W" ? "#10b981" : data.result === "D" ? "#f59e0b" : "#ef4444";
    return (
      <div className="bg-[#00131a]/90 backdrop-blur-md border border-white/10 p-3 rounded-lg shadow-xl text-white">
        <p className="text-white/40 text-xs mb-1 font-bold">Тур {data.matchDay}</p>
        <p className="text-sm font-bold mb-1">проти {data.opponent}</p>
        <div className="flex items-center gap-2">
          <span className="font-black px-2 py-0.5 rounded text-xs" style={{ backgroundColor: `${resultColor}33`, color: resultColor }}>
            {data.result === "W" ? "Перемога" : data.result === "D" ? "Нічия" : "Поразка"}
          </span>
          <span className="font-bold text-lg">{data.score}</span>
        </div>
        <p className="text-white/60 text-xs mt-2">Очок: {data.points}</p>
      </div>
    );
  }
  return null;
};

export function TeamFormChart({ data }: TeamFormChartProps) {
  if (!data || data.length === 0) return null;

  return (
    <div className="w-full h-[250px] sm:h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis 
            dataKey="matchDay" 
            stroke="rgba(255,255,255,0.2)" 
            tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }} 
            tickMargin={10}
            tickFormatter={(val) => `Тур ${val}`}
          />
          <YAxis 
            stroke="rgba(255,255,255,0.2)" 
            tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }} 
            width={40}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }} />
          <Line
            type="monotone"
            dataKey="points"
            stroke="#3b82f6"
            strokeWidth={3}
            dot={{ r: 4, fill: "#00131a", stroke: "#3b82f6", strokeWidth: 2 }}
            activeDot={{ r: 6, fill: "#3b82f6", stroke: "#00131a", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
