"use client";

import React, { useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine
} from "recharts";
import { PERFORMANCE_DATA } from "@/lib/mockData";
import { TabSwitcher } from "@/components/ui/TabSwitcher";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const val = payload[0]?.value as number;
  return (
    <div className="bg-surface-elevated border border-border rounded-lg p-2.5 shadow-elevated text-xs">
      <div className="text-text-muted mb-1">{label}</div>
      <div className={`font-mono font-bold ${val >= 0 ? "text-positive" : "text-negative"}`}>
        {val >= 0 ? "+" : ""}{val?.toFixed(1)}% ROI
      </div>
    </div>
  );
};

export function PerformanceChart() {
  const [period, setPeriod] = useState("daily");
  const data = PERFORMANCE_DATA[period as keyof typeof PERFORMANCE_DATA];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-end mb-3">
        <TabSwitcher
          tabs={[
            { id: "daily", label: "Daily" },
            { id: "weekly", label: "Weekly" },
            { id: "monthly", label: "Monthly" },
          ]}
          active={period}
          onChange={setPeriod}
          variant="buttons"
        />
      </div>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="roiGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4DA3FF" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#4DA3FF" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E" strokeOpacity={0.4} vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#73819E" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#73819E" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
            <ReferenceLine y={0} stroke="#2B3B5E" strokeDasharray="4 4" />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="cumRoi"
              stroke="#4DA3FF"
              strokeWidth={2}
              fill="url(#roiGrad)"
              dot={false}
              animationDuration={1200}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
