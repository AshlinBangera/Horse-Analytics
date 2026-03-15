"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  MapPin,
  Users,
  DollarSign,
  TrendingUp,
  TrendingDown,
  ChevronUp,
  ChevronDown,
  Target,
  Zap,
  AlertTriangle,
  Award,
  Star,
  BarChart2,
} from "lucide-react";
import { RACES_TODAY, JOCKEYS, TRAINERS, HORSES } from "@/lib/mockData";
import { cn, formatOdds, formatPercent, getEdgeColor } from "@/lib/utils";
import { Badge, EdgeBadge, ConfidenceBadge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TabSwitcher } from "@/components/ui/TabSwitcher";
import { RadarChart } from "@/components/charts/RadarChart";

// ─── Types ────────────────────────────────────────────────────────────────────

type TabId = "overview" | "pacemap" | "form" | "speed" | "odds" | "ai";
type SortCol =
  | "name"
  | "draw"
  | "weight"
  | "or"
  | "ts"
  | "form"
  | "going"
  | "track"
  | "jockey"
  | "edge";

interface Runner {
  id: string;
  name: string;
  draw: number;
  weight: string;
  jockeyId: string;
  trainerId: string;
  or: number;
  ts: number;
  modelPct: number;
  marketPct: number;
  fairOdds: number;
  marketOdds: number;
  edge: number;
  confidence: number;
  pace: string;
  going: number;
  track: number;
  distance: number;
  form: number;
  class_: number;
  jockeyFit: number;
}

// ─── Colour helpers ───────────────────────────────────────────────────────────

function getTypeAccentClass(type: string): string {
  if (type === "Flat") return "border-info";
  if (type === "NH") return "border-gold";
  if (type === "AW") return "border-purple";
  return "border-border";
}

function getClassBadgeVariant(cls: string): "gold" | "info" | "warning" | "muted" {
  if (cls === "G1") return "gold";
  if (cls === "G2") return "info";
  if (cls === "G3") return "warning";
  return "muted";
}

function getTypeColor(type: string): "info" | "gold" | "purple" | "muted" {
  if (type === "Flat") return "info";
  if (type === "NH") return "gold";
  if (type === "AW") return "purple";
  return "muted";
}

function posColor(pos: number): string {
  if (pos === 1) return "bg-gold/20 text-gold border-gold/30";
  if (pos === 2) return "bg-surface-elevated text-text-secondary border-border";
  if (pos === 3) return "bg-warning/15 text-warning border-warning/30";
  if (pos <= 5) return "bg-surface-elevated text-text-muted border-border/50";
  return "bg-negative/10 text-negative border-negative/20";
}

function paceColor(pace: string): string {
  const map: Record<string, string> = {
    Leader: "#4DA3FF",
    Prominent: "#24D16F",
    Midfield: "#FFB547",
    "Hold-up": "#8B7CFF",
  };
  return map[pace] ?? "#73819E";
}

function fitBar(value: number) {
  const pct = Math.round(value * 100);
  const color =
    pct >= 85
      ? "#24D16F"
      : pct >= 70
      ? "#FFB547"
      : pct >= 55
      ? "#A9B4CC"
      : "#FF5C7A";
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex-1 h-1 bg-surface-elevated rounded-full overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="text-[10px] font-mono text-text-muted w-5 text-right">{pct}</span>
    </div>
  );
}

// ─── Pace Map SVG ─────────────────────────────────────────────────────────────

function PaceMap({ runners }: { runners: Runner[] }) {
  // Place runners around a track oval based on running style
  // Positions are defined as fractions (cx, cy) of SVG viewport (0–1)
  const POSITIONS: Record<string, { cx: number; cy: number; label: string }> = {
    Leader:    { cx: 0.50, cy: 0.14, label: "Front" },
    Prominent: { cx: 0.72, cy: 0.22, label: "Mid-front" },
    Midfield:  { cx: 0.82, cy: 0.50, label: "Midfield" },
    "Hold-up": { cx: 0.72, cy: 0.78, label: "Rear" },
  };

  // Group runners by pace style so we can offset within the same zone
  const groups: Record<string, Runner[]> = {};
  for (const r of runners) {
    const key = r.pace in POSITIONS ? r.pace : "Midfield";
    if (!groups[key]) groups[key] = [];
    groups[key].push(r);
  }

  const SVG_W = 500;
  const SVG_H = 260;

  // Track oval dimensions
  const OX = SVG_W / 2;
  const OY = SVG_H / 2;
  const RX = 170;
  const RY = 90;

  // Build horse marker positions
  interface Marker { runner: Runner; x: number; y: number }
  const markers: Marker[] = [];
  for (const [pace, pRunners] of Object.entries(groups)) {
    const pos = POSITIONS[pace];
    const total = pRunners.length;
    pRunners.forEach((r, i) => {
      const offset = total === 1 ? 0 : (i - (total - 1) / 2) * 28;
      markers.push({
        runner: r,
        x: pos.cx * SVG_W + offset,
        y: pos.cy * SVG_H,
      });
    });
  }

  return (
    <div className="bg-bg-secondary rounded-xl border border-border/60 overflow-hidden">
      <div className="px-4 py-3 border-b border-border/40">
        <SectionHeader title="Pace Map" subtitle="Projected running positions" accent />
      </div>

      <div className="p-4">
        {/* Legend */}
        <div className="flex flex-wrap gap-3 mb-4">
          {Object.entries(POSITIONS).map(([pace, { label }]) => (
            <div key={pace} className="flex items-center gap-1.5">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ background: paceColor(pace) }}
              />
              <span className="text-[11px] text-text-muted">
                {pace} – {label}
              </span>
            </div>
          ))}
        </div>

        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full h-auto"
          style={{ maxHeight: 240 }}
        >
          {/* Track surface */}
          <ellipse
            cx={OX} cy={OY} rx={RX} ry={RY}
            fill="none"
            stroke="#2B3B5E"
            strokeWidth={28}
            strokeOpacity={0.45}
          />
          {/* Inner rail */}
          <ellipse
            cx={OX} cy={OY} rx={RX - 14} ry={RY - 14}
            fill="none"
            stroke="#1E2E4A"
            strokeWidth={1}
          />
          {/* Outer rail */}
          <ellipse
            cx={OX} cy={OY} rx={RX + 14} ry={RY + 14}
            fill="none"
            stroke="#2B3B5E"
            strokeWidth={1}
          />
          {/* Finish line */}
          <line
            x1={OX - 2} y1={OY - RY - 14}
            x2={OX - 2} y2={OY - RY + 14}
            stroke="#FFB547" strokeWidth={2} strokeDasharray="4 2"
          />
          <text x={OX + 6} y={OY - RY + 2} fill="#FFB547" fontSize={9} dominantBaseline="middle">
            FINISH
          </text>

          {/* Direction arrows */}
          <text x={OX - 8} y={OY + 6} fill="#2B3B5E" fontSize={22} textAnchor="middle">
            ↺
          </text>

          {/* Horse markers */}
          {markers.map(({ runner, x, y }) => {
            const color = paceColor(runner.pace);
            const label = runner.name.split(" ").map((w) => w[0]).join("").slice(0, 3);
            return (
              <g key={runner.id}>
                {/* Circle */}
                <circle
                  cx={x} cy={y} r={16}
                  fill={color}
                  fillOpacity={0.18}
                  stroke={color}
                  strokeWidth={1.5}
                />
                {/* Initials */}
                <text
                  x={x} y={y - 1}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={color}
                  fontSize={9}
                  fontWeight="700"
                >
                  {label}
                </text>
                {/* Draw number below */}
                <text
                  x={x} y={y + 8}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={color}
                  fontSize={7}
                  opacity={0.8}
                >
                  #{runner.draw}
                </text>
                {/* Horse name tooltip (shown below marker) */}
                <text
                  x={x} y={y + 26}
                  textAnchor="middle"
                  fill="#A9B4CC"
                  fontSize={8}
                >
                  {runner.name.split(" ")[0]}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Pace breakdown table */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {Object.entries(POSITIONS).map(([pace]) => {
            const pRunners = runners.filter(
              (r) => (r.pace in POSITIONS ? r.pace : "Midfield") === pace
            );
            return (
              <div key={pace} className="bg-surface-card rounded-lg px-3 py-2 border border-border/50">
                <div
                  className="text-[10px] font-semibold mb-1"
                  style={{ color: paceColor(pace) }}
                >
                  {pace}
                </div>
                {pRunners.length === 0 ? (
                  <span className="text-[10px] text-text-muted italic">None</span>
                ) : (
                  pRunners.map((r) => (
                    <div key={r.id} className="text-[11px] text-text-secondary">
                      {r.name.split(" ")[0]} (#{r.draw})
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Form Chip ────────────────────────────────────────────────────────────────

function FormChips({ formStr }: { formStr: string }) {
  const positions = formStr.split("-").map((s) => parseInt(s, 10)).filter(Boolean);
  return (
    <div className="flex items-center gap-0.5">
      {positions.map((pos, i) => (
        <span
          key={i}
          className={cn(
            "inline-flex items-center justify-center w-5 h-5 rounded text-[10px] font-bold border",
            posColor(pos)
          )}
        >
          {pos}
        </span>
      ))}
    </div>
  );
}

// ─── Runner Table ─────────────────────────────────────────────────────────────

interface RunnerTableProps {
  runners: Runner[];
}

function RunnerTable({ runners }: RunnerTableProps) {
  const [sortCol, setSortCol] = useState<SortCol>("edge");
  const [sortAsc, setSortAsc] = useState(false);

  function handleSort(col: SortCol) {
    if (sortCol === col) setSortAsc((p) => !p);
    else {
      setSortCol(col);
      setSortAsc(false);
    }
  }

  const sorted = useMemo(() => {
    return [...runners].sort((a, b) => {
      let av: string | number, bv: string | number;
      switch (sortCol) {
        case "name": av = a.name; bv = b.name; break;
        case "draw": av = a.draw; bv = b.draw; break;
        case "weight": av = a.weight; bv = b.weight; break;
        case "or": av = a.or; bv = b.or; break;
        case "ts": av = a.ts; bv = b.ts; break;
        case "going": av = a.going; bv = b.going; break;
        case "track": av = a.track; bv = b.track; break;
        case "edge": av = a.edge; bv = b.edge; break;
        default: av = 0; bv = 0;
      }
      if (typeof av === "string") {
        return sortAsc ? av.localeCompare(bv as string) : (bv as string).localeCompare(av);
      }
      return sortAsc ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
  }, [runners, sortCol, sortAsc]);

  function SortHeader({
    col,
    label,
    className,
  }: {
    col: SortCol;
    label: string;
    className?: string;
  }) {
    const active = sortCol === col;
    return (
      <th
        onClick={() => handleSort(col)}
        className={cn(
          "px-2 py-2 text-left text-[10px] uppercase tracking-wide font-semibold",
          "cursor-pointer select-none transition-colors",
          active ? "text-info" : "text-text-muted hover:text-text-secondary",
          className
        )}
      >
        <div className="flex items-center gap-0.5">
          {label}
          <span className="ml-0.5">
            {active ? (
              sortAsc ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
            ) : (
              <span className="w-3 h-3 inline-block" />
            )}
          </span>
        </div>
      </th>
    );
  }

  return (
    <div className="bg-bg-secondary rounded-xl border border-border/60 overflow-hidden">
      <div className="px-4 py-3 border-b border-border/40">
        <SectionHeader
          title="Runner Comparison Matrix"
          subtitle="Click column headers to sort"
          accent
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px]">
          <thead className="bg-surface-card/60 border-b border-border/40">
            <tr>
              <SortHeader col="name" label="Horse" className="pl-4 w-36" />
              <SortHeader col="draw" label="Draw" />
              <SortHeader col="weight" label="Wgt" />
              <SortHeader col="or" label="OR" />
              <SortHeader col="ts" label="TS" />
              <th className="px-2 py-2 text-[10px] uppercase tracking-wide font-semibold text-text-muted text-left">
                Form
              </th>
              <SortHeader col="going" label="Going" />
              <SortHeader col="track" label="Track" />
              <th className="px-2 py-2 text-[10px] uppercase tracking-wide font-semibold text-text-muted text-left">
                Jockey
              </th>
              <SortHeader col="edge" label="Edge" className="pr-4" />
            </tr>
          </thead>
          <tbody>
            {sorted.map((r, idx) => {
              const jockey = JOCKEYS.find((j) => j.id === r.jockeyId);
              const horse = HORSES.find((h) => h.id === r.id);
              const formStr = horse?.form ?? "–";

              return (
                <tr
                  key={r.id}
                  className={cn(
                    "border-b border-border/30 transition-colors hover:bg-surface-elevated/30",
                    idx === 0 && "bg-info/5"
                  )}
                >
                  {/* Horse name */}
                  <td className="pl-4 pr-2 py-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-1.5 h-6 rounded-full flex-shrink-0"
                        style={{ background: paceColor(r.pace) }}
                      />
                      <div>
                        <div className="text-xs font-semibold text-text-primary leading-tight">
                          {r.name}
                        </div>
                        <div
                          className="text-[10px] font-medium"
                          style={{ color: paceColor(r.pace) }}
                        >
                          {r.pace}
                        </div>
                      </div>
                    </div>
                  </td>
                  {/* Draw */}
                  <td className="px-2 py-3">
                    <div className="w-6 h-6 rounded-full bg-surface-elevated border border-border flex items-center justify-center">
                      <span className="text-[10px] font-bold text-text-secondary">{r.draw}</span>
                    </div>
                  </td>
                  {/* Weight */}
                  <td className="px-2 py-3">
                    <span className="text-xs font-mono text-text-secondary">{r.weight}</span>
                  </td>
                  {/* OR */}
                  <td className="px-2 py-3">
                    <span className="text-xs font-mono text-text-primary font-semibold">{r.or}</span>
                  </td>
                  {/* TS */}
                  <td className="px-2 py-3">
                    <span className="text-xs font-mono text-info">{r.ts}</span>
                  </td>
                  {/* Form */}
                  <td className="px-2 py-3">
                    <FormChips formStr={formStr} />
                  </td>
                  {/* Going fit */}
                  <td className="px-2 py-3 w-24">
                    {fitBar(r.going)}
                  </td>
                  {/* Track fit */}
                  <td className="px-2 py-3 w-24">
                    {fitBar(r.track)}
                  </td>
                  {/* Jockey */}
                  <td className="px-2 py-3">
                    <span className="text-[11px] text-text-secondary">
                      {jockey?.shortName ?? "–"}
                    </span>
                  </td>
                  {/* Edge */}
                  <td className="pr-4 pl-2 py-3">
                    <EdgeBadge edge={r.edge} size="sm" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── AI Probability Card ──────────────────────────────────────────────────────

function ProbabilityCard({ runners }: { runners: Runner[] }) {
  const top4 = [...runners]
    .sort((a, b) => b.modelPct - a.modelPct)
    .slice(0, 4);

  return (
    <div className="bg-bg-secondary rounded-xl border border-border/60 overflow-hidden">
      <div className="px-4 py-3 border-b border-border/40 flex items-center gap-2">
        <BarChart2 className="w-4 h-4 text-info" />
        <h3 className="text-sm font-semibold text-text-primary">AI Win Probabilities</h3>
      </div>
      <div className="p-4 space-y-3">
        {top4.map((r, i) => {
          const placePct = Math.min(r.modelPct * 2.6, 99);
          const isValue = r.edge >= 10;
          const isLay = r.edge < -10;
          return (
            <div key={r.id} className="space-y-1.5">
              {/* Name row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={cn(
                      "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0",
                      i === 0
                        ? "bg-gold/20 text-gold border border-gold/30"
                        : "bg-surface-elevated text-text-muted border border-border"
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="text-xs font-semibold text-text-primary truncate">
                    {r.name}
                  </span>
                  {isValue && <Badge variant="positive" size="sm">Value</Badge>}
                  {isLay && <Badge variant="negative" size="sm">Lay</Badge>}
                </div>
                <ConfidenceBadge value={r.confidence} />
              </div>

              {/* Win probability bar */}
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-surface-elevated rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(r.modelPct / Math.max(...top4.map((x) => x.modelPct))) * 100}%`,
                      background: i === 0 ? "#4DA3FF" : "#2B3B5E",
                    }}
                  />
                </div>
                <span className="text-xs font-mono text-info w-10 text-right">
                  {r.modelPct.toFixed(1)}%
                </span>
              </div>

              {/* Odds grid */}
              <div className="grid grid-cols-4 gap-1 text-center">
                <div className="bg-surface-card rounded px-1 py-0.5">
                  <div className="text-[9px] text-text-muted uppercase">Place%</div>
                  <div className="text-[11px] font-mono text-text-secondary">
                    {placePct.toFixed(0)}%
                  </div>
                </div>
                <div className="bg-surface-card rounded px-1 py-0.5">
                  <div className="text-[9px] text-text-muted uppercase">Fair</div>
                  <div className="text-[11px] font-mono text-info">
                    {formatOdds(r.fairOdds)}
                  </div>
                </div>
                <div className="bg-surface-card rounded px-1 py-0.5">
                  <div className="text-[9px] text-text-muted uppercase">Mkt</div>
                  <div className="text-[11px] font-mono text-text-secondary">
                    {formatOdds(r.marketOdds)}
                  </div>
                </div>
                <div className="bg-surface-card rounded px-1 py-0.5">
                  <div className="text-[9px] text-text-muted uppercase">Edge</div>
                  <div
                    className={cn(
                      "text-[11px] font-mono font-semibold",
                      getEdgeColor(r.edge)
                    )}
                  >
                    {r.edge > 0 ? "+" : ""}{r.edge.toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* Confidence meter */}
              <div className="flex items-center gap-2">
                <span className="text-[9px] text-text-muted uppercase tracking-wide w-14">
                  Confidence
                </span>
                <div className="flex-1 h-1 bg-surface-elevated rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${r.confidence}%`,
                      background:
                        r.confidence >= 80
                          ? "#24D16F"
                          : r.confidence >= 60
                          ? "#FFB547"
                          : "#73819E",
                    }}
                  />
                </div>
                <span className="text-[9px] text-text-muted font-mono w-6 text-right">
                  {r.confidence}
                </span>
              </div>

              {i < top4.length - 1 && (
                <div className="border-b border-border/30 pt-1" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Verdict Card ─────────────────────────────────────────────────────────────

interface VerdictItem {
  label: string;
  icon: React.ReactNode;
  horseName: string;
  odds: string;
  rationale: string;
  variant: "positive" | "info" | "gold" | "negative" | "warning";
}

function VerdictCard({ runners }: { runners: Runner[] }) {
  if (runners.length === 0) return null;

  const sorted = [...runners].sort((a, b) => b.edge - a.edge);
  const bestWin = sorted[0];
  const bestEW = sorted.find((r) => r.marketOdds >= 4.0) ?? sorted[0];
  const valueBet = sorted.find((r) => r.edge >= 20) ?? sorted[0];
  const layCand = [...runners].sort((a, b) => a.edge - b.edge)[0];

  const verdicts: VerdictItem[] = [
    {
      label: "Best Win Bet",
      icon: <Star className="w-3.5 h-3.5" />,
      horseName: bestWin.name,
      odds: formatOdds(bestWin.marketOdds),
      rationale: `Model edge ${bestWin.edge > 0 ? "+" : ""}${bestWin.edge.toFixed(1)}% | Confidence ${bestWin.confidence}%`,
      variant: "positive",
    },
    {
      label: "Best E/W Bet",
      icon: <Award className="w-3.5 h-3.5" />,
      horseName: bestEW.name,
      odds: formatOdds(bestEW.marketOdds),
      rationale: `Fair odds ${formatOdds(bestEW.fairOdds)} vs market ${formatOdds(bestEW.marketOdds)}`,
      variant: "info",
    },
    {
      label: "Value Bet",
      icon: <Target className="w-3.5 h-3.5" />,
      horseName: valueBet.name,
      odds: formatOdds(valueBet.marketOdds),
      rationale: `Edge +${valueBet.edge.toFixed(1)}% – clear overlay vs market`,
      variant: "gold",
    },
    {
      label: "Lay Candidate",
      icon: <AlertTriangle className="w-3.5 h-3.5" />,
      horseName: layCand.name,
      odds: formatOdds(layCand.marketOdds),
      rationale: `Overbet – model edge ${layCand.edge.toFixed(1)}% – market overestimates`,
      variant: "negative",
    },
  ];

  const colorMap: Record<string, string> = {
    positive: "#24D16F",
    info: "#4DA3FF",
    gold: "#D9B65B",
    negative: "#FF5C7A",
    warning: "#FFB547",
  };

  return (
    <div className="bg-bg-secondary rounded-xl border border-border/60 overflow-hidden">
      <div className="px-4 py-3 border-b border-border/40 flex items-center gap-2">
        <Zap className="w-4 h-4 text-gold" />
        <h3 className="text-sm font-semibold text-text-primary">AI Verdict</h3>
      </div>
      <div className="p-4 space-y-2">
        {verdicts.map((v) => (
          <div
            key={v.label}
            className="flex items-start gap-3 rounded-lg px-3 py-2.5 border"
            style={{
              background: `${colorMap[v.variant]}0D`,
              borderColor: `${colorMap[v.variant]}33`,
            }}
          >
            <span style={{ color: colorMap[v.variant] }} className="mt-0.5 flex-shrink-0">
              {v.icon}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[10px] font-semibold uppercase tracking-wide"
                  style={{ color: colorMap[v.variant] }}
                >
                  {v.label}
                </span>
                <span className="text-xs font-mono text-text-muted flex-shrink-0">
                  @ {v.odds}
                </span>
              </div>
              <div className="text-xs font-semibold text-text-primary mt-0.5">
                {v.horseName}
              </div>
              <div className="text-[10px] text-text-muted mt-0.5 leading-relaxed">
                {v.rationale}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Radar Comparison ─────────────────────────────────────────────────────────

function RadarComparison({ runners }: { runners: Runner[] }) {
  const [h1, h2] = [...runners].sort((a, b) => b.modelPct - a.modelPct).slice(0, 2);
  if (!h1) return null;

  const data = [
    { subject: "Speed",       A: Math.round(h1.ts / 1.3), B: h2 ? Math.round(h2.ts / 1.3) : undefined },
    { subject: "Stamina",     A: Math.round(h1.distance * 100), B: h2 ? Math.round(h2.distance * 100) : undefined },
    { subject: "Ground",      A: Math.round(h1.going * 100), B: h2 ? Math.round(h2.going * 100) : undefined },
    { subject: "Class",       A: Math.round(h1.class_ * 100), B: h2 ? Math.round(h2.class_ * 100) : undefined },
    { subject: "Track",       A: Math.round(h1.track * 100), B: h2 ? Math.round(h2.track * 100) : undefined },
    { subject: "Form",        A: Math.round(h1.form * 100), B: h2 ? Math.round(h2.form * 100) : undefined },
    { subject: "Jockey Fit",  A: Math.round(h1.jockeyFit * 100), B: h2 ? Math.round(h2.jockeyFit * 100) : undefined },
  ];

  return (
    <div className="bg-bg-secondary rounded-xl border border-border/60 overflow-hidden">
      <div className="px-4 py-3 border-b border-border/40">
        <SectionHeader
          title="Horse Comparison"
          subtitle={h2 ? `${h1.name} vs ${h2.name}` : h1.name}
          accent
        />
      </div>
      <div className="p-2">
        <RadarChart
          data={data}
          nameA={h1.name}
          nameB={h2?.name}
          colorA="#4DA3FF"
          colorB="#24D16F"
          height={260}
        />
      </div>
    </div>
  );
}

// ─── Odds Tab ─────────────────────────────────────────────────────────────────

function OddsTab({ runners }: { runners: Runner[] }) {
  const sorted = [...runners].sort((a, b) => a.fairOdds - b.fairOdds);
  const maxEdge = Math.max(...runners.map((r) => Math.abs(r.edge)));

  return (
    <div className="space-y-4">
      {sorted.map((r) => {
        const isValue = r.edge >= 10;
        const isLay = r.edge < -10;
        return (
          <div key={r.id} className="bg-surface-card rounded-xl border border-border/60 p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-text-primary">{r.name}</span>
                {isValue && (
                  <Badge variant="positive" size="sm" glow>
                    Value
                  </Badge>
                )}
                {isLay && <Badge variant="negative" size="sm">Lay</Badge>}
              </div>
              <EdgeBadge edge={r.edge} />
            </div>

            {/* Odds comparison bar */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-text-muted uppercase tracking-wide w-14">
                  Fair
                </span>
                <div className="flex-1 h-3 bg-surface-elevated rounded-full overflow-hidden relative">
                  <div
                    className="h-full rounded-full bg-info/40"
                    style={{
                      width: `${Math.min(
                        ((1 / r.fairOdds) / (1 / Math.min(...runners.map((x) => x.fairOdds)))) * 60,
                        100
                      )}%`,
                    }}
                  />
                </div>
                <span className="text-xs font-mono text-info w-10 text-right">
                  {formatOdds(r.fairOdds)}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-text-muted uppercase tracking-wide w-14">
                  Market
                </span>
                <div className="flex-1 h-3 bg-surface-elevated rounded-full overflow-hidden relative">
                  <div
                    className="h-full rounded-full bg-text-muted/30"
                    style={{
                      width: `${Math.min(
                        ((1 / r.marketOdds) / (1 / Math.min(...runners.map((x) => x.marketOdds)))) * 60,
                        100
                      )}%`,
                    }}
                  />
                </div>
                <span className="text-xs font-mono text-text-secondary w-10 text-right">
                  {formatOdds(r.marketOdds)}
                </span>
              </div>
            </div>

            {/* Edge bar */}
            <div className="mt-3 flex items-center gap-3">
              <span className="text-[10px] text-text-muted uppercase tracking-wide w-14">
                Edge
              </span>
              <div className="flex-1 h-1.5 bg-surface-elevated rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(Math.abs(r.edge) / maxEdge) * 100}%`,
                    background: r.edge >= 0 ? "#24D16F" : "#FF5C7A",
                    marginLeft: r.edge < 0 ? "auto" : undefined,
                  }}
                />
              </div>
              <span
                className={cn(
                  "text-xs font-mono font-semibold w-12 text-right",
                  getEdgeColor(r.edge)
                )}
              >
                {r.edge > 0 ? "+" : ""}{r.edge.toFixed(1)}%
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Speed Tab ────────────────────────────────────────────────────────────────

function SpeedTab({ runners }: { runners: Runner[] }) {
  const maxTs = Math.max(...runners.map((r) => r.ts));

  return (
    <div className="bg-bg-secondary rounded-xl border border-border/60 overflow-hidden">
      <div className="px-4 py-3 border-b border-border/40">
        <SectionHeader title="Speed Figures" subtitle="Official Rating vs Topspeed" accent />
      </div>
      <div className="p-4 space-y-4">
        {[...runners]
          .sort((a, b) => b.ts - a.ts)
          .map((r) => {
            const horse = HORSES.find((h) => h.id === r.id);
            const speeds = horse?.speedFigures ?? [];
            return (
              <div key={r.id} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-text-primary">{r.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-text-muted">OR {r.or}</span>
                    <span className="text-xs font-mono text-info font-semibold">TS {r.ts}</span>
                  </div>
                </div>
                {/* TS bar */}
                <div className="h-2 bg-surface-elevated rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(r.ts / maxTs) * 100}%`,
                      background: "#4DA3FF",
                    }}
                  />
                </div>
                {/* Speed figure dots */}
                {speeds.length > 0 && (
                  <div className="flex items-end gap-1 pt-1">
                    {speeds.map((s, i) => (
                      <div key={i} className="flex flex-col items-center gap-0.5">
                        <span className="text-[9px] text-text-muted font-mono">{s}</span>
                        <div
                          className="w-5 rounded-sm"
                          style={{
                            height: `${((s - 80) / (maxTs - 80)) * 32 + 4}px`,
                            background: i === speeds.length - 1 ? "#4DA3FF" : "#2B3B5E",
                          }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}

// ─── Form Tab ─────────────────────────────────────────────────────────────────

function FormTab({ runners }: { runners: Runner[] }) {
  return (
    <div className="space-y-4">
      {runners.map((r) => {
        const horse = HORSES.find((h) => h.id === r.id);
        const jockey = JOCKEYS.find((j) => j.id === r.jockeyId);
        const trainer = TRAINERS.find((t) => t.id === r.trainerId);

        return (
          <div
            key={r.id}
            className="bg-surface-card border border-border/60 rounded-xl overflow-hidden"
          >
            {/* Runner header */}
            <div className="px-4 py-3 border-b border-border/40 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-1.5 h-8 rounded-full flex-shrink-0"
                  style={{ background: paceColor(r.pace) }}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-text-primary">{r.name}</span>
                    <span className="text-[10px] text-text-muted">
                      Draw #{r.draw}
                    </span>
                    <Badge variant="outline" size="sm">
                      {r.weight}
                    </Badge>
                  </div>
                  <div className="text-[11px] text-text-muted mt-0.5">
                    {jockey?.name ?? "–"} · {trainer?.name ?? "–"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {horse && <FormChips formStr={horse.form} />}
              </div>
            </div>

            {/* Recent runs */}
            {horse?.recentRuns && horse.recentRuns.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px] text-[11px]">
                  <thead>
                    <tr className="border-b border-border/30 bg-surface-elevated/30">
                      {["Date", "Track", "Dist", "Going", "Pos", "OR", "TS", "Class", "Jockey"].map(
                        (h) => (
                          <th
                            key={h}
                            className="px-3 py-2 text-left text-[10px] font-semibold text-text-muted uppercase tracking-wide"
                          >
                            {h}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {horse.recentRuns.map((run, i) => (
                      <tr
                        key={i}
                        className="border-b border-border/20 hover:bg-surface-elevated/20 transition-colors"
                      >
                        <td className="px-3 py-2 text-text-muted">
                          {new Date(run.date).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                          })}
                        </td>
                        <td className="px-3 py-2 text-text-secondary">{run.track}</td>
                        <td className="px-3 py-2 font-mono text-text-secondary">{run.dist}</td>
                        <td className="px-3 py-2 text-text-secondary">{run.going}</td>
                        <td className="px-3 py-2">
                          <span
                            className={cn(
                              "inline-flex items-center justify-center w-5 h-5 rounded text-[10px] font-bold border",
                              posColor(run.pos)
                            )}
                          >
                            {run.pos}
                          </span>
                        </td>
                        <td className="px-3 py-2 font-mono text-text-secondary">{run.or}</td>
                        <td className="px-3 py-2 font-mono text-info">{run.ts}</td>
                        <td className="px-3 py-2">
                          <Badge variant={getClassBadgeVariant(run.class)} size="sm">
                            {run.class}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 text-text-secondary">{run.jockey}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-4 py-6 text-center text-text-muted text-sm italic">
                No recent runs recorded
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Overview Tab ─────────────────────────────────────────────────────────────

function OverviewTab({ runners }: { runners: Runner[] }) {
  return (
    <div className="space-y-5">
      <PaceMap runners={runners} />
      <RunnerTable runners={runners} />
    </div>
  );
}

// ─── Race Header ──────────────────────────────────────────────────────────────

function RaceHeader({ race }: { race: (typeof RACES_TODAY)[number] }) {
  const predColor =
    race.predictabilityScore >= 75
      ? "#24D16F"
      : race.predictabilityScore >= 55
      ? "#FFB547"
      : "#FF5C7A";

  return (
    <div
      className={cn(
        "bg-bg-secondary border-b-2 border-border/60",
        getTypeAccentClass(race.type)
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-3">
          <Link
            href="/races"
            className="flex items-center gap-1 text-xs text-text-muted hover:text-info transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            Today's Races
          </Link>
          <span className="text-text-muted/40">/</span>
          <span className="text-xs text-text-secondary">{race.name}</span>
        </div>

        {/* Title row */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <Badge variant={getTypeColor(race.type)} size="md">
                {race.type}
              </Badge>
              <Badge variant={getClassBadgeVariant(race.class)} size="md">
                {race.class}
              </Badge>
            </div>
            <h1 className="text-xl font-bold text-text-primary">{race.name}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-2">
              <div className="flex items-center gap-1.5 text-text-secondary">
                <Clock className="w-3.5 h-3.5 text-info" />
                <span className="text-sm font-mono font-semibold">{race.time}</span>
              </div>
              <div className="flex items-center gap-1 text-text-secondary">
                <MapPin className="w-3.5 h-3.5 text-text-muted" />
                <span className="text-sm">{race.track}</span>
              </div>
              <div className="flex items-center gap-1 text-text-secondary text-sm">
                <span className="text-text-muted">Dist:</span>
                <span className="font-mono">{race.distance}</span>
              </div>
              <div className="flex items-center gap-1 text-text-secondary text-sm">
                <span className="text-text-muted">Going:</span>
                <span>{race.going}</span>
              </div>
              <div className="flex items-center gap-1 text-text-secondary text-sm">
                <Users className="w-3.5 h-3.5 text-text-muted" />
                <span>{race.runners} runners</span>
              </div>
              <div className="flex items-center gap-1 text-text-secondary text-sm">
                <DollarSign className="w-3.5 h-3.5 text-text-muted" />
                <span className="font-mono">{race.purse}</span>
              </div>
            </div>
          </div>

          {/* Predictability widget */}
          <div className="bg-surface-card border border-border/60 rounded-xl px-4 py-3 text-center min-w-[120px]">
            <div className="text-[10px] text-text-muted uppercase tracking-wide mb-1">
              Predictability
            </div>
            <div
              className="text-2xl font-bold font-mono"
              style={{ color: predColor }}
            >
              {race.predictabilityScore}
            </div>
            <div className="w-full h-1 bg-surface-elevated rounded-full overflow-hidden mt-2">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${race.predictabilityScore}%`,
                  background: predColor,
                }}
              />
            </div>
            <div className="text-[9px] text-text-muted mt-1">
              Fav SR {race.historicFavStrikeRate}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "pacemap", label: "Pace Map" },
  { id: "form", label: "Form" },
  { id: "speed", label: "Speed" },
  { id: "odds", label: "Odds" },
  { id: "ai", label: "AI Verdict" },
];

export default function RaceDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "r1";
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const race = RACES_TODAY.find((r) => r.id === id) ?? RACES_TODAY[0];
  const runners = race.runners_list as Runner[];

  function renderLeftContent() {
    switch (activeTab) {
      case "overview":
        return <OverviewTab runners={runners} />;
      case "pacemap":
        return (
          <div className="space-y-5">
            <PaceMap runners={runners} />
          </div>
        );
      case "form":
        return <FormTab runners={runners} />;
      case "speed":
        return <SpeedTab runners={runners} />;
      case "odds":
        return <OddsTab runners={runners} />;
      case "ai":
        // On AI tab, left column shows the runner matrix for context
        return (
          <div className="space-y-5">
            <RunnerTable runners={runners} />
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Race header */}
      <RaceHeader race={race} />

      {/* Tab navigation */}
      <div className="bg-bg-secondary border-b border-border/60 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <TabSwitcher
            tabs={TABS}
            active={activeTab}
            onChange={(id) => setActiveTab(id as TabId)}
            variant="underline"
          />
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {runners.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-5xl mb-4">📊</div>
            <p className="text-text-secondary font-medium text-lg">
              No runners analysed yet
            </p>
            <p className="text-text-muted text-sm mt-1">
              Runner data will appear once the race card is declared.
            </p>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left column – 60% */}
            <div className="flex-1 lg:w-0 space-y-5">
              {renderLeftContent()}
            </div>

            {/* Right column – 40% */}
            <div className="lg:w-[38%] space-y-5">
              <ProbabilityCard runners={runners} />
              <VerdictCard runners={runners} />
              <RadarComparison runners={runners} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
