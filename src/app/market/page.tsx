"use client";

import React, { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend,
} from "recharts";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TabSwitcher } from "@/components/ui/TabSwitcher";
import { ODDS_MOVEMENT, RACES_TODAY, BETTING_SIGNALS } from "@/lib/mockData";
import { cn, formatPercent } from "@/lib/utils";
import {
  TrendingDown,
  TrendingUp,
  Zap,
  BarChart2,
  Activity,
  AlertTriangle,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface HorseRow {
  name: string;
  currentOdds: number;
  openingOdds: number;
  movement: "steamer" | "drifter" | "stable";
  movementPct: number;
  bet365: number;
  william: number;
  paddy: number;
  exchange: number;
  gap: number;
  fairOdds: number;
  edge: number;
  race: string;
  track: string;
}

interface ScatterPoint {
  name: string;
  x: number;
  y: number;
  edge: number;
}

// ─── Mock data extensions ─────────────────────────────────────────────────────

const LIVE_ODDS_BOARD: HorseRow[] = [
  { name: "Thunder Bolt",     currentOdds: 3.50, openingOdds: 4.20, movement: "steamer", movementPct: -16.7, bet365: 3.50, william: 3.40, paddy: 3.60, exchange: 3.70, gap: 5.7,  fairOdds: 2.60, edge: 34.6,  race: "Craven Stakes",      track: "Newmarket"  },
  { name: "Desert Rose",      currentOdds: 4.50, openingOdds: 4.00, movement: "drifter", movementPct:  12.5, bet365: 4.50, william: 4.60, paddy: 4.40, exchange: 4.80, gap: 8.9,  fairOdds: 3.20, edge: 40.6,  race: "Windsor Forest",     track: "Ascot"      },
  { name: "Iron Duke",        currentOdds: 2.90, openingOdds: 3.40, movement: "steamer", movementPct: -14.7, bet365: 2.90, william: 2.80, paddy: 3.00, exchange: 3.10, gap: 10.7, fairOdds: 2.40, edge: 20.8,  race: "Champion Hurdle",    track: "Cheltenham" },
  { name: "Velocity Star",    currentOdds: 5.40, openingOdds: 5.40, movement: "stable",  movementPct:   0.0, bet365: 5.40, william: 5.50, paddy: 5.30, exchange: 5.60, gap: 5.7,  fairOdds: 5.40, edge:  0.0,  race: "Craven Stakes",      track: "Newmarket"  },
  { name: "Stellar Wind",     currentOdds: 3.80, openingOdds: 5.20, movement: "steamer", movementPct: -26.9, bet365: 3.80, william: 3.70, paddy: 4.00, exchange: 3.60, gap: 11.1, fairOdds: 5.30, edge: -28.3, race: "Craven Stakes",      track: "Newmarket"  },
  { name: "Midnight Express", currentOdds: 9.00, openingOdds: 7.50, movement: "drifter", movementPct:  20.0, bet365: 9.00, william: 9.50, paddy: 8.50, exchange: 9.80, gap: 15.3, fairOdds: 8.00, edge:  12.5, race: "Champion Hurdle",    track: "Cheltenham" },
  { name: "Night Rider",      currentOdds: 4.20, openingOdds: 5.00, movement: "steamer", movementPct: -16.0, bet365: 4.20, william: 4.00, paddy: 4.40, exchange: 4.10, gap: 9.8,  fairOdds: 5.00, edge: -16.0, race: "Goodwood Cup",       track: "Goodwood"   },
  { name: "Monsoon Fury",     currentOdds: 6.00, openingOdds: 6.50, movement: "steamer", movementPct:  -7.7, bet365: 6.00, william: 5.80, paddy: 6.20, exchange: 6.40, gap: 10.3, fairOdds: 4.80, edge:  25.0, race: "Yorkshire Cup",      track: "York"       },
];

const SCATTER_DATA: ScatterPoint[] = [
  { name: "Thunder Bolt",     x: 2.60, y: 3.50, edge:  34.6 },
  { name: "Desert Rose",      x: 3.20, y: 4.50, edge:  40.6 },
  { name: "Iron Duke",        x: 2.40, y: 2.90, edge:  20.8 },
  { name: "Velocity Star",    x: 5.40, y: 5.40, edge:   0.0 },
  { name: "Stellar Wind",     x: 5.30, y: 3.80, edge: -28.3 },
  { name: "Midnight Express", x: 8.00, y: 9.00, edge:  12.5 },
  { name: "Night Rider",      x: 5.00, y: 4.20, edge: -16.0 },
  { name: "Monsoon Fury",     x: 4.80, y: 6.00, edge:  25.0 },
];

// Reference line for fair value: y = x
const REF_LINE_DATA = Array.from({ length: 20 }, (_, i) => ({
  x: 1.5 + i * 0.5,
  y: 1.5 + i * 0.5,
}));

const MISPRICE_TABLE = LIVE_ODDS_BOARD.filter(
  (h) => Math.abs(h.edge) > 10
).sort((a, b) => Math.abs(b.edge) - Math.abs(a.edge));

const EDGE_LEADERBOARD = [...LIVE_ODDS_BOARD]
  .filter((h) => h.edge > 0)
  .sort((a, b) => b.edge - a.edge)
  .slice(0, 5);

// Merged odds movement timeseries
const ODDS_SERIES = (() => {
  const times = ["09:00", "10:00", "11:00", "12:00", "12:15", "12:25"];
  return times.map((time) => ({
    time,
    "Thunder Bolt":     ODDS_MOVEMENT.h1.find((d) => d.time === time)?.odds,
    "Iron Duke":        ODDS_MOVEMENT.h3.find((d) => d.time === time)?.odds,
    "Desert Rose":      ODDS_MOVEMENT.h2.find((d) => d.time === time)?.odds,
  }));
})();

// ─── Sub-components ───────────────────────────────────────────────────────────

function MovementBadge({ movement, pct }: { movement: HorseRow["movement"]; pct: number }) {
  if (movement === "steamer") {
    return (
      <Badge variant="positive" size="sm">
        <TrendingDown className="w-2.5 h-2.5" />
        Steamer
      </Badge>
    );
  }
  if (movement === "drifter") {
    return (
      <Badge variant="negative" size="sm">
        <TrendingUp className="w-2.5 h-2.5" />
        Drifter
      </Badge>
    );
  }
  return <Badge variant="muted" size="sm">Stable</Badge>;
}

function OddsCell({ value, best }: { value: number; best: number }) {
  const isBest = value === best;
  return (
    <span
      className={cn(
        "font-mono text-xs px-1.5 py-0.5 rounded",
        isBest
          ? "bg-positive/15 text-positive font-semibold"
          : "text-text-secondary"
      )}
    >
      {value.toFixed(2)}
    </span>
  );
}

interface CustomScatterDotProps {
  cx?: number;
  cy?: number;
  payload?: ScatterPoint;
}

function CustomScatterDot({ cx = 0, cy = 0, payload }: CustomScatterDotProps) {
  if (!payload) return null;
  const { edge } = payload;
  const color =
    edge >= 15 ? "#24D16F" : edge >= 0 ? "#FFB547" : "#FF5C7A";
  return (
    <g>
      <circle cx={cx} cy={cy} r={6} fill={color} fillOpacity={0.7} stroke={color} strokeWidth={1.5} />
      <circle cx={cx} cy={cy} r={10} fill={color} fillOpacity={0.1} />
    </g>
  );
}

function ScatterTooltipContent({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ScatterPoint }>;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-surface-elevated border border-border rounded-lg p-3 text-xs shadow-xl">
      <p className="text-text-primary font-semibold mb-1">{d.name}</p>
      <p className="text-text-muted">Fair odds: <span className="text-info font-mono">{d.x.toFixed(2)}</span></p>
      <p className="text-text-muted">Market odds: <span className="text-warning font-mono">{d.y.toFixed(2)}</span></p>
      <p className={cn("font-semibold mt-1", d.edge >= 0 ? "text-positive" : "text-negative")}>
        Edge: {d.edge >= 0 ? "+" : ""}{d.edge.toFixed(1)}%
      </p>
    </div>
  );
}

function MarketConfidenceMeter({ value }: { value: number }) {
  const color = value >= 70 ? "#24D16F" : value >= 40 ? "#FFB547" : "#FF5C7A";
  const label = value >= 70 ? "High" : value >= 40 ? "Moderate" : "Low";
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-text-muted">Low Confidence</span>
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-sm" style={{ color }}>{value}%</span>
          <Badge variant={value >= 70 ? "positive" : value >= 40 ? "warning" : "negative"} size="sm">
            {label}
          </Badge>
        </div>
        <span className="text-text-muted">High Confidence</span>
      </div>
      {/* Track */}
      <div className="relative h-4 bg-surface-elevated rounded-full overflow-hidden border border-border/60">
        {/* Gradient fill */}
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-700"
          style={{
            width: `${value}%`,
            background: `linear-gradient(90deg, #FF5C7A 0%, #FFB547 40%, #24D16F 100%)`,
            clipPath: "inset(0)",
          }}
        />
        {/* Tick marks */}
        {[25, 50, 75].map((tick) => (
          <div
            key={tick}
            className="absolute top-0 bottom-0 w-px bg-bg-secondary/60"
            style={{ left: `${tick}%` }}
          />
        ))}
        {/* Needle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white/90 shadow-lg transition-all duration-700"
          style={{ left: `${value}%` }}
        />
      </div>
      {/* Tick labels */}
      <div className="flex justify-between text-[10px] text-text-muted">
        <span>0</span><span>25</span><span>50</span><span>75</span><span>100</span>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function MarketPage() {
  const [activeRaceTab, setActiveRaceTab] = useState("r1");

  const steamers = LIVE_ODDS_BOARD.filter((h) => h.movement === "steamer").sort(
    (a, b) => a.movementPct - b.movementPct
  );
  const drifters = LIVE_ODDS_BOARD.filter((h) => h.movement === "drifter").sort(
    (a, b) => b.movementPct - a.movementPct
  );

  const raceTabs = [
    { id: "r1", label: "12:30 NMK" },
    { id: "r2", label: "13:05 CHE" },
    { id: "r3", label: "14:20 ASC" },
  ];

  // Market confidence: derived from average edge signal strength
  const marketConfidence = 68;

  const bestOdds = (row: HorseRow) =>
    Math.max(row.bet365, row.william, row.paddy);

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary p-6 space-y-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-info" />
            Betting Market Workstation
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            Live odds analysis · {new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} GMT · 6 races today
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs bg-positive/10 text-positive border border-positive/20 rounded px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-positive animate-pulse" />
            LIVE
          </span>
          <span className="text-xs text-text-muted bg-surface-card border border-border px-2.5 py-1 rounded">
            Last refresh: 12:28:34
          </span>
        </div>
      </div>

      {/* ── Row 1: Live Odds Board ── */}
      <section className="bg-surface-card border border-border/60 rounded-xl overflow-hidden">
        <div className="px-4 pt-4 pb-3 border-b border-border/40">
          <SectionHeader
            title="Live Odds Board"
            subtitle="Real-time bookmaker comparison with best-price highlight"
            accent
            actions={
              <TabSwitcher
                tabs={raceTabs}
                active={activeRaceTab}
                onChange={setActiveRaceTab}
                variant="buttons"
              />
            }
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border/40">
                {["Horse", "Current", "Opening", "Movement", "Bet365", "William H.", "Paddy P.", "Exchange", "Gap", "Edge"].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-4 py-2.5 text-left text-[10px] font-semibold text-text-muted uppercase tracking-wider whitespace-nowrap"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {LIVE_ODDS_BOARD.map((row, i) => {
                const best = bestOdds(row);
                const edgeColor =
                  row.edge >= 15
                    ? "text-positive"
                    : row.edge >= 0
                    ? "text-warning"
                    : "text-negative";
                return (
                  <tr
                    key={row.name}
                    className={cn(
                      "border-b border-border/20 transition-colors hover:bg-surface-elevated/40",
                      i % 2 === 0 ? "bg-transparent" : "bg-surface-card/40"
                    )}
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-text-primary">{row.name}</div>
                      <div className="text-text-muted text-[10px]">{row.track} · {row.race}</div>
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-text-primary">
                      {row.currentOdds.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 font-mono text-text-muted">
                      {row.openingOdds.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <MovementBadge movement={row.movement} pct={row.movementPct} />
                        <span
                          className={cn(
                            "font-mono text-[10px]",
                            row.movementPct < 0 ? "text-positive" : row.movementPct > 0 ? "text-negative" : "text-text-muted"
                          )}
                        >
                          {row.movementPct > 0 ? "+" : ""}
                          {row.movementPct.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <OddsCell value={row.bet365} best={best} />
                    </td>
                    <td className="px-4 py-3">
                      <OddsCell value={row.william} best={best} />
                    </td>
                    <td className="px-4 py-3">
                      <OddsCell value={row.paddy} best={best} />
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-info font-semibold">
                        {row.exchange.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-text-muted">
                      {row.gap.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("font-mono font-bold text-xs", edgeColor)}>
                        {row.edge >= 0 ? "+" : ""}
                        {row.edge.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Row 2: Odds Movement Chart + Market Confidence ── */}
      <div className="grid grid-cols-3 gap-5">
        {/* Odds Movement LineChart – 2/3 width */}
        <section className="col-span-2 bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader
            title="Odds Movement — Feature Race"
            subtitle="Cheltenham Champion Hurdle · top 3 horses · 09:00–12:25"
            accent
            actions={
              <Badge variant="info" size="sm">
                <Activity className="w-2.5 h-2.5" />
                Live
              </Badge>
            }
          />
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ODDS_SERIES} margin={{ top: 4, right: 16, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E" strokeOpacity={0.5} />
                <XAxis
                  dataKey="time"
                  tick={{ fill: "#73819E", fontSize: 10 }}
                  axisLine={{ stroke: "#2B3B5E" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#73819E", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  domain={["auto", "auto"]}
                  tickFormatter={(v) => v.toFixed(1)}
                />
                <Tooltip
                  contentStyle={{
                    background: "#22314F",
                    border: "1px solid #2B3B5E",
                    borderRadius: 8,
                    fontSize: 11,
                    color: "#F5F7FB",
                  }}
                  formatter={(value: unknown) => {
                    const v = typeof value === "number" ? value.toFixed(2) : String(value);
                    return [v, ""] as [string, string];
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 10, color: "#A9B4CC", paddingTop: 8 }}
                />
                <Line
                  type="monotone"
                  dataKey="Thunder Bolt"
                  stroke="#24D16F"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#24D16F" }}
                  activeDot={{ r: 5 }}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="Iron Duke"
                  stroke="#4DA3FF"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#4DA3FF" }}
                  activeDot={{ r: 5 }}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="Desert Rose"
                  stroke="#FFB547"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#FFB547" }}
                  activeDot={{ r: 5 }}
                  strokeDasharray="4 2"
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Market Confidence + mini stats – 1/3 width */}
        <section className="bg-surface-card border border-border/60 rounded-xl p-4 flex flex-col gap-4">
          <SectionHeader title="Market Confidence Meter" accent />
          <MarketConfidenceMeter value={marketConfidence} />

          <div className="border-t border-border/40 pt-3 space-y-2">
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-semibold">
              Market Signals
            </p>
            {[
              { label: "Money flow", value: "Bearish on fav", color: "text-negative" },
              { label: "Sharp money", value: "Thunder Bolt", color: "text-positive" },
              { label: "Steam moves", value: "3 today", color: "text-warning" },
              { label: "Drift alerts", value: "2 today", color: "text-text-secondary" },
              { label: "Avg bookmaker gap", value: "9.5%", color: "text-info" },
            ].map((sig) => (
              <div key={sig.label} className="flex items-center justify-between text-xs">
                <span className="text-text-muted">{sig.label}</span>
                <span className={cn("font-semibold font-mono", sig.color)}>{sig.value}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ── Row 3: Steamers/Drifters Panel ── */}
      <div className="grid grid-cols-2 gap-5">
        {/* Steamers */}
        <section className="bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader
            title="Steamers"
            subtitle="Horses shortening in price"
            accent
            actions={
              <Badge variant="positive" size="sm">
                <TrendingDown className="w-2.5 h-2.5" />
                {steamers.length} moves
              </Badge>
            }
          />
          <div className="mt-3 space-y-2">
            {steamers.map((h) => (
              <div
                key={h.name}
                className="flex items-center justify-between p-2.5 rounded-lg bg-surface-elevated/60 border border-border/30 hover:border-positive/30 transition-colors"
              >
                <div>
                  <p className="text-xs font-semibold text-text-primary">{h.name}</p>
                  <p className="text-[10px] text-text-muted">{h.track} · {h.race}</p>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-mono text-text-muted">
                    {h.openingOdds.toFixed(2)} <span className="text-positive">→</span> {h.currentOdds.toFixed(2)}
                  </span>
                  <div className="flex items-center gap-0.5 text-positive font-semibold font-mono">
                    <ChevronDown className="w-3 h-3" />
                    {Math.abs(h.movementPct).toFixed(1)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Drifters */}
        <section className="bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader
            title="Drifters"
            subtitle="Horses lengthening in price"
            accent
            actions={
              <Badge variant="negative" size="sm">
                <TrendingUp className="w-2.5 h-2.5" />
                {drifters.length} moves
              </Badge>
            }
          />
          <div className="mt-3 space-y-2">
            {drifters.map((h) => (
              <div
                key={h.name}
                className="flex items-center justify-between p-2.5 rounded-lg bg-surface-elevated/60 border border-border/30 hover:border-negative/30 transition-colors"
              >
                <div>
                  <p className="text-xs font-semibold text-text-primary">{h.name}</p>
                  <p className="text-[10px] text-text-muted">{h.track} · {h.race}</p>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-mono text-text-muted">
                    {h.openingOdds.toFixed(2)} <span className="text-negative">→</span> {h.currentOdds.toFixed(2)}
                  </span>
                  <div className="flex items-center gap-0.5 text-negative font-semibold font-mono">
                    <ChevronUp className="w-3 h-3" />
                    +{h.movementPct.toFixed(1)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ── Row 4: Scatter Plot + Mispricing Table ── */}
      <div className="grid grid-cols-5 gap-5">
        {/* Scatter – 3/5 width */}
        <section className="col-span-3 bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader
            title="Fair Value vs Market Odds"
            subtitle="Points below diagonal = value bets · above diagonal = overpriced"
            accent
          />
          <div className="mt-3 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 8, right: 24, bottom: 24, left: -4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E" strokeOpacity={0.4} />
                <XAxis
                  type="number"
                  dataKey="x"
                  name="Fair Odds"
                  domain={[1.5, 11]}
                  tick={{ fill: "#73819E", fontSize: 10 }}
                  axisLine={{ stroke: "#2B3B5E" }}
                  tickLine={false}
                  label={{ value: "Fair Odds", position: "insideBottom", offset: -12, fill: "#73819E", fontSize: 10 }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  name="Market Odds"
                  domain={[1.5, 11]}
                  tick={{ fill: "#73819E", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  label={{ value: "Market Odds", angle: -90, position: "insideLeft", offset: 12, fill: "#73819E", fontSize: 10 }}
                />
                <Tooltip content={<ScatterTooltipContent />} />
                {/* Fair value reference line y=x rendered as a Scatter with line */}
                <Scatter
                  name="Fair Value Line"
                  data={REF_LINE_DATA}
                  fill="none"
                  line={{ stroke: "#4DA3FF", strokeDasharray: "5 3", strokeWidth: 1.5 }}
                  shape={() => null}
                  legendType="none"
                />
                <Scatter
                  name="Horses"
                  data={SCATTER_DATA}
                  shape={(props: CustomScatterDotProps) => <CustomScatterDot {...props} />}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-4 mt-2 justify-center text-[10px] text-text-muted">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-positive inline-block" /> Value (&gt;15% edge)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-warning inline-block" /> Marginal (0–15%)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-negative inline-block" /> Overpriced</span>
            <span className="flex items-center gap-1.5 border-t-0"><span className="text-info">- - -</span> Fair value line</span>
          </div>
        </section>

        {/* Mispricing Table – 2/5 width */}
        <section className="col-span-2 bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader
            title="Mispricing Alerts"
            subtitle="|Edge| &gt; 10% · sorted by magnitude"
            accent
            actions={
              <Badge variant="warning" size="sm">
                <AlertTriangle className="w-2.5 h-2.5" />
                {MISPRICE_TABLE.length} found
              </Badge>
            }
          />
          <div className="mt-3 space-y-2">
            {MISPRICE_TABLE.map((h) => {
              const isValue = h.edge > 0;
              return (
                <div
                  key={h.name}
                  className={cn(
                    "p-2.5 rounded-lg border transition-colors",
                    isValue
                      ? "bg-positive/5 border-positive/20"
                      : "bg-negative/5 border-negative/20"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-text-primary">{h.name}</span>
                    <span
                      className={cn(
                        "font-mono text-xs font-bold",
                        isValue ? "text-positive" : "text-negative"
                      )}
                    >
                      {isValue ? "+" : ""}
                      {h.edge.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-1 text-[10px] text-text-muted">
                    <span>{h.track}</span>
                    <span>
                      Fair{" "}
                      <span className="font-mono text-info">{h.fairOdds.toFixed(2)}</span>
                      {" vs "}
                      Mkt{" "}
                      <span className="font-mono text-warning">{h.currentOdds.toFixed(2)}</span>
                    </span>
                  </div>
                  {/* Mini edge bar */}
                  <div className="mt-1.5 h-1 bg-surface-elevated rounded-full overflow-hidden">
                    <div
                      className={cn("h-full rounded-full", isValue ? "bg-positive" : "bg-negative")}
                      style={{ width: `${Math.min(Math.abs(h.edge), 50) * 2}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* ── Row 5: Edge Leaderboard ── */}
      <section className="bg-surface-card border border-border/60 rounded-xl p-4">
        <SectionHeader
          title="Edge Leaderboard"
          subtitle="Top 5 value opportunities today · ranked by expected edge"
          accent
          actions={
            <Badge variant="gold" size="sm">
              <Zap className="w-2.5 h-2.5" />
              Today&apos;s Best Plays
            </Badge>
          }
        />
        <div className="mt-4 grid grid-cols-5 gap-3">
          {EDGE_LEADERBOARD.map((h, rank) => (
            <div
              key={h.name}
              className={cn(
                "relative p-3 rounded-xl border transition-all hover:scale-[1.02]",
                rank === 0
                  ? "bg-gold/5 border-gold/30"
                  : "bg-surface-elevated/60 border-border/40"
              )}
            >
              {/* Rank badge */}
              <div
                className={cn(
                  "absolute -top-2 -left-2 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border",
                  rank === 0
                    ? "bg-gold text-bg-primary border-gold/50"
                    : rank === 1
                    ? "bg-surface-elevated text-text-secondary border-border"
                    : "bg-surface-elevated text-text-muted border-border/60"
                )}
              >
                {rank + 1}
              </div>

              <p className="text-xs font-bold text-text-primary mt-1 leading-tight">{h.name}</p>
              <p className="text-[10px] text-text-muted">{h.race}</p>

              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-text-muted">Edge</span>
                  <span className="text-positive font-mono font-bold">+{h.edge.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-text-muted">Fair</span>
                  <span className="text-info font-mono">{h.fairOdds.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-text-muted">Market</span>
                  <span className="text-warning font-mono">{h.currentOdds.toFixed(2)}</span>
                </div>
              </div>

              {/* Edge bar */}
              <div className="mt-2 h-1 bg-surface-card rounded-full overflow-hidden">
                <div
                  className="h-full bg-positive rounded-full"
                  style={{ width: `${Math.min(h.edge, 50) * 2}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
