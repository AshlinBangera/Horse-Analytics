"use client";

import React, { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";
import { TrendingUp, TrendingDown, Trophy, Star } from "lucide-react";
import { JOCKEYS, JOCKEY_TRACK_STATS, TRACKS } from "@/lib/mockData";
import { KpiCard } from "@/components/ui/KpiCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

// ─── Supplemental per-jockey mock data ───────────────────────────────────────

const JOCKEY_DETAIL: Record<
  string,
  {
    wins14d: number;
    winsSeason: number;
    favConversion: number;
    monthlyRoi: { month: string; roi: number }[];
    goingStats: { going: string; runs: number; wins: number; sr: number; roi: number }[];
    trainerPairings: { trainer: string; runs: number; wins: number; sr: number; roi: number }[];
  }
> = {
  j1: {
    wins14d: 8,
    winsSeason: 84,
    favConversion: 42.1,
    monthlyRoi: [
      { month: "Oct", roi: 8.2 },
      { month: "Nov", roi: -2.4 },
      { month: "Dec", roi: 14.6 },
      { month: "Jan", roi: 10.1 },
      { month: "Feb", roi: -1.8 },
      { month: "Mar", roi: 12.3 },
    ],
    goingStats: [
      { going: "Firm", runs: 48, wins: 10, sr: 20.8, roi: 14.2 },
      { going: "Good/Firm", runs: 182, wins: 36, sr: 19.8, roi: 12.8 },
      { going: "Good", runs: 310, wins: 58, sr: 18.7, roi: 11.4 },
      { going: "Good/Soft", runs: 120, wins: 22, sr: 18.3, roi: 9.6 },
      { going: "Soft", runs: 88, wins: 14, sr: 15.9, roi: 7.1 },
      { going: "AW", runs: 64, wins: 10, sr: 15.6, roi: 5.8 },
    ],
    trainerPairings: [
      { trainer: "J. Gosden", runs: 312, wins: 72, sr: 23.1, roi: 16.4 },
      { trainer: "A. O'Brien", runs: 224, wins: 52, sr: 23.2, roi: 18.2 },
      { trainer: "C. Appleby", runs: 98, wins: 18, sr: 18.4, roi: 10.1 },
      { trainer: "R. Varian", runs: 76, wins: 14, sr: 18.4, roi: 9.2 },
      { trainer: "M. Johnston", runs: 54, wins: 8, sr: 14.8, roi: 4.8 },
    ],
  },
  j2: {
    wins14d: 11,
    winsSeason: 98,
    favConversion: 51.3,
    monthlyRoi: [
      { month: "Oct", roi: 10.4 },
      { month: "Nov", roi: 3.6 },
      { month: "Dec", roi: 18.2 },
      { month: "Jan", roi: 14.8 },
      { month: "Feb", roi: 2.4 },
      { month: "Mar", roi: 15.8 },
    ],
    goingStats: [
      { going: "Firm", runs: 56, wins: 14, sr: 25.0, roi: 19.4 },
      { going: "Good/Firm", runs: 224, wins: 52, sr: 23.2, roi: 17.6 },
      { going: "Good", runs: 384, wins: 88, sr: 22.9, roi: 15.8 },
      { going: "Good/Soft", runs: 148, wins: 30, sr: 20.3, roi: 12.4 },
      { going: "Soft", runs: 98, wins: 18, sr: 18.4, roi: 9.2 },
      { going: "AW", runs: 72, wins: 12, sr: 16.7, roi: 6.8 },
    ],
    trainerPairings: [
      { trainer: "A. O'Brien", runs: 512, wins: 124, sr: 24.2, roi: 19.8 },
      { trainer: "J. Gosden", runs: 188, wins: 44, sr: 23.4, roi: 16.2 },
      { trainer: "C. Appleby", runs: 112, wins: 24, sr: 21.4, roi: 14.6 },
      { trainer: "N. Henderson", runs: 88, wins: 22, sr: 25.0, roi: 18.4 },
      { trainer: "R. Varian", runs: 64, wins: 12, sr: 18.8, roi: 10.4 },
    ],
  },
  j3: {
    wins14d: 9,
    winsSeason: 72,
    favConversion: 46.8,
    monthlyRoi: [
      { month: "Oct", roi: 6.8 },
      { month: "Nov", roi: 1.4 },
      { month: "Dec", roi: 12.4 },
      { month: "Jan", roi: 9.2 },
      { month: "Feb", roi: -0.6 },
      { month: "Mar", roi: 11.2 },
    ],
    goingStats: [
      { going: "Firm", runs: 42, wins: 9, sr: 21.4, roi: 14.8 },
      { going: "Good/Firm", runs: 196, wins: 42, sr: 21.4, roi: 13.6 },
      { going: "Good", runs: 352, wins: 72, sr: 20.5, roi: 11.2 },
      { going: "Good/Soft", runs: 132, wins: 26, sr: 19.7, roi: 9.4 },
      { going: "Soft", runs: 82, wins: 14, sr: 17.1, roi: 6.8 },
      { going: "AW", runs: 52, wins: 8, sr: 15.4, roi: 4.2 },
    ],
    trainerPairings: [
      { trainer: "C. Appleby", runs: 444, wins: 96, sr: 21.6, roi: 14.8 },
      { trainer: "J. Gosden", runs: 168, wins: 34, sr: 20.2, roi: 12.2 },
      { trainer: "A. O'Brien", runs: 88, wins: 18, sr: 20.5, roi: 13.4 },
      { trainer: "R. Varian", runs: 72, wins: 14, sr: 19.4, roi: 10.8 },
      { trainer: "M. Johnston", runs: 48, wins: 8, sr: 16.7, roi: 5.6 },
    ],
  },
  j4: {
    wins14d: 6,
    winsSeason: 56,
    favConversion: 38.4,
    monthlyRoi: [
      { month: "Oct", roi: 4.2 },
      { month: "Nov", roi: -3.8 },
      { month: "Dec", roi: 8.6 },
      { month: "Jan", roi: 6.4 },
      { month: "Feb", roi: -2.2 },
      { month: "Mar", roi: 8.4 },
    ],
    goingStats: [
      { going: "Firm", runs: 36, wins: 7, sr: 19.4, roi: 11.2 },
      { going: "Good/Firm", runs: 168, wins: 30, sr: 17.9, roi: 9.8 },
      { going: "Good", runs: 312, wins: 56, sr: 17.9, roi: 8.4 },
      { going: "Good/Soft", runs: 118, wins: 20, sr: 16.9, roi: 6.2 },
      { going: "Soft", runs: 76, wins: 12, sr: 15.8, roi: 4.8 },
      { going: "AW", runs: 48, wins: 8, sr: 16.7, roi: 5.4 },
    ],
    trainerPairings: [
      { trainer: "C. Appleby", runs: 288, wins: 54, sr: 18.8, roi: 10.4 },
      { trainer: "J. Gosden", runs: 188, wins: 32, sr: 17.0, roi: 8.2 },
      { trainer: "R. Varian", runs: 112, wins: 18, sr: 16.1, roi: 7.4 },
      { trainer: "A. O'Brien", runs: 72, wins: 12, sr: 16.7, roi: 6.8 },
      { trainer: "M. Johnston", runs: 56, wins: 8, sr: 14.3, roi: 3.6 },
    ],
  },
  j5: {
    wins14d: 8,
    winsSeason: 78,
    favConversion: 44.2,
    monthlyRoi: [
      { month: "Oct", roi: 5.4 },
      { month: "Nov", roi: -1.2 },
      { month: "Dec", roi: 10.8 },
      { month: "Jan", roi: 8.6 },
      { month: "Feb", roi: 0.4 },
      { month: "Mar", roi: 9.7 },
    ],
    goingStats: [
      { going: "Firm", runs: 44, wins: 9, sr: 20.5, roi: 12.4 },
      { going: "Good/Firm", runs: 204, wins: 40, sr: 19.6, roi: 11.2 },
      { going: "Good", runs: 368, wins: 72, sr: 19.6, roi: 9.8 },
      { going: "Good/Soft", runs: 124, wins: 24, sr: 19.4, roi: 8.2 },
      { going: "Soft", runs: 84, wins: 14, sr: 16.7, roi: 5.6 },
      { going: "AW", runs: 56, wins: 8, sr: 14.3, roi: 3.8 },
    ],
    trainerPairings: [
      { trainer: "A. O'Brien", runs: 248, wins: 52, sr: 21.0, roi: 13.4 },
      { trainer: "J. Gosden", runs: 196, wins: 38, sr: 19.4, roi: 10.8 },
      { trainer: "C. Appleby", runs: 124, wins: 24, sr: 19.4, roi: 11.2 },
      { trainer: "R. Varian", runs: 88, wins: 16, sr: 18.2, roi: 8.6 },
      { trainer: "M. Johnston", runs: 64, wins: 10, sr: 15.6, roi: 4.8 },
    ],
  },
  j6: {
    wins14d: 5,
    winsSeason: 52,
    favConversion: 34.6,
    monthlyRoi: [
      { month: "Oct", roi: 2.4 },
      { month: "Nov", roi: -4.6 },
      { month: "Dec", roi: 6.8 },
      { month: "Jan", roi: 4.2 },
      { month: "Feb", roi: -3.4 },
      { month: "Mar", roi: 5.2 },
    ],
    goingStats: [
      { going: "Firm", runs: 30, wins: 5, sr: 16.7, roi: 8.4 },
      { going: "Good/Firm", runs: 148, wins: 22, sr: 14.9, roi: 6.8 },
      { going: "Good", runs: 284, wins: 40, sr: 14.1, roi: 5.2 },
      { going: "Good/Soft", runs: 108, wins: 14, sr: 13.0, roi: 3.4 },
      { going: "Soft", runs: 68, wins: 8, sr: 11.8, roi: 1.6 },
      { going: "AW", runs: 44, wins: 6, sr: 13.6, roi: 2.8 },
    ],
    trainerPairings: [
      { trainer: "J. Gosden", runs: 224, wins: 34, sr: 15.2, roi: 6.4 },
      { trainer: "C. Appleby", runs: 168, wins: 24, sr: 14.3, roi: 5.2 },
      { trainer: "R. Varian", runs: 112, wins: 16, sr: 14.3, roi: 4.8 },
      { trainer: "A. Balding", runs: 88, wins: 12, sr: 13.6, roi: 3.6 },
      { trainer: "M. Johnston", runs: 68, wins: 8, sr: 11.8, roi: 2.2 },
    ],
  },
  j7: {
    wins14d: 9,
    winsSeason: 68,
    favConversion: 54.2,
    monthlyRoi: [
      { month: "Oct", roi: 12.4 },
      { month: "Nov", roi: 4.8 },
      { month: "Dec", roi: 22.6 },
      { month: "Jan", roi: 16.4 },
      { month: "Feb", roi: 6.2 },
      { month: "Mar", roi: 18.6 },
    ],
    goingStats: [
      { going: "Good/Firm", runs: 64, wins: 16, sr: 25.0, roi: 20.4 },
      { going: "Good", runs: 182, wins: 46, sr: 25.3, roi: 19.8 },
      { going: "Good/Soft", runs: 148, wins: 38, sr: 25.7, roi: 21.2 },
      { going: "Soft", runs: 124, wins: 32, sr: 25.8, roi: 22.4 },
      { going: "Heavy", runs: 88, wins: 24, sr: 27.3, roi: 24.8 },
      { going: "AW", runs: 24, wins: 4, sr: 16.7, roi: 6.4 },
    ],
    trainerPairings: [
      { trainer: "N. Henderson", runs: 268, wins: 68, sr: 25.4, roi: 20.2 },
      { trainer: "W. Mullins", runs: 96, wins: 28, sr: 29.2, roi: 26.4 },
      { trainer: "A. O'Brien", runs: 72, wins: 18, sr: 25.0, roi: 18.8 },
      { trainer: "N. Twiston-Davies", runs: 64, wins: 14, sr: 21.9, roi: 14.2 },
      { trainer: "P. Nicholls", runs: 56, wins: 12, sr: 21.4, roi: 13.6 },
    ],
  },
  j8: {
    wins14d: 12,
    winsSeason: 88,
    favConversion: 58.6,
    monthlyRoi: [
      { month: "Oct", roi: 16.4 },
      { month: "Nov", roi: 8.2 },
      { month: "Dec", roi: 26.8 },
      { month: "Jan", roi: 20.4 },
      { month: "Feb", roi: 10.6 },
      { month: "Mar", roi: 22.1 },
    ],
    goingStats: [
      { going: "Good/Firm", runs: 44, wins: 12, sr: 27.3, roi: 24.8 },
      { going: "Good", runs: 164, wins: 46, sr: 28.0, roi: 23.6 },
      { going: "Good/Soft", runs: 168, wins: 48, sr: 28.6, roi: 25.2 },
      { going: "Soft", runs: 148, wins: 42, sr: 28.4, roi: 26.4 },
      { going: "Heavy", runs: 96, wins: 28, sr: 29.2, roi: 28.8 },
      { going: "AW", runs: 18, wins: 4, sr: 22.2, roi: 10.4 },
    ],
    trainerPairings: [
      { trainer: "W. Mullins", runs: 424, wins: 118, sr: 27.8, roi: 25.6 },
      { trainer: "N. Henderson", runs: 112, wins: 28, sr: 25.0, roi: 19.4 },
      { trainer: "H. de Bromhead", runs: 88, wins: 24, sr: 27.3, roi: 22.8 },
      { trainer: "G. Elliott", runs: 76, wins: 18, sr: 23.7, roi: 17.6 },
      { trainer: "N. Twiston-Davies", runs: 48, wins: 12, sr: 25.0, roi: 18.2 },
    ],
  },
};

function buildTrackChartData(jockeyId: string) {
  const jStats = JOCKEY_TRACK_STATS.filter((s) => s.jockeyId === jockeyId);
  // Pad with generated data if few real entries
  const allTracks = TRACKS.slice(0, 6).map((t) => {
    const found = jStats.find((s) => s.trackId === t.id);
    if (found) return { name: t.name, winPct: found.strikeRate, runs: found.runs };
    const jockey = JOCKEYS.find((j) => j.id === jockeyId)!;
    const variance = (Math.random() - 0.5) * 8;
    return {
      name: t.name,
      winPct: Math.max(8, Math.round((jockey.strikeRate + variance) * 10) / 10),
      runs: Math.round(40 + Math.random() * 120),
    };
  });
  return allTracks;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-elevated border border-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-text-muted mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-mono">
          {p.name}: {p.value}{p.dataKey === "winPct" ? "%" : ""}
        </p>
      ))}
    </div>
  );
};

const ROITooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const val = payload[0]?.value ?? 0;
  return (
    <div className="bg-surface-elevated border border-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-text-muted mb-1">{label}</p>
      <p className={cn("font-mono font-semibold", val >= 0 ? "text-positive" : "text-negative")}>
        ROI: {val >= 0 ? "+" : ""}{val}%
      </p>
    </div>
  );
};

export default function JockeysPage() {
  const [selectedId, setSelectedId] = useState("j2");

  const jockey = JOCKEYS.find((j) => j.id === selectedId)!;
  const detail = JOCKEY_DETAIL[selectedId];
  const trackData = useMemo(() => buildTrackChartData(selectedId), [selectedId]);

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      {/* Page header */}
      <div className="border-b border-border bg-bg-secondary px-6 py-4">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-text-primary tracking-tight">Jockey Analytics</h1>
            <p className="text-xs text-text-muted mt-0.5">Season performance, track splits & partnership intelligence</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-positive animate-pulse" />
            <span className="text-xs text-text-muted">Live Season 2024</span>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto flex gap-0 h-[calc(100vh-73px)]">
        {/* ── Left: Jockey list ─────────────────────────────────────────────── */}
        <aside className="w-64 shrink-0 border-r border-border bg-bg-secondary overflow-y-auto">
          <div className="p-3 border-b border-border">
            <p className="text-[10px] font-semibold text-text-muted uppercase tracking-widest">
              {JOCKEYS.length} Jockeys
            </p>
          </div>
          <div className="p-2 space-y-1">
            {JOCKEYS.map((j) => {
              const isActive = j.id === selectedId;
              return (
                <button
                  key={j.id}
                  onClick={() => setSelectedId(j.id)}
                  className={cn(
                    "w-full text-left p-3 rounded-lg transition-all group",
                    isActive
                      ? "bg-info/10 border border-info/30"
                      : "hover:bg-surface-elevated border border-transparent"
                  )}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={cn("text-sm font-semibold", isActive ? "text-info" : "text-text-primary")}>
                      {j.name}
                    </span>
                    {j.champions > 5 && <Star className="w-3 h-3 text-gold" />}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-text-muted">SR</span>
                    <span className="text-[11px] font-mono text-positive">{j.strikeRate}%</span>
                    <span className="text-[10px] text-text-muted">ROI</span>
                    <span className={cn(
                      "text-[11px] font-mono",
                      j.roi >= 0 ? "text-positive" : "text-negative"
                    )}>
                      {j.roi >= 0 ? "+" : ""}{j.roi}%
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1">
                    <span className="text-[10px] text-text-muted">{j.wins}W / {j.runs}R</span>
                    <span className="ml-auto text-[10px] text-gold">{j.champions}x Champ</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* ── Right: Detail panel ──────────────────────────────────────────── */}
        <main className="flex-1 overflow-y-auto bg-bg-primary">
          <div className="p-5 space-y-5">
            {/* Jockey header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-info/15 border border-info/30 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-info" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-text-primary">{jockey.name}</h2>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="info" size="sm">Weight: {jockey.weight}</Badge>
                    <Badge variant="gold" size="sm">{jockey.champions}x Champion</Badge>
                    <Badge variant="muted" size="sm">{jockey.runs} Career Runs</Badge>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold font-mono text-gold">{jockey.wins}</p>
                <p className="text-xs text-text-muted">Season Wins</p>
              </div>
            </div>

            {/* KPI Row */}
            <div className="grid grid-cols-5 gap-3">
              <KpiCard
                title="Strike Rate"
                value={`${jockey.strikeRate}%`}
                delta={1.8}
                deltaLabel="vs last season"
                accent="positive"
                sparklineData={[18, 19.2, 20.1, 19.8, 21.2, 22.1]}
              />
              <KpiCard
                title="ROI"
                value={`${jockey.roi >= 0 ? "+" : ""}${jockey.roi}%`}
                delta={2.4}
                deltaLabel="vs last season"
                accent="info"
                sparklineData={[10.2, 11.8, 12.4, 13.1, 14.8, jockey.roi]}
              />
              <KpiCard
                title="Wins (14D)"
                value={detail.wins14d}
                accent="gold"
              />
              <KpiCard
                title="Wins (Season)"
                value={detail.winsSeason}
                accent="purple"
              />
              <KpiCard
                title="Fav Conversion"
                value={`${detail.favConversion}%`}
                accent="warning"
                tooltip="Win rate when starting as market favourite"
              />
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-2 gap-4">
              {/* Track performance bar chart */}
              <div className="bg-surface-card border border-border/60 rounded-xl p-4">
                <SectionHeader
                  title="Performance by Track"
                  subtitle="Top 6 tracks · Win % and runs"
                  accent
                  className="mb-4"
                />
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={trackData} margin={{ top: 0, right: 4, left: -12, bottom: 0 }}>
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
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar yAxisId="left" dataKey="winPct" name="Win%" radius={[4, 4, 0, 0]} maxBarSize={32}>
                      {trackData.map((entry, idx) => (
                        <Cell
                          key={idx}
                          fill={entry.winPct >= 25 ? "#24D16F" : entry.winPct >= 20 ? "#4DA3FF" : "#8B7CFF"}
                        />
                      ))}
                    </Bar>
                    <Bar yAxisId="right" dataKey="runs" name="Runs" fill="#2B3B5E" radius={[4, 4, 0, 0]} maxBarSize={16} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Monthly ROI line chart */}
              <div className="bg-surface-card border border-border/60 rounded-xl p-4">
                <SectionHeader
                  title="Monthly ROI Trend"
                  subtitle="6-month rolling performance"
                  accent
                  className="mb-4"
                />
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={detail.monthlyRoi} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E40" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: "#73819E", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#73819E", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v > 0 ? "+" : ""}${v}%`}
                    />
                    <Tooltip content={<ROITooltip />} />
                    <ReferenceLine y={0} stroke="#2B3B5E" strokeDasharray="4 2" />
                    <Line
                      type="monotone"
                      dataKey="roi"
                      stroke="#4DA3FF"
                      strokeWidth={2.5}
                      dot={(props: any) => {
                        const { cx, cy, payload } = props;
                        return (
                          <circle
                            key={`dot-${payload.month}`}
                            cx={cx}
                            cy={cy}
                            r={4}
                            fill={payload.roi >= 0 ? "#24D16F" : "#FF5C7A"}
                            stroke="#0B1020"
                            strokeWidth={2}
                          />
                        );
                      }}
                      activeDot={{ r: 6, fill: "#4DA3FF" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bottom tables row */}
            <div className="grid grid-cols-2 gap-4">
              {/* Going Stats */}
              <div className="bg-surface-card border border-border/60 rounded-xl p-4">
                <SectionHeader
                  title="Performance by Going"
                  subtitle="Strike rate & ROI per ground condition"
                  accent
                  className="mb-3"
                />
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border/60">
                        <th className="text-left pb-2 text-text-muted font-medium">Going</th>
                        <th className="text-right pb-2 text-text-muted font-medium">Runs</th>
                        <th className="text-right pb-2 text-text-muted font-medium">Wins</th>
                        <th className="text-right pb-2 text-text-muted font-medium">SR%</th>
                        <th className="text-right pb-2 text-text-muted font-medium">ROI%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.goingStats.map((row, i) => (
                        <tr
                          key={i}
                          className="border-b border-border/30 hover:bg-surface-elevated/50 transition-colors"
                        >
                          <td className="py-2 font-medium text-text-primary">{row.going}</td>
                          <td className="py-2 text-right font-mono text-text-secondary">{row.runs}</td>
                          <td className="py-2 text-right font-mono text-text-secondary">{row.wins}</td>
                          <td className="py-2 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <div className="w-16 h-1.5 bg-surface-elevated rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-info"
                                  style={{ width: `${Math.min(100, (row.sr / 35) * 100)}%` }}
                                />
                              </div>
                              <span className="font-mono text-text-primary w-10 text-right">{row.sr}%</span>
                            </div>
                          </td>
                          <td className="py-2 text-right">
                            <span className={cn(
                              "font-mono font-semibold",
                              row.roi >= 10 ? "text-positive" : row.roi >= 0 ? "text-text-secondary" : "text-negative"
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

              {/* Trainer partnerships */}
              <div className="bg-surface-card border border-border/60 rounded-xl p-4">
                <SectionHeader
                  title="Trainer Partnerships"
                  subtitle="Top 5 training combinations by volume"
                  accent
                  className="mb-3"
                />
                <div className="space-y-2">
                  {detail.trainerPairings.map((row, i) => (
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
                        <p className="text-xs font-semibold text-text-primary truncate">{row.trainer}</p>
                        <p className="text-[10px] text-text-muted">{row.runs} runs · {row.wins} wins</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-mono font-semibold text-positive">{row.sr}%</p>
                        <p className="text-[10px] font-mono text-text-muted">SR</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={cn(
                          "text-xs font-mono font-semibold",
                          row.roi >= 10 ? "text-positive" : "text-info"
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
