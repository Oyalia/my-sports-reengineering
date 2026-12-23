"use client";

import React from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from "recharts";

interface PlayerRadarChartProps {
  data: {
    subject: string;
    A: number;
    fullMark: number;
  }[];
  color: string;
}

interface RadarTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number; stroke?: string; payload: { subject: string } }>;
}

const CustomTooltip = ({ active, payload }: RadarTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#00131a]/90 backdrop-blur-md border border-white/10 p-3 rounded-lg shadow-xl">
        <p className="text-white/60 text-xs font-bold mb-1">{payload[0].payload.subject}</p>
        <p className="text-xl font-black" style={{ color: payload[0].stroke }}>
          {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

export function PlayerRadarChart({ data, color }: PlayerRadarChartProps) {
  if (!data || data.length === 0) return null;

  return (
    <div className="w-full h-[250px] sm:h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="rgba(255,255,255,0.1)" />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: "rgba(255,255,255,0.6)", fontSize: 11, fontWeight: "bold" }} 
          />
          <PolarRadiusAxis angle={30} domain={[0, 99]} tick={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Radar
            name="Player"
            dataKey="A"
            stroke={color}
            fill={color}
            fillOpacity={0.4}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
