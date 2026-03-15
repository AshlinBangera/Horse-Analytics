"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  variant?: "positive" | "negative" | "warning" | "info" | "gold" | "purple" | "muted" | "outline";
  size?: "sm" | "md";
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
}

export function Badge({ variant = "muted", size = "sm", children, className, glow }: BadgeProps) {
  const variants = {
    positive: "bg-positive/10 text-positive border-positive/20",
    negative: "bg-negative/10 text-negative border-negative/20",
    warning: "bg-warning/10 text-warning border-warning/20",
    info: "bg-info/10 text-info border-info/20",
    gold: "bg-gold/10 text-gold border-gold/20",
    purple: "bg-purple/10 text-purple border-purple/20",
    muted: "bg-surface-elevated text-text-muted border-border/60",
    outline: "bg-transparent text-text-secondary border-border",
  };

  const sizes = {
    sm: "text-[10px] px-1.5 py-0.5",
    md: "text-xs px-2 py-1",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border font-medium tracking-wide",
        variants[variant],
        sizes[size],
        glow && variant === "positive" && "glow-positive",
        glow && variant === "negative" && "glow-negative",
        className
      )}
    >
      {children}
    </span>
  );
}

interface ConfidenceBadgeProps {
  value: number;
  size?: "sm" | "md";
}

export function ConfidenceBadge({ value, size = "sm" }: ConfidenceBadgeProps) {
  const variant = value >= 80 ? "positive" : value >= 60 ? "warning" : "muted";
  return (
    <Badge variant={variant} size={size}>
      {value}% conf
    </Badge>
  );
}

interface EdgeBadgeProps {
  edge: number;
  size?: "sm" | "md";
}

export function EdgeBadge({ edge, size = "sm" }: EdgeBadgeProps) {
  if (edge <= 0) return <Badge variant="negative" size={size}>{edge.toFixed(1)}%</Badge>;
  if (edge >= 20) return <Badge variant="positive" size={size} glow>{`+${edge.toFixed(1)}%`}</Badge>;
  if (edge >= 10) return <Badge variant="warning" size={size}>{`+${edge.toFixed(1)}%`}</Badge>;
  return <Badge variant="muted" size={size}>{`+${edge.toFixed(1)}%`}</Badge>;
}

interface SignalBadgeProps {
  signal: string;
  size?: "sm" | "md";
}

export function SignalBadge({ signal, size = "sm" }: SignalBadgeProps) {
  const map: Record<string, "positive" | "warning" | "negative" | "info" | "gold"> = {
    "Value": "positive",
    "Strong": "gold",
    "Each-Way": "info",
    "Lay": "negative",
    "Model": "purple" as never,
  };
  return <Badge variant={map[signal] || "muted"} size={size}>{signal}</Badge>;
}

interface RiskBadgeProps {
  risk: "Low" | "Medium" | "High" | number;
  size?: "sm" | "md";
}

export function RiskBadge({ risk, size = "sm" }: RiskBadgeProps) {
  const label = typeof risk === "number"
    ? risk < 30 ? "Low" : risk < 60 ? "Medium" : "High"
    : risk;
  const variant = label === "Low" ? "positive" : label === "Medium" ? "warning" : "negative";
  return <Badge variant={variant} size={size}>{label} Risk</Badge>;
}
