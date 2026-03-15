"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Info } from "lucide-react";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import { Badge } from "./Badge";

interface KpiCardProps {
  title: string;
  value: string | number;
  delta?: number;
  deltaLabel?: string;
  sparklineData?: number[];
  badge?: { label: string; variant?: "positive" | "negative" | "warning" | "info" | "gold" };
  trend?: "up" | "down" | "neutral";
  accent?: "positive" | "negative" | "warning" | "info" | "gold" | "purple";
  tooltip?: string;
  prefix?: string;
  suffix?: string;
  className?: string;
}

const ACCENT_COLORS = {
  positive: "#24D16F",
  negative: "#FF5C7A",
  warning: "#FFB547",
  info: "#4DA3FF",
  gold: "#D9B65B",
  purple: "#8B7CFF",
};

export function KpiCard({
  title, value, delta, deltaLabel, sparklineData, badge, trend,
  accent = "info", tooltip, prefix, suffix, className,
}: KpiCardProps) {
  const color = ACCENT_COLORS[accent];
  const isPositive = (delta ?? 0) >= 0;
  const sparkData = (sparklineData ?? []).map((v, i) => ({ i, v }));

  return (
    <div
      className={cn(
        "relative bg-surface-card border border-border/60 rounded-xl p-4 card-hover overflow-hidden group",
        className
      )}
    >
      {/* Subtle top accent line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl opacity-70" style={{ background: color }} />

      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-text-muted uppercase tracking-wider">{title}</span>
          {tooltip && (
            <Info className="w-3 h-3 text-text-muted/60 hover:text-text-muted cursor-help transition-colors" />
          )}
        </div>
        {badge && (
          <Badge variant={badge.variant ?? "info"} size="sm">{badge.label}</Badge>
        )}
      </div>

      <div className="flex items-end justify-between">
        <div>
          <div className="flex items-baseline gap-1">
            {prefix && <span className="text-lg font-mono text-text-muted">{prefix}</span>}
            <span className="text-2xl font-bold font-mono tracking-tight" style={{ color }}>
              {value}
            </span>
            {suffix && <span className="text-sm font-mono text-text-muted">{suffix}</span>}
          </div>
          {delta !== undefined && (
            <div className={cn(
              "flex items-center gap-1 mt-1 text-xs font-mono",
              isPositive ? "text-positive" : "text-negative"
            )}>
              {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              <span>{isPositive ? "+" : ""}{delta}%</span>
              {deltaLabel && <span className="text-text-muted font-sans">{deltaLabel}</span>}
            </div>
          )}
        </div>

        {sparkData.length > 0 && (
          <div className="w-20 h-10 opacity-70 group-hover:opacity-100 transition-opacity">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparkData}>
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke={color}
                  strokeWidth={1.5}
                  dot={false}
                  animationDuration={1000}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
