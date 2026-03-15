"use client";

import React, { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ScatterChart,
  Scatter,
  ZAxis,
  ReferenceLine,
} from "recharts";
import { TrendingUp, TrendingDown, Users, Award } from "lucide-react";
import { TRAINERS, TRACKS } from "@/lib/mockData";
import { KpiCard } from "@/components/ui/KpiCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

// ─── Supplemental per-trainer mock data ──────────────────────────────────────

const RECENT_RESULTS: Record<string, string[]> = {
  t1: ["W", "W", "P", "W", "L", "W", "W", "L", "P", "W", "W", "W", "L", "W"],
  t2: ["W", "L", "W", "W", "P", "W", "L", "W", "W", "L", "W", "P", "W", "W"],
  t3: ["W", "W", "L", "W", "W", "P", "W", "L", "W", "W", "L", "W", "W", "P"],
  t4: ["W", "W", "W", "P", "W", "W", "L", "W", "W", "W", "P", "W", "W", "W"],
  t5: ["W", "L", "W", "P", "W", "W", "L", "W", "P", "W", "L", "W", "W", "L"],
  t6: ["L", "W", "L", "W", "P", "L", "W", "W", "L", "W", "P", "L", "W", "W"],
  t7: ["W", "W", "L", "W", "L", "W", "W", "P", "L", "W", "W", "L", "W", "P"],
  t8: ["L", "W", "P", "W", "L", "W", "P", "L", "W", "W", "L", "W", "P", "W"],
};

const TRAINER_DETAIL: Record<
  string,
  {
    sr14d: number;
    sr30d: number;
    srSeason: number;
    stableSize: number;
    favConversion: number;
    layoffStats: { period: string; runs: number; wins: number; sr: number; roi: number }[];
    jockeyPairings: { jockey: string; runs: number; wins: number; sr: number; roi: number }[];
    trackScatter: { track: string; runs: number; roi: number; sr: number }[];
  }
> = {
  t1: {
    sr14d: 30.2,
    sr30d: 29.4,
    srSeason: 28.4,
    stableSize: 214,
    favConversion: 52.8,
    layoffStats: [
      { period: "0–14 days", runs: 312, wins: 98, sr: 31.4, roi: 22.4 },
      { period: "15–30 days", runs: 188, wins: 52, sr: 27.7, roi: 16.8 },
      { period: "31–60 days", runs: 224, wins: 58, sr: 25.9, roi: 14.2 },
      { period: "60+ days", runs: 142, wins: 30, sr: 21.1, roi: 8.6 },
    ],
    jockeyPairings: [
      { jockey: "R. Moore", runs: 512, wins: 124, sr: 24.2, roi: 19.8 },
      { jockey: "F. Dettori", runs: 224, wins: 52, sr: 23.2, roi: 18.2 },
      { jockey: "C. Soumillon", runs: 112, wins: 26, sr: 23.2, roi: 16.4 },
      { jockey: "D. Tudhope", runs: 88, wins: 20, sr: 22.7, roi: 14.8 },
      { jockey: "S. Heffernan", runs: 312, wins: 68, sr: 21.8, roi: 13.6 },
    ],
    trackScatter: [
      { track: "Ascot", runs: 156, roi: 20.8, sr: 26.3 },
      { track: "Newmarket", runs: 188, roi: 24.4, sr: 28.7 },
      { track: "Cheltenham", runs: 72, roi: 16.2, sr: 22.2 },
      { track: "Goodwood", runs: 124, roi: 18.6, sr: 25.0 },
      { track: "Kempton", runs: 88, roi: 12.4, sr: 20.5 },
      { track: "York", runs: 112, roi: 22.8, sr: 27.7 },
    ],
  },
  t2: {
    sr14d: 26.8,
    sr30d: 25.4,
    srSeason: 24.7,
    stableSize: 168,
    favConversion: 48.4,
    layoffStats: [
      { period: "0–14 days", runs: 268, wins: 74, sr: 27.6, roi: 18.4 },
      { period: "15–30 days", runs: 164, wins: 42, sr: 25.6, roi: 14.2 },
      { period: "31–60 days", runs: 196, wins: 46, sr: 23.5, roi: 10.8 },
      { period: "60+ days", runs: 128, wins: 24, sr: 18.8, roi: 5.6 },
    ],
    jockeyPairings: [
      { jockey: "F. Dettori", runs: 312, wins: 72, sr: 23.1, roi: 16.4 },
      { jockey: "R. Moore", runs: 188, wins: 44, sr: 23.4, roi: 16.2 },
      { jockey: "J. Doyle", runs: 188, wins: 32, sr: 17.0, roi: 8.2 },
      { jockey: "H. Bentley", runs: 112, wins: 24, sr: 21.4, roi: 12.8 },
      { jockey: "D. Egan", runs: 88, wins: 18, sr: 20.5, roi: 11.4 },
    ],
    trackScatter: [
      { track: "Ascot", runs: 124, roi: 16.4, sr: 22.6 },
      { track: "Newmarket", runs: 168, roi: 18.8, sr: 24.4 },
      { track: "Cheltenham", runs: 48, roi: 10.4, sr: 18.8 },
      { track: "Goodwood", runs: 96, roi: 14.2, sr: 21.9 },
      { track: "Kempton", runs: 72, roi: 10.8, sr: 19.4 },
      { track: "York", runs: 88, roi: 16.8, sr: 23.9 },
    ],
  },
  t3: {
    sr14d: 28.4,
    sr30d: 27.2,
    srSeason: 26.1,
    stableSize: 148,
    favConversion: 50.2,
    layoffStats: [
      { period: "0–14 days", runs: 284, wins: 82, sr: 28.9, roi: 20.2 },
      { period: "15–30 days", runs: 172, wins: 46, sr: 26.7, roi: 16.4 },
      { period: "31–60 days", runs: 204, wins: 50, sr: 24.5, roi: 12.6 },
      { period: "60+ days", runs: 112, wins: 22, sr: 19.6, roi: 6.8 },
    ],
    jockeyPairings: [
      { jockey: "W. Buick", runs: 444, wins: 96, sr: 21.6, roi: 14.8 },
      { jockey: "J. Doyle", runs: 288, wins: 54, sr: 18.8, roi: 10.4 },
      { jockey: "O. Murphy", runs: 124, wins: 24, sr: 19.4, roi: 11.2 },
      { jockey: "R. Moore", runs: 112, wins: 24, sr: 21.4, roi: 14.6 },
      { jockey: "A. Atzeni", runs: 88, wins: 16, sr: 18.2, roi: 9.4 },
    ],
    trackScatter: [
      { track: "Ascot", runs: 112, roi: 18.4, sr: 24.1 },
      { track: "Newmarket", runs: 144, roi: 22.6, sr: 27.8 },
      { track: "Cheltenham", runs: 36, roi: 8.4, sr: 16.7 },
      { track: "Goodwood", runs: 88, roi: 16.2, sr: 23.9 },
      { track: "Kempton", runs: 108, roi: 20.4, sr: 26.9 },
      { track: "York", runs: 76, roi: 14.8, sr: 21.1 },
    ],
  },
  t4: {
    sr14d: 34.6,
    sr30d: 33.2,
    srSeason: 32.1,
    stableSize: 248,
    favConversion: 58.4,
    layoffStats: [
      { period: "0–14 days", runs: 412, wins: 148, sr: 35.9, roi: 28.4 },
      { period: "15–30 days", runs: 248, wins: 82, sr: 33.1, roi: 24.6 },
      { period: "31–60 days", runs: 212, wins: 62, sr: 29.2, roi: 18.4 },
      { period: "60+ days", runs: 148, wins: 38, sr: 25.7, roi: 12.8 },
    ],
    jockeyPairings: [
      { jockey: "P. Townend", runs: 424, wins: 118, sr: 27.8, roi: 25.6 },
      { jockey: "D. Mullins", runs: 212, wins: 62, sr: 29.2, roi: 22.4 },
      { jockey: "M. Walsh", runs: 148, wins: 42, sr: 28.4, roi: 21.8 },
      { jockey: "H. Cobden", runs: 96, wins: 28, sr: 29.2, roi: 26.4 },
      { jockey: "R. Blackmore", runs: 84, wins: 24, sr: 28.6, roi: 24.2 },
    ],
    trackScatter: [
      { track: "Cheltenham", runs: 188, roi: 28.4, sr: 34.0 },
      { track: "Ascot", runs: 96, roi: 22.8, sr: 28.1 },
      { track: "Newmarket", runs: 72, roi: 18.4, sr: 24.0 },
      { track: "Goodwood", runs: 112, roi: 24.2, sr: 30.4 },
      { track: "Haydock", runs: 124, roi: 26.8, sr: 32.3 },
      { track: "York", runs: 88, roi: 20.4, sr: 27.3 },
    ],
  },
  t5: {
    sr14d: 26.4,
    sr30d: 25.2,
    srSeason: 24.3,
    stableSize: 136,
    favConversion: 46.8,
    layoffStats: [
      { period: "0–14 days", runs: 248, wins: 66, sr: 26.6, roi: 18.2 },
      { period: "15–30 days", runs: 148, wins: 36, sr: 24.3, roi: 13.8 },
      { period: "31–60 days", runs: 188, wins: 44, sr: 23.4, roi: 11.4 },
      { period: "60+ days", runs: 124, wins: 24, sr: 19.4, roi: 7.2 },
    ],
    jockeyPairings: [
      { jockey: "H. Cobden", runs: 268, wins: 68, sr: 25.4, roi: 20.2 },
      { jockey: "N. de Boinville", runs: 188, wins: 48, sr: 25.5, roi: 18.8 },
      { jockey: "B. Geraghty", runs: 112, wins: 28, sr: 25.0, roi: 17.4 },
      { jockey: "J. Burke", runs: 88, wins: 20, sr: 22.7, roi: 14.2 },
      { jockey: "A. Coleman", runs: 68, wins: 14, sr: 20.6, roi: 11.8 },
    ],
    trackScatter: [
      { track: "Cheltenham", runs: 144, roi: 22.4, sr: 27.8 },
      { track: "Ascot", runs: 88, roi: 16.8, sr: 22.7 },
      { track: "Newmarket", runs: 56, roi: 12.4, sr: 19.6 },
      { track: "Goodwood", runs: 72, roi: 14.6, sr: 21.1 },
      { track: "Haydock", runs: 96, roi: 18.8, sr: 25.0 },
      { track: "York", runs: 68, roi: 13.2, sr: 20.6 },
    ],
  },
  t6: {
    sr14d: 21.2,
    sr30d: 20.4,
    srSeason: 19.8,
    stableSize: 312,
    favConversion: 39.4,
    layoffStats: [
      { period: "0–14 days", runs: 512, wins: 112, sr: 21.9, roi: 11.4 },
      { period: "15–30 days", runs: 312, wins: 62, sr: 19.9, roi: 7.8 },
      { period: "31–60 days", runs: 288, wins: 52, sr: 18.1, roi: 5.2 },
      { period: "60+ days", runs: 188, wins: 28, sr: 14.9, roi: 1.8 },
    ],
    jockeyPairings: [
      { jockey: "F. Dettori", runs: 224, wins: 34, sr: 15.2, roi: 6.4 },
      { jockey: "J. Fanning", runs: 312, wins: 58, sr: 18.6, roi: 8.4 },
      { jockey: "P. Hanagan", runs: 248, wins: 48, sr: 19.4, roi: 9.2 },
      { jockey: "J. Quinn", runs: 188, wins: 34, sr: 18.1, roi: 7.6 },
      { jockey: "T. Marquand", runs: 148, wins: 26, sr: 17.6, roi: 6.8 },
    ],
    trackScatter: [
      { track: "Ascot", runs: 124, roi: 10.4, sr: 18.5 },
      { track: "Newmarket", runs: 188, roi: 12.8, sr: 20.2 },
      { track: "Cheltenham", runs: 48, roi: 4.2, sr: 14.6 },
      { track: "Goodwood", runs: 96, roi: 8.4, sr: 17.7 },
      { track: "Kempton", runs: 112, roi: 9.6, sr: 18.8 },
      { track: "York", runs: 144, roi: 11.2, sr: 19.4 },
    ],
  },
  t7: {
    sr14d: 23.4,
    sr30d: 22.2,
    srSeason: 21.2,
    stableSize: 108,
    favConversion: 42.6,
    layoffStats: [
      { period: "0–14 days", runs: 224, wins: 52, sr: 23.2, roi: 14.8 },
      { period: "15–30 days", runs: 136, wins: 30, sr: 22.1, roi: 12.4 },
      { period: "31–60 days", runs: 164, wins: 34, sr: 20.7, roi: 9.8 },
      { period: "60+ days", runs: 108, wins: 18, sr: 16.7, roi: 4.8 },
    ],
    jockeyPairings: [
      { jockey: "A. Atzeni", runs: 288, wins: 62, sr: 21.5, roi: 13.8 },
      { jockey: "J. Doyle", runs: 168, wins: 36, sr: 21.4, roi: 12.6 },
      { jockey: "O. Murphy", runs: 112, wins: 24, sr: 21.4, roi: 11.8 },
      { jockey: "T. Marquand", runs: 88, wins: 18, sr: 20.5, roi: 10.4 },
      { jockey: "D. Egan", runs: 72, wins: 14, sr: 19.4, roi: 8.8 },
    ],
    trackScatter: [
      { track: "Ascot", runs: 88, roi: 13.8, sr: 21.6 },
      { track: "Newmarket", runs: 112, roi: 16.4, sr: 23.2 },
      { track: "Cheltenham", runs: 32, roi: 7.8, sr: 15.6 },
      { track: "Goodwood", runs: 72, roi: 12.4, sr: 20.8 },
      { track: "Kempton", runs: 64, roi: 10.8, sr: 18.8 },
      { track: "York", runs: 80, roi: 14.2, sr: 22.5 },
    ],
  },
  t8: {
    sr14d: 20.4,
    sr30d: 19.6,
    srSeason: 18.6,
    stableSize: 96,
    favConversion: 40.2,
    layoffStats: [
      { period: "0–14 days", runs: 212, wins: 44, sr: 20.8, roi: 12.4 },
      { period: "15–30 days", runs: 128, wins: 26, sr: 20.3, roi: 10.8 },
      { period: "31–60 days", runs: 152, wins: 28, sr: 18.4, roi: 7.6 },
      { period: "60+ days", runs: 96, wins: 14, sr: 14.6, roi: 2.4 },
    ],
    jockeyPairings: [
      { jockey: "O. Murphy", runs: 224, wins: 44, sr: 19.6, roi: 11.4 },
      { jockey: "F. Dettori", runs: 148, wins: 28, sr: 18.9, roi: 10.2 },
      { jockey: "T. Marquand", runs: 112, wins: 20, sr: 17.9, roi: 8.8 },
      { jockey: "J. Doyle", runs: 88, wins: 16, sr: 18.2, roi: 9.4 },
      { jockey: "H. Bentley", runs: 72, wins: 12, sr: 16.7, roi: 6.8 },
    ],
    trackScatter: [
      { track: "Ascot", runs: 76, roi: 11.4, sr: 19.7 },
      { track: "Newmarket", runs: 96, roi: 13.2, sr: 21.9 },
      { track: "Cheltenham", runs: 28, roi: 5.4, sr: 14.3 },
      { track: "Goodwood", runs: 64, roi: 10.6, sr: 18.8 },
      { track: "Kempton", runs: 56, roi: 9.2, sr: 17.9 },
      { track: "York", runs: 68, roi: 11.8, sr: 20.6 },
    ],
  },
};

const RESULT_CONFIG: Record<string, { bg: string; text: string; label: string }> = {
  W: { bg: "bg-positive/20", text: "text-positive", label: "W" },
  P: { bg: "bg-warning/20", text: "text-warning", label: "P" },
  L: { bg: "bg-negative/20", text: "text-negative", label: "L" },
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-elevated border border-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-text-muted mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color || "#A9B4CC" }} className="font-mono">
          {p.name}: {p.value}{p.dataKey === "sr" ? "%" : p.dataKey === "roi" ? "%" : ""}
        </p>
      ))}
    </div>
  );
};

const ScatterTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div className="bg-surface-elevated border border-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold text-text-primary mb-1">{d.track}</p>
      <p className="font-mono text-text-secondary">Runs: {d.runs}</p>
      <p className="font-mono text-positive">ROI: +{d.roi}%</p>
      <p className="font-mono text-info">SR: {d.sr}%</p>
    </div>
  );
};

export default function TrainersPage() {
  const [selectedId, setSelectedId] = useState("t1");

  const trainer = TRAINERS.find((t) => t.id === selectedId)!;
  const detail = TRAINER_DETAIL[selectedId];
  const results = RECENT_RESULTS[selectedId] ?? [];

  const topTrackData = useMemo(() => {
    return detail.trackScatter
      .slice()
      .sort((a, b) => b.sr - a.sr)
      .slice(0, 6)
      .map((t) => ({ name: t.track, sr: t.sr, roi: t.roi }));
  }, [selectedId]);

  const scatterData = useMemo(() => {
    return detail.trackScatter.map((t) => ({
      ...t,
      z: t.sr,
    }));
  }, [selectedId]);

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      {/* Page header */}
      <div className="border-b border-border bg-bg-secondary px-6 py-4">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-text-primary tracking-tight">Trainer Analytics</h1>
            <p className="text-xs text-text-muted mt-0.5">Stable intelligence, track profiles & partnership data</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-positive animate-pulse" />
            <span className="text-xs text-text-muted">Live Season 2024</span>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto flex gap-0 h-[calc(100vh-73px)]">
        {/* ── Left: Trainer list ────────────────────────────────────────────── */}
        <aside className="w-64 shrink-0 border-r border-border bg-bg-secondary overflow-y-auto">
          <div className="p-3 border-b border-border">
            <p className="text-[10px] font-semibold text-text-muted uppercase tracking-widest">
              {TRAINERS.length} Trainers
            </p>
          </div>
          <div className="p-2 space-y-1">
            {TRAINERS.map((t) => {
              const isActive = t.id === selectedId;
              const recentWins = (RECENT_RESULTS[t.id] ?? []).filter((r) => r === "W").length;
              return (
                <button
                  key={t.id}
                  onClick={() => setSelectedId(t.id)}
                  className={cn(
                    "w-full text-left p-3 rounded-lg transition-all",
                    isActive
                      ? "bg-info/10 border border-info/30"
                      : "hover:bg-surface-elevated border border-transparent"
                  )}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={cn("text-sm font-semibold", isActive ? "text-info" : "text-text-primary")}>
                      {t.name}
                    </span>
                    <span className="text-[10px] text-gold font-mono">{recentWins}W/14D</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-text-muted">SR</span>
                    <span className="text-[11px] font-mono text-positive">{t.strikeRate}%</span>
                    <span className="text-[10px] text-text-muted">ROI</span>
                    <span className={cn(
                      "text-[11px] font-mono",
                      t.roi >= 0 ? "text-positive" : "text-negative"
                    )}>
                      +{t.roi}%
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1">
                    <span className="text-[10px] text-text-muted">{t.wins}W / {t.runs}R</span>
                    <span className="ml-auto text-[10px] text-gold">{t.champions}x Champ</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* ── Right: Detail panel ──────────────────────────────────────────── */}
        <main className="flex-1 overflow-y-auto bg-bg-primary">
          <div className="p-5 space-y-5">
            {/* Trainer header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-purple/15 border border-purple/30 flex items-center justify-center">
                  <Award className="w-5 h-5 text-purple" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-text-primary">{trainer.name}</h2>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="purple" size="sm">Stable: {detail.stableSize} horses</Badge>
                    <Badge variant="gold" size="sm">{trainer.champions}x Champion</Badge>
                    <Badge variant="muted" size="sm">{trainer.runs} Season Runs</Badge>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold font-mono text-gold">{trainer.wins}</p>
                <p className="text-xs text-text-muted">Season Wins</p>
              </div>
            </div>

            {/* KPI Row */}
            <div className="grid grid-cols-5 gap-3">
              <KpiCard
                title="SR (14D)"
                value={`${detail.sr14d}%`}
                delta={detail.sr14d - detail.srSeason}
                deltaLabel="vs season"
                accent="positive"
              />
              <KpiCard
                title="SR (30D)"
                value={`${detail.sr30d}%`}
                accent="info"
              />
              <KpiCard
                title="SR (Season)"
                value={`${detail.srSeason}%`}
                accent="purple"
              />
              <KpiCard
                title="ROI"
                value={`+${trainer.roi}%`}
                accent="gold"
              />
              <KpiCard
                title="Fav Conversion"
                value={`${detail.favConversion}%`}
                accent="warning"
                tooltip="Win rate as market favourite"
              />
            </div>

            {/* Stable form ticker */}
            <div className="bg-surface-card border border-border/60 rounded-xl p-4">
              <SectionHeader
                title="Stable Form"
                subtitle="Last 14 results (most recent right)"
                accent
                className="mb-3"
              />
              <div className="flex items-center gap-1.5 flex-wrap">
                {results.map((r, i) => {
                  const cfg = RESULT_CONFIG[r];
                  return (
                    <div
                      key={i}
                      className={cn(
                        "w-8 h-8 rounded-md flex items-center justify-center text-[11px] font-bold border",
                        cfg.bg,
                        cfg.text,
                        r === "W" ? "border-positive/30" : r === "P" ? "border-warning/30" : "border-negative/30"
                      )}
                    >
                      {cfg.label}
                    </div>
                  );
                })}
                <div className="ml-auto flex items-center gap-4 text-xs text-text-muted">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-positive/20 inline-block" />W = Win
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-warning/20 inline-block" />P = Place
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-negative/20 inline-block" />L = Loss
                  </span>
                </div>
              </div>
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-2 gap-4">
              {/* Top tracks bar chart */}
              <div className="bg-surface-card border border-border/60 rounded-xl p-4">
                <SectionHeader
                  title="Top Tracks Performance"
                  subtitle="Strike rate & ROI by venue"
                  accent
                  className="mb-4"
                />
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={topTrackData} margin={{ top: 0, right: 4, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E40" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#73819E", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="left"
                      tick={{ fill: "#73819E", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      tick={{ fill: "#73819E", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar yAxisId="left" dataKey="sr" name="SR%" radius={[4, 4, 0, 0]} maxBarSize={28}>
                      {topTrackData.map((entry, idx) => (
                        <Cell
                          key={idx}
                          fill={entry.sr >= 28 ? "#24D16F" : entry.sr >= 22 ? "#4DA3FF" : "#8B7CFF"}
                        />
                      ))}
                    </Bar>
                    <Bar yAxisId="right" dataKey="roi" name="ROI%" fill="#D9B65B60" radius={[4, 4, 0, 0]} maxBarSize={16} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Scatter: Opportunity vs Overbet Risk */}
              <div className="bg-surface-card border border-border/60 rounded-xl p-4">
                <SectionHeader
                  title="Opportunity vs Overbet Risk"
                  subtitle="Bubble size = strike rate · x-axis = runs · y-axis = ROI%"
                  accent
                  className="mb-4"
                />
                <ResponsiveContainer width="100%" height={220}>
                  <ScatterChart margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E40" />
                    <XAxis
                      dataKey="runs"
                      name="Runs"
                      type="number"
                      tick={{ fill: "#73819E", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      label={{ value: "Runs", position: "insideBottom", offset: -2, fill: "#73819E", fontSize: 10 }}
                    />
                    <YAxis
                      dataKey="roi"
                      name="ROI"
                      type="number"
                      tick={{ fill: "#73819E", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <ZAxis dataKey="z" range={[200, 1200]} />
                    <ReferenceLine y={0} stroke="#2B3B5E" strokeDasharray="4 2" />
                    <Tooltip content={<ScatterTooltip />} />
                    <Scatter
                      data={scatterData}
                      fill="#4DA3FF"
                      fillOpacity={0.7}
                      stroke="#4DA3FF"
                      strokeWidth={1}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Tables row */}
            <div className="grid grid-cols-2 gap-4">
              {/* Layoff stats */}
              <div className="bg-surface-card border border-border/60 rounded-xl p-4">
                <SectionHeader
                  title="Layoff Return Stats"
                  subtitle="Performance by days since last run"
                  accent
                  className="mb-3"
                />
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border/60">
                        <th className="text-left pb-2 text-text-muted font-medium">Period</th>
                        <th className="text-right pb-2 text-text-muted font-medium">Runs</th>
                        <th className="text-right pb-2 text-text-muted font-medium">Wins</th>
                        <th className="text-right pb-2 text-text-muted font-medium">SR%</th>
                        <th className="text-right pb-2 text-text-muted font-medium">ROI%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.layoffStats.map((row, i) => (
                        <tr
                          key={i}
                          className="border-b border-border/30 hover:bg-surface-elevated/50 transition-colors"
                        >
                          <td className="py-2 font-medium text-text-primary">{row.period}</td>
                          <td className="py-2 text-right font-mono text-text-secondary">{row.runs}</td>
                          <td className="py-2 text-right font-mono text-text-secondary">{row.wins}</td>
                          <td className="py-2 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <div className="w-14 h-1.5 bg-surface-elevated rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-info"
                                  style={{ width: `${Math.min(100, (row.sr / 40) * 100)}%` }}
                                />
                              </div>
                              <span className="font-mono text-text-primary w-10 text-right">{row.sr}%</span>
                            </div>
                          </td>
                          <td className="py-2 text-right">
                            <span className={cn(
                              "font-mono font-semibold",
                              row.roi >= 15 ? "text-positive" : row.roi >= 0 ? "text-text-secondary" : "text-negative"
                            )}>
                              {row.roi >= 0 ? "+" : ""}{row.roi}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Jockey partnerships */}
              <div className="bg-surface-card border border-border/60 rounded-xl p-4">
                <SectionHeader
                  title="Jockey Partnerships"
                  subtitle="Top 5 jockey combinations by volume"
                  accent
                  className="mb-3"
                />
                <div className="space-y-2">
                  {detail.jockeyPairings.map((row, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-2.5 rounded-lg bg-surface-elevated/60 hover:bg-surface-elevated transition-colors"
                    >
                      <span className={cn(
                        "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0",
                        i === 0 ? "bg-gold/20 text-gold" :
                        i === 1 ? "bg-text-secondary/20 text-text-secondary" :
                        i === 2 ? "bg-warning/20 text-warning" :
                        "bg-border/40 text-text-muted"
                      )}>
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-text-primary truncate">{row.jockey}</p>
                        <p className="text-[10px] text-text-muted">{row.runs} runs · {row.wins} wins</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-mono font-semibold text-positive">{row.sr}%</p>
                        <p className="text-[10px] font-mono text-text-muted">SR</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={cn(
                          "text-xs font-mono font-semibold",
                          row.roi >= 15 ? "text-positive" : "text-info"
                        )}>
                          +{row.roi}%
                        </p>
                        <p className="text-[10px] font-mono text-text-muted">ROI</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
