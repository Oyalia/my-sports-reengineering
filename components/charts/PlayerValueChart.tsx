"use client";

import React from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface PlayerValueChartProps {
  data: {
    date: string;
    value: number;
    formattedValue: string;
  }[];
  color?: string;
}

interface ValueTooltipProps {
  active?: boolean;
  payload?: Array<{ stroke?: string; payload: { date: string; formattedValue: string } }>;
}

const CustomTooltip = ({ active, payload }: ValueTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#00131a]/90 backdrop-blur-md border border-white/10 p-3 rounded-lg shadow-xl">
        <p className="text-white/40 text-xs mb-1">{payload[0].payload.date}</p>
        <p className="text-xl font-black" style={{ color: payload[0].stroke }}>
          {payload[0].payload.formattedValue}
        </p>
      </div>
    );
  }
  return null;
};

export function PlayerValueChart({ data, color = "#10b981" }: PlayerValueChartProps) {
  if (!data || data.length === 0) return null;

  return (
    <div className="w-full h-[150px] sm:h-[180px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.4} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.2)', strokeWidth: 1 }} />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorValue)"
            activeDot={{ r: 6, fill: color, stroke: "#00131a", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
