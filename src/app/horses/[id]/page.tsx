"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { ArrowLeft, User, Trophy, TrendingUp, Zap, MapPin } from "lucide-react";
import { HORSES } from "@/lib/mockData";
import { KpiCard } from "@/components/ui/KpiCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Badge } from "@/components/ui/Badge";
import { TabSwitcher } from "@/components/ui/TabSwitcher";
import { cn, getPositionColor } from "@/lib/utils";

// ─── Helpers ─────────────────────────────────────────────────────────────────

type Horse = (typeof HORSES)[number];

function sexLabel(sex: string): string {
  const map: Record<string, string> = {
    G: "Gelding", M: "Mare", F: "Filly", C: "Colt", H: "Horse",
  };
  return map[sex] ?? sex;
}

function posLabel(pos: number): string {
  if (pos === 1) return "1st";
  if (pos === 2) return "2nd";
  if (pos === 3) return "3rd";
  return `${pos}th`;
}

function posBgClass(pos: number): string {
  if (pos === 1) return "bg-gold/15 text-gold border-gold/20";
  if (pos === 2) return "bg-surface-elevated text-text-secondary border-border/40";
  if (pos === 3) return "bg-warning/15 text-warning border-warning/20";
  return "bg-transparent text-text-muted border-transparent";
}

// ─── Extended mock data derived from HORSES[0] ────────────────────────────────

function buildHorseData(horse: Horse) {
  // Speed figure trend (10 runs, extending recentRuns)
  const allFigs = [
    horse.speedFigures[0] - 8,
    horse.speedFigures[0] - 4,
    horse.speedFigures[0] - 2,
    horse.speedFigures[0],
    horse.speedFigures[1],
    horse.speedFigures[1] + 1,
    horse.speedFigures[2],
    horse.speedFigures[2] + 2,
    horse.speedFigures[3],
    horse.speedFigures[4],
  ];

  const runDates = [
    "Aug 12", "Sep 2", "Sep 28", "Oct 14", "Nov 5",
    "Nov 22", "Dec 8", "Jan 12", "Jan 20", "Mar 1",
  ];

  const speedTrendData = allFigs.map((fig, i) => ({
    run: runDates[i],
    ts: fig,
  }));

  // Going performance
  const goingData = [
    { going: "Firm", wins: 0, places: 0, runs: 0 },
    { going: "GF", wins: 1, places: 2, runs: 3 },
    { going: "Good", wins: 3, places: 4, runs: 5 },
    { going: "GS", wins: 1, places: 2, runs: 3 },
    { going: "Soft", wins: 0, places: 1, runs: 2 },
    { going: "Heavy", wins: 0, places: 0, runs: 1 },
    { going: "AW", wins: horse.id === "h5" ? 5 : 1, places: horse.id === "h5" ? 9 : 1, runs: horse.id === "h5" ? 22 : 2 },
  ].filter((g) => g.runs > 0);

  // Distance performance
  const distanceData = [
    { dist: "7f", wins: 0, places: 0, runs: 0 },
    { dist: "1m", wins: 1, places: 1, runs: 2 },
    { dist: "1m1f", wins: 1, places: 1, runs: 2 },
    { dist: "1m2f", wins: horse.wins - 1, places: horse.places - 2, runs: horse.runs - 4 },
    { dist: "1m4f", wins: 1, places: 2, runs: 2 },
    { dist: "2m", wins: 0, places: 0, runs: 0 },
  ].filter((d) => d.runs > 0);

  // Radar attributes
  const speedFigLast = horse.speedFigures[horse.speedFigures.length - 1];
  const radarData = [
    { attr: "Speed", value: Math.round(((speedFigLast - 80) / 50) * 100) },
    { attr: "Stamina", value: horse.preferredDistance.includes("2m") ? 88 : horse.preferredDistance.includes("1m4f") ? 74 : 62 },
    { attr: "Ground", value: Math.round(horse.confidence * 0.9) },
    { attr: "Class", value: Math.round((horse.rating / 130) * 100) },
    { attr: "Track Rec.", value: Math.round(horse.drawBias * 100) },
    { attr: "Current Form", value: Math.round(horse.modelScore * 0.95) },
    { attr: "Jockey Syn.", value: Math.round(horse.confidence * 0.88) },
    { attr: "Trainer Form", value: Math.round(horse.modelScore * 0.92) },
  ];

  // Donut
  const unplaced = horse.runs - horse.places;
  const placeOnly = horse.places - horse.wins;
  const donutData = [
    { name: "Wins", value: horse.wins, color: "#D9B65B" },
    { name: "Places", value: placeOnly > 0 ? placeOnly : 0, color: "#4DA3FF" },
    { name: "Unplaced", value: unplaced > 0 ? unplaced : 0, color: "#2B3B5E" },
  ];

  // Heatmap tracks
  const heatmapTracks = ["Newmarket", "Ascot", "Goodwood", "Kempton", "York", "Haydock", "Doncaster"];
  const heatmapGoings = ["Firm", "GF", "Good", "GS", "Soft", "AW"];

  return { speedTrendData, goingData, distanceData, radarData, donutData, heatmapTracks, heatmapGoings };
}

// ─── Recent Form Table ────────────────────────────────────────────────────────

function RecentFormTable({ horse }: { horse: Horse }) {
  const cols = ["Date", "Track", "Dist", "Going", "Pos", "OR", "TS", "Jockey", "Class"];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border/40">
            {cols.map((c) => (
              <th
                key={c}
                className="pb-2 pt-1 text-left font-medium text-text-muted px-2 first:pl-0 whitespace-nowrap"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {horse.recentRuns.map((run, i) => (
            <tr
              key={i}
              className="border-b border-border/20 hover:bg-surface-elevated/50 transition-colors"
            >
              <td className="py-2.5 px-2 pl-0 font-mono text-text-muted whitespace-nowrap">
                {run.date}
              </td>
              <td className="py-2.5 px-2 font-medium text-text-primary whitespace-nowrap">
                {run.track}
              </td>
              <td className="py-2.5 px-2 text-text-secondary font-mono">{run.dist}</td>
              <td className="py-2.5 px-2 text-text-secondary">{run.going}</td>
              <td className="py-2.5 px-2">
                <span
                  className={cn(
                    "inline-flex items-center justify-center w-8 h-5 rounded border text-[11px] font-bold",
                    posBgClass(run.pos)
                  )}
                >
                  {posLabel(run.pos)}
                </span>
              </td>
              <td className="py-2.5 px-2 font-mono text-text-secondary">{run.or}</td>
              <td className="py-2.5 px-2 font-mono text-info font-semibold">{run.ts}</td>
              <td className="py-2.5 px-2 text-text-muted whitespace-nowrap">{run.jockey}</td>
              <td className="py-2.5 px-2">
                <span className="text-[10px] bg-surface-elevated text-text-muted border border-border/40 rounded px-1.5 py-0.5">
                  {run.class}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Speed Figure Trend ───────────────────────────────────────────────────────

function SpeedFigureTrend({ data }: { data: { run: string; ts: number }[] }) {
  const min = Math.min(...data.map((d) => d.ts));
  const max = Math.max(...data.map((d) => d.ts));

  return (
    <div style={{ height: 200 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="tsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4DA3FF" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#4DA3FF" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E" strokeOpacity={0.5} />
          <XAxis
            dataKey="run"
            tick={{ fill: "#73819E", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[min - 5, max + 5]}
            tick={{ fill: "#73819E", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: "#18233D",
              border: "1px solid #2B3B5E",
              borderRadius: 8,
              fontSize: 11,
              color: "#F5F7FB",
            }}
            labelStyle={{ color: "#A9B4CC" }}
          />
          <Area
            type="monotone"
            dataKey="ts"
            stroke="#4DA3FF"
            strokeWidth={2}
            fill="url(#tsGrad)"
            dot={{ fill: "#4DA3FF", r: 3, strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "#4DA3FF" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Going Bar Chart ─────────────────────────────────────────────────────────

function GoingBarChart({ data }: { data: { going: string; wins: number; places: number; runs: number }[] }) {
  return (
    <div style={{ height: 200 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E" strokeOpacity={0.5} />
          <XAxis dataKey="going" tick={{ fill: "#73819E", fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "#73819E", fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              background: "#18233D",
              border: "1px solid #2B3B5E",
              borderRadius: 8,
              fontSize: 11,
              color: "#F5F7FB",
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: 10, color: "#73819E" }}
            iconSize={8}
          />
          <Bar dataKey="wins" name="Wins" fill="#D9B65B" radius={[3, 3, 0, 0]} maxBarSize={24} />
          <Bar dataKey="places" name="Places" fill="#4DA3FF" radius={[3, 3, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Distance Bar Chart ───────────────────────────────────────────────────────

function DistanceBarChart({ data }: { data: { dist: string; wins: number; places: number; runs: number }[] }) {
  return (
    <div style={{ height: 200 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E" strokeOpacity={0.5} />
          <XAxis dataKey="dist" tick={{ fill: "#73819E", fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "#73819E", fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              background: "#18233D",
              border: "1px solid #2B3B5E",
              borderRadius: 8,
              fontSize: 11,
              color: "#F5F7FB",
            }}
          />
          <Legend wrapperStyle={{ fontSize: 10, color: "#73819E" }} iconSize={8} />
          <Bar dataKey="wins" name="Wins" fill="#24D16F" radius={[3, 3, 0, 0]} maxBarSize={24} />
          <Bar dataKey="places" name="Places" fill="#8B7CFF" radius={[3, 3, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Radar Chart ─────────────────────────────────────────────────────────────

function HorseRadarChart({ data }: { data: { attr: string; value: number }[] }) {
  return (
    <div style={{ height: 280 }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} margin={{ top: 12, right: 24, left: 24, bottom: 12 }}>
          <PolarGrid stroke="#2B3B5E" strokeOpacity={0.8} />
          <PolarAngleAxis
            dataKey="attr"
            tick={{ fill: "#73819E", fontSize: 10 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={{ fill: "#73819E", fontSize: 8 }}
            axisLine={false}
          />
          <Radar
            name="Horse"
            dataKey="value"
            stroke="#4DA3FF"
            fill="#4DA3FF"
            fillOpacity={0.18}
            strokeWidth={2}
            dot={{ r: 3, fill: "#4DA3FF" }}
          />
          <Tooltip
            contentStyle={{
              background: "#18233D",
              border: "1px solid #2B3B5E",
              borderRadius: 8,
              fontSize: 11,
              color: "#F5F7FB",
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Donut Chart ─────────────────────────────────────────────────────────────

const RADIAN = Math.PI / 180;

function CustomDonutLabel({
  cx, cy, midAngle, innerRadius, outerRadius, percent, name,
}: {
  cx: number; cy: number; midAngle: number; innerRadius: number;
  outerRadius: number; percent: number; name: string;
}) {
  if (percent < 0.05) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 1.4;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text
      x={x}
      y={y}
      fill="#A9B4CC"
      textAnchor={x > cx ? "start" : "end"}
      dominantBaseline="central"
      fontSize={10}
    >
      {`${name} ${(percent * 100).toFixed(0)}%`}
    </text>
  );
}

function WinPlaceDonut({
  horse,
  data,
}: {
  horse: Horse;
  data: { name: string; value: number; color: string }[];
}) {
  return (
    <div style={{ height: 240 }} className="relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={3}
            dataKey="value"
            labelLine={false}
            label={CustomDonutLabel as never}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: "#18233D",
              border: "1px solid #2B3B5E",
              borderRadius: 8,
              fontSize: 11,
              color: "#F5F7FB",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      {/* Centre label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <div className="text-xl font-bold font-mono text-gold">{horse.wins}</div>
        <div className="text-[11px] text-text-muted">Wins</div>
        <div className="text-[10px] text-text-muted/60 mt-0.5">{horse.runs} runs</div>
      </div>
    </div>
  );
}

// ─── Heatmap Grid ─────────────────────────────────────────────────────────────

function TrackGoingHeatmap({
  horse,
  tracks,
  goings,
}: {
  horse: Horse;
  tracks: string[];
  goings: string[];
}) {
  // Build pseudo performance values
  const getVal = (track: string, going: string): number | null => {
    const run = horse.recentRuns.find(
      (r) => r.track === track && (r.going === going || (going === "AW" && r.going === "Std"))
    );
    if (run) return run.pos;
    // Simulate plausible data for preferred combos
    if (track === horse.lastTrackId.toUpperCase() || track === "Newmarket") {
      if (going === horse.preferredGoing) return 1;
      if (going === "Good") return 2;
    }
    return null;
  };

  const cellColor = (val: number | null): string => {
    if (val === null) return "#121A2F";
    if (val === 1) return "#D9B65B";
    if (val === 2) return "#4DA3FF";
    if (val === 3) return "#FFB547";
    if (val <= 5) return "#2B3B5E";
    return "#1A2438";
  };

  const cellLabel = (val: number | null): string => {
    if (val === null) return "–";
    if (val === 1) return "1st";
    if (val === 2) return "2nd";
    if (val === 3) return "3rd";
    return `${val}th`;
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[10px] border-collapse">
        <thead>
          <tr>
            <th className="text-left text-text-muted font-medium pr-3 pb-1.5 whitespace-nowrap w-24">Track \ Going</th>
            {goings.map((g) => (
              <th key={g} className="text-center text-text-muted font-medium pb-1.5 px-1 whitespace-nowrap">
                {g}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tracks.map((track) => (
            <tr key={track}>
              <td className="text-text-secondary pr-3 py-1 whitespace-nowrap font-medium">{track}</td>
              {goings.map((going) => {
                const val = getVal(track, going);
                return (
                  <td key={going} className="px-1 py-1 text-center">
                    <div
                      className="rounded w-full py-1.5 text-[9px] font-mono font-bold"
                      style={{
                        background: cellColor(val),
                        color: val === null ? "#3A4A6A" : val === 1 ? "#0B1020" : "#F5F7FB",
                        minWidth: 36,
                      }}
                    >
                      {cellLabel(val)}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HorseProfilePage() {
  const params = useParams();
  const id = params?.id as string;

  const horse = HORSES.find((h) => h.id === id) ?? HORSES[0];
  const { speedTrendData, goingData, distanceData, radarData, donutData, heatmapTracks, heatmapGoings } =
    buildHorseData(horse);

  const [activeTab, setActiveTab] = useState("overview");
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "form", label: "Form" },
    { id: "charts", label: "Charts" },
    { id: "heatmap", label: "Heatmap" },
  ];

  const avgSpeedFig =
    horse.speedFigures.length > 0
      ? (horse.speedFigures.reduce((a, b) => a + b, 0) / horse.speedFigures.length).toFixed(0)
      : "–";

  const placeRate = horse.runs > 0 ? ((horse.places / horse.runs) * 100).toFixed(1) : "0";

  return (
    <div className="p-5 space-y-5 max-w-[1400px] mx-auto">
      {/* Back link */}
      <Link
        href="/horses"
        className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-secondary transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        All Horses
      </Link>

      {/* ── Hero Header ── */}
      <div className="relative bg-surface-card border border-border/60 rounded-2xl p-6 overflow-hidden">
        {/* Background decorative gradient */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-5 blur-3xl"
            style={{ background: "#4DA3FF" }}
          />
          <div
            className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-5 blur-3xl"
            style={{ background: "#D9B65B" }}
          />
        </div>

        <div className="relative flex flex-col lg:flex-row lg:items-start gap-6">
          {/* Avatar placeholder */}
          <div className="w-16 h-16 rounded-2xl bg-surface-elevated border border-border/60 flex items-center justify-center shrink-0">
            <span className="text-2xl">🐎</span>
          </div>

          {/* Name + meta */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-text-primary">{horse.name}</h1>
              <Badge variant="info" size="md">{horse.age}yo</Badge>
              <Badge variant="muted" size="md">{sexLabel(horse.sex)}</Badge>
              <Badge variant="gold" size="md">{horse.color}</Badge>
              <Badge
                variant={horse.modelScore >= 80 ? "positive" : horse.modelScore >= 65 ? "warning" : "negative"}
                size="md"
              >
                Score {horse.modelScore}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2">
              <span className="text-xs text-text-muted">
                <span className="text-text-secondary font-medium">Sire:</span> {horse.sire}
              </span>
              <span className="text-[10px] text-text-muted/50">×</span>
              <span className="text-xs text-text-muted">
                <span className="text-text-secondary font-medium">Dam:</span> {horse.dam}
              </span>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-1 mt-1.5">
              <div className="flex items-center gap-1.5 text-xs text-text-muted">
                <User className="w-3 h-3" />
                <span className="text-text-secondary">{horse.owner}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-text-muted">
                <Trophy className="w-3 h-3" />
                <span>Trainer:</span>
                <span className="text-text-secondary font-medium">{horse.trainer}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-text-muted">
                <MapPin className="w-3 h-3" />
                <span>Pref. Going:</span>
                <span className="text-text-secondary">{horse.preferredGoing}</span>
                <span className="text-text-muted/40">·</span>
                <span className="text-text-secondary">{horse.preferredDistance}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-text-muted">
                <Zap className="w-3 h-3" />
                <span>Pace:</span>
                <span className="text-text-secondary">{horse.pace}</span>
              </div>
            </div>
          </div>

          {/* Right side stats */}
          <div className="flex gap-6 shrink-0">
            <div className="text-center">
              <div className="text-xs text-text-muted uppercase tracking-wider mb-1">Form</div>
              <div className="flex gap-1.5 items-center">
                {horse.form.split("-").map((ch, i) => (
                  <span
                    key={i}
                    className={cn(
                      "text-sm font-bold font-mono",
                      ch === "1"
                        ? "text-gold"
                        : ch === "2"
                        ? "text-text-secondary"
                        : ch === "3"
                        ? "text-warning"
                        : "text-text-muted"
                    )}
                  >
                    {ch}
                  </span>
                ))}
              </div>
            </div>
            <div className="w-px bg-border/40" />
            <div className="text-center">
              <div className="text-xs text-text-muted uppercase tracking-wider mb-1">Confidence</div>
              <div
                className={cn(
                  "text-xl font-bold font-mono",
                  horse.confidence >= 80 ? "text-positive" : horse.confidence >= 60 ? "text-warning" : "text-text-secondary"
                )}
              >
                {horse.confidence}%
              </div>
            </div>
            <div className="w-px bg-border/40" />
            <div className="text-center">
              <div className="text-xs text-text-muted uppercase tracking-wider mb-1">Fair Odds</div>
              <div className="text-xl font-bold font-mono text-info">{horse.fairOdds.toFixed(2)}</div>
              <div className="text-[10px] text-text-muted mt-0.5">Mkt: {horse.marketOdds.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── KPI Strip ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <KpiCard
          title="Total Wins"
          value={horse.wins}
          suffix={` / ${horse.runs}`}
          accent="gold"
          badge={{ label: `${horse.runs} runs`, variant: "info" }}
        />
        <KpiCard
          title="Win Rate"
          value={horse.winRate.toFixed(1)}
          suffix="%"
          accent="positive"
          badge={{
            label: horse.winRate >= 40 ? "Elite" : horse.winRate >= 25 ? "Good" : "Average",
            variant: horse.winRate >= 40 ? "gold" : horse.winRate >= 25 ? "positive" : "info",
          }}
        />
        <KpiCard
          title="ROI"
          value={horse.roi >= 0 ? `+${horse.roi.toFixed(1)}` : horse.roi.toFixed(1)}
          suffix="%"
          accent={horse.roi >= 0 ? "positive" : "negative"}
          badge={{ label: horse.roi >= 0 ? "Profitable" : "Loss", variant: horse.roi >= 0 ? "positive" : "negative" }}
        />
        <KpiCard
          title="Official Rating"
          value={horse.rating}
          accent="info"
          badge={{ label: `OR ${horse.rating}`, variant: "info" }}
        />
        <KpiCard
          title="Avg Speed Figure"
          value={avgSpeedFig}
          accent="purple"
          badge={{ label: `Place ${placeRate}%`, variant: "warning" }}
        />
      </div>

      {/* ── Tab Switcher ── */}
      <TabSwitcher
        tabs={tabs}
        active={activeTab}
        onChange={setActiveTab}
        variant="underline"
      />

      {/* ── Overview Tab ── */}
      {activeTab === "overview" && (
        <div className="space-y-4">
          {/* Recent Form Table */}
          <div className="bg-surface-card border border-border/60 rounded-xl p-5">
            <SectionHeader
              title="Recent Form"
              subtitle="Last 5 runs with race details"
              accent
              className="mb-4"
              actions={
                <div className="flex gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] text-gold border border-gold/20 bg-gold/10 rounded px-1.5 py-0.5">
                    1st = Gold
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-text-secondary border border-border/40 bg-surface-elevated rounded px-1.5 py-0.5">
                    2nd = Silver
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-warning border border-warning/20 bg-warning/10 rounded px-1.5 py-0.5">
                    3rd = Bronze
                  </span>
                </div>
              }
            />
            <RecentFormTable horse={horse} />
          </div>

          {/* Speed Trend + Radar side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-surface-card border border-border/60 rounded-xl p-5">
              <SectionHeader
                title="Speed Figure Trend"
                subtitle="TS across last 10 runs"
                accent
                className="mb-4"
              />
              <SpeedFigureTrend data={speedTrendData} />
            </div>
            <div className="bg-surface-card border border-border/60 rounded-xl p-5">
              <SectionHeader
                title="Attribute Radar"
                subtitle="Multi-dimensional horse profile"
                accent
                className="mb-2"
              />
              <HorseRadarChart data={radarData} />
            </div>
          </div>
        </div>
      )}

      {/* ── Form Tab ── */}
      {activeTab === "form" && (
        <div className="space-y-4">
          <div className="bg-surface-card border border-border/60 rounded-xl p-5">
            <SectionHeader
              title="Full Recent Form"
              subtitle={`${horse.recentRuns.length} recorded runs`}
              accent
              className="mb-4"
            />
            <RecentFormTable horse={horse} />
          </div>

          {/* Extended run details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {horse.recentRuns.map((run, i) => (
              <div key={i} className="bg-surface-card border border-border/60 rounded-xl p-4 card-hover">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="text-xs font-semibold text-text-primary">{run.track}</div>
                    <div className="text-[10px] text-text-muted mt-0.5">{run.date}</div>
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center justify-center w-10 h-6 rounded border text-xs font-bold",
                      posBgClass(run.pos)
                    )}
                  >
                    {posLabel(run.pos)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-xs font-mono font-bold text-info">{run.ts}</div>
                    <div className="text-[10px] text-text-muted">TS</div>
                  </div>
                  <div>
                    <div className="text-xs font-mono text-text-secondary">{run.or}</div>
                    <div className="text-[10px] text-text-muted">OR</div>
                  </div>
                  <div>
                    <div className="text-xs text-text-secondary">{run.dist}</div>
                    <div className="text-[10px] text-text-muted">Dist</div>
                  </div>
                </div>
                <div className="mt-3 pt-2.5 border-t border-border/30 flex items-center justify-between">
                  <span className="text-[10px] text-text-muted">{run.jockey}</span>
                  <div className="flex gap-1.5">
                    <span className="text-[10px] bg-surface-elevated text-text-muted border border-border/30 rounded px-1.5 py-0.5">{run.going}</span>
                    <span className="text-[10px] bg-info/10 text-info border border-info/20 rounded px-1.5 py-0.5">{run.class}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Charts Tab ── */}
      {activeTab === "charts" && (
        <div className="space-y-4">
          {/* Speed + Going */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-surface-card border border-border/60 rounded-xl p-5">
              <SectionHeader
                title="Speed Figure Trend"
                subtitle="TS across last 10 runs"
                accent
                className="mb-4"
              />
              <SpeedFigureTrend data={speedTrendData} />
            </div>
            <div className="bg-surface-card border border-border/60 rounded-xl p-5">
              <SectionHeader
                title="Performance by Going"
                subtitle="Wins and places by ground conditions"
                accent
                className="mb-4"
              />
              <GoingBarChart data={goingData} />
            </div>
          </div>

          {/* Distance + Radar */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-surface-card border border-border/60 rounded-xl p-5">
              <SectionHeader
                title="Performance by Distance"
                subtitle="Results by distance band"
                accent
                className="mb-4"
              />
              <DistanceBarChart data={distanceData} />
            </div>
            <div className="bg-surface-card border border-border/60 rounded-xl p-5">
              <SectionHeader
                title="Attribute Radar"
                subtitle="Speed · Stamina · Ground · Class · Track Record · Form · Jockey · Trainer"
                accent
                className="mb-2"
              />
              <HorseRadarChart data={radarData} />
            </div>
          </div>

          {/* Donut */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-surface-card border border-border/60 rounded-xl p-5">
              <SectionHeader
                title="Win / Place Distribution"
                subtitle="Career result breakdown"
                accent
                className="mb-2"
              />
              <WinPlaceDonut horse={horse} data={donutData} />
              {/* Legend */}
              <div className="flex justify-center gap-4 mt-2">
                {donutData.map((d) => (
                  <div key={d.name} className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                    <span className="text-[10px] text-text-muted">{d.name} ({d.value})</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Going Performance details */}
            <div className="lg:col-span-2 bg-surface-card border border-border/60 rounded-xl p-5">
              <SectionHeader
                title="Going Breakdown"
                subtitle="Detailed win/place/run counts by going type"
                accent
                className="mb-4"
              />
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border/40">
                      {["Going", "Runs", "Wins", "Places", "Win %", "Place %"].map((h) => (
                        <th key={h} className="pb-2 pt-1 text-left font-medium text-text-muted px-2 first:pl-0">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {goingData.map((row) => (
                      <tr key={row.going} className="border-b border-border/20 hover:bg-surface-elevated/40">
                        <td className="py-2 px-2 pl-0 font-medium text-text-primary">{row.going}</td>
                        <td className="py-2 px-2 font-mono text-text-secondary">{row.runs}</td>
                        <td className="py-2 px-2 font-mono font-bold text-gold">{row.wins}</td>
                        <td className="py-2 px-2 font-mono text-info">{row.places}</td>
                        <td className="py-2 px-2 font-mono text-positive">
                          {row.runs > 0 ? ((row.wins / row.runs) * 100).toFixed(0) : 0}%
                        </td>
                        <td className="py-2 px-2">
                          <div className="flex items-center gap-1.5">
                            <div className="w-16 h-1.5 bg-surface-elevated rounded-full overflow-hidden">
                              <div
                                className="h-full bg-info rounded-full"
                                style={{
                                  width: `${row.runs > 0 ? (row.places / row.runs) * 100 : 0}%`,
                                }}
                              />
                            </div>
                            <span className="font-mono text-info">
                              {row.runs > 0 ? ((row.places / row.runs) * 100).toFixed(0) : 0}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Heatmap Tab ── */}
      {activeTab === "heatmap" && (
        <div className="space-y-4">
          <div className="bg-surface-card border border-border/60 rounded-xl p-5">
            <SectionHeader
              title="Track × Going Heatmap"
              subtitle="Best finishing position by track and going combination"
              accent
              className="mb-5"
              actions={
                <div className="flex gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-[10px] text-[#0B1020] font-bold bg-gold rounded px-1.5 py-0.5">1st</span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-text-primary bg-info/80 rounded px-1.5 py-0.5">2nd</span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-text-primary bg-warning/80 rounded px-1.5 py-0.5">3rd</span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-text-muted bg-surface-elevated border border-border/40 rounded px-1.5 py-0.5">No run</span>
                </div>
              }
            />
            <TrackGoingHeatmap horse={horse} tracks={heatmapTracks} goings={heatmapGoings} />
          </div>

          {/* Preferred conditions summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Preferred Going",
                value: horse.preferredGoing,
                sub: "Optimal ground",
                color: "#24D16F",
                icon: "🌿",
              },
              {
                label: "Preferred Distance",
                value: horse.preferredDistance,
                sub: "Sweet spot trip",
                color: "#4DA3FF",
                icon: "📏",
              },
              {
                label: "Draw Bias Score",
                value: `${(horse.drawBias * 100).toFixed(0)}%`,
                sub: "Draw advantage",
                color: "#D9B65B",
                icon: "🎯",
              },
              {
                label: "Pace Style",
                value: horse.pace,
                sub: "Racing style",
                color: "#8B7CFF",
                icon: "⚡",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-surface-card border border-border/60 rounded-xl p-4 card-hover"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">{item.icon}</span>
                  <span className="text-[10px] text-text-muted uppercase tracking-wide">{item.label}</span>
                </div>
                <div className="text-lg font-bold font-mono" style={{ color: item.color }}>
                  {item.value}
                </div>
                <div className="text-[10px] text-text-muted mt-1">{item.sub}</div>
              </div>
            ))}
          </div>

          {/* Speed sparkline full width */}
          <div className="bg-surface-card border border-border/60 rounded-xl p-5">
            <SectionHeader
              title="Speed Figure Trend"
              subtitle="Career trajectory over last 10 runs"
              accent
              className="mb-4"
              actions={
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-3.5 h-3.5 text-positive" />
                  <span className="text-xs text-positive font-mono font-semibold">
                    Peak: {Math.max(...horse.speedFigures)}
                  </span>
                </div>
              }
            />
            <SpeedFigureTrend data={speedTrendData} />
          </div>
        </div>
      )}
    </div>
  );
}
