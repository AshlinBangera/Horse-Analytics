import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatOdds(odds: number): string {
  return odds.toFixed(2);
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(decimals)}%`;
}

export function formatCurrency(value: number): string {
  if (Math.abs(value) >= 1000) {
    return `£${(value / 1000).toFixed(1)}k`;
  }
  return `£${value.toFixed(0)}`;
}

export function getEdgeColor(edge: number): string {
  if (edge >= 15) return "text-positive";
  if (edge >= 8) return "text-warning";
  if (edge >= 0) return "text-text-secondary";
  return "text-negative";
}

export function getConfidenceColor(confidence: number): string {
  if (confidence >= 80) return "text-positive";
  if (confidence >= 60) return "text-warning";
  return "text-text-secondary";
}

export function getPositionColor(position: number): string {
  if (position === 1) return "text-gold";
  if (position === 2) return "text-text-secondary";
  if (position === 3) return "text-warning";
  return "text-text-muted";
}

export function interpolateColor(value: number, min: number, max: number): string {
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)));
  if (t < 0.5) {
    const r = Math.round(18 + t * 2 * (217 - 18));
    const g = Math.round(35 + t * 2 * (182 - 35));
    const b = Math.round(61 + t * 2 * (91 - 61));
    return `rgb(${r},${g},${b})`;
  } else {
    const s = (t - 0.5) * 2;
    const r = Math.round(217 + s * (36 - 217));
    const g = Math.round(182 + s * (209 - 182));
    const b = Math.round(91 + s * (111 - 91));
    return `rgb(${r},${g},${b})`;
  }
}

export function heatmapColor(intensity: number): string {
  const colors = [
    "#18233D", "#1a3a5c", "#1d4f7a", "#2065a0",
    "#2882c8", "#38a4f0", "#55c9a0", "#7ed950",
    "#b3e530", "#f0df20", "#f0a020", "#e85020",
    "#d01830"
  ];
  const idx = Math.floor(intensity * (colors.length - 1));
  return colors[Math.min(idx, colors.length - 1)];
}
