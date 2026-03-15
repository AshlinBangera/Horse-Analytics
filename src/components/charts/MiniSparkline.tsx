"use client";

import React from "react";
import { LineChart, Line, ResponsiveContainer, Area, AreaChart } from "recharts";

interface MiniSparklineProps {
  data: number[];
  color?: string;
  height?: number;
  filled?: boolean;
  strokeWidth?: number;
}

export function MiniSparkline({
  data,
  color = "#4DA3FF",
  height = 32,
  filled = false,
  strokeWidth = 1.5,
}: MiniSparklineProps) {
  const chartData = data.map((v, i) => ({ i, v }));

  if (filled) {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
          <defs>
            <linearGradient id={`sg-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={strokeWidth}
            fill={`url(#sg-${color.replace("#", "")})`}
            dot={false}
            animationDuration={800}
          />
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
        <Line
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={strokeWidth}
          dot={false}
          animationDuration={800}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
