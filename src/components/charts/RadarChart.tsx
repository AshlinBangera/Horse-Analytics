"use client";

import React from "react";
import {
  RadarChart as RechartsRadar, PolarGrid, PolarAngleAxis,
  Radar, ResponsiveContainer, Tooltip, Legend
} from "recharts";

interface RadarChartProps {
  data: { subject: string; A: number; B?: number }[];
  nameA?: string;
  nameB?: string;
  colorA?: string;
  colorB?: string;
  height?: number;
}

export function RadarChart({ data, nameA = "Horse A", nameB, colorA = "#4DA3FF", colorB = "#24D16F", height = 240 }: RadarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsRadar cx="50%" cy="50%" outerRadius="80%" data={data}>
        <PolarGrid stroke="#2B3B5E" />
        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "#73819E" }} />
        <Radar name={nameA} dataKey="A" stroke={colorA} fill={colorA} fillOpacity={0.15} strokeWidth={1.5} />
        {nameB && (
          <Radar name={nameB} dataKey="B" stroke={colorB} fill={colorB} fillOpacity={0.1} strokeWidth={1.5} />
        )}
        <Tooltip
          contentStyle={{ background: "#22314F", border: "1px solid #2B3B5E", borderRadius: 8, fontSize: 11 }}
          labelStyle={{ color: "#A9B4CC" }}
        />
        {nameB && <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />}
      </RechartsRadar>
    </ResponsiveContainer>
  );
}
