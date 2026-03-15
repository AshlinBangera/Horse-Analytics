"use client";

import React, { useState, useMemo, useCallback } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MONTE_CARLO_DATA } from "@/lib/mockData";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";
import {
  FlaskConical,
  Play,
  RotateCcw,
  Zap,
  TrendingUp,
  TrendingDown,
  Info,
  ChevronRight,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SimParams {
  pace: number;           // 0–100 (Slow→Fast)
  going: number;          // 0–100 (Firm→Heavy)
  marketDrift: number;    // -20 to +20 %
  fieldSize: number;      // 6|8|10|12|14|16
  iterations: number;     // 1000|5000|10000
}

interface ScenarioResult {
  label: string;
  variant: "base" | "optimistic" | "pessimistic";
  expectedBankroll: number;
  winRate: number;
  roi: number;
  maxDrawdown: number;
  color: string;
}

interface SensitivityBar {
  variable: string;
  impact: number;   // 0–100
  direction: "positive" | "negative" | "neutral";
}

interface AssumptionCard {
  title: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
  accentColor: string;
}

// ─── Constants / Presets ──────────────────────────────────────────────────────

const FIELD_SIZES = [6, 8, 10, 12, 14, 16] as const;
const ITERATION_OPTIONS = [1000, 5000, 10000] as const;

const DEFAULT_PARAMS: SimParams = {
  pace: 50,
  going: 30,
  marketDrift: 0,
  fieldSize: 10,
  iterations: 5000,
};

const PRESETS: Array<{ label: string; emoji: string; params: Partial<SimParams>; description: string }> = [
  {
    label: "Mudlark Scenario",
    emoji: "🌧",
    params: { pace: 20, going: 90, marketDrift: 5, fieldSize: 12 },
    description: "Heavy ground favours hold-up horses · front-runners at risk",
  },
  {
    label: "Front-Runner Festival",
    emoji: "⚡",
    params: { pace: 85, going: 20, marketDrift: -8, fieldSize: 8 },
    description: "Fast pace on firm ground · leaders dominate · steamers abound",
  },
  {
    label: "Shock Result",
    emoji: "💥",
    params: { pace: 50, going: 50, marketDrift: 15, fieldSize: 16 },
    description: "Large field · market uncertainty · longshot territory",
  },
  {
    label: "Value Play",
    emoji: "🎯",
    params: { pace: 40, going: 35, marketDrift: -5, fieldSize: 8, iterations: 10000 },
    description: "Tight field · model edge maximal · high-confidence plays",
  },
];

// ─── Derived computations ─────────────────────────────────────────────────────

function computeScenarios(params: SimParams): ScenarioResult[] {
  const paceBonus = (params.pace - 50) / 500;           // ±0.1
  const goingPenalty = (params.going - 50) / 500;       // ±0.1
  const driftAdj = params.marketDrift / 200;             // ±0.1
  const fieldAdj = (10 - params.fieldSize) / 100;       // smaller field = slightly better

  const baseROI = 21.9 + paceBonus * 10 - goingPenalty * 8 - driftAdj * 15 + fieldAdj * 5;
  const baseWinRate = 34.6 + paceBonus * 5 - goingPenalty * 4;
  const baseDD = -12.4 + goingPenalty * 5 + driftAdj * 8;
  const baseBankroll = 10000 * (1 + baseROI / 100);

  return [
    {
      label: "Base Case",
      variant: "base",
      expectedBankroll: Math.round(baseBankroll),
      winRate: parseFloat(Math.max(20, Math.min(55, baseWinRate)).toFixed(1)),
      roi: parseFloat(baseROI.toFixed(1)),
      maxDrawdown: parseFloat(Math.min(-4, baseDD).toFixed(1)),
      color: "#4DA3FF",
    },
    {
      label: "Optimistic",
      variant: "optimistic",
      expectedBankroll: Math.round(baseBankroll * 1.28),
      winRate: parseFloat(Math.max(20, Math.min(60, baseWinRate + 7)).toFixed(1)),
      roi: parseFloat((baseROI * 1.45).toFixed(1)),
      maxDrawdown: parseFloat(Math.max(-20, baseDD * 0.6).toFixed(1)),
      color: "#24D16F",
    },
    {
      label: "Pessimistic",
      variant: "pessimistic",
      expectedBankroll: Math.round(baseBankroll * 0.74),
      winRate: parseFloat(Math.max(15, baseWinRate - 9).toFixed(1)),
      roi: parseFloat((baseROI * 0.5).toFixed(1)),
      maxDrawdown: parseFloat(Math.min(-5, baseDD * 1.7).toFixed(1)),
      color: "#FF5C7A",
    },
  ];
}

function computeSensitivity(params: SimParams): SensitivityBar[] {
  // Sensitivity is % change in expected bankroll per unit change in each variable
  const bars: SensitivityBar[] = [
    {
      variable: "Market Drift",
      impact: Math.min(100, 35 + Math.abs(params.marketDrift) * 2.5),
      direction: params.marketDrift > 0 ? "negative" : "positive",
    },
    {
      variable: "Pace Scenario",
      impact: Math.min(100, 28 + Math.abs(params.pace - 50) * 0.8),
      direction: params.pace > 60 ? "positive" : "negative",
    },
    {
      variable: "Going Conditions",
      impact: Math.min(100, 22 + Math.abs(params.going - 50) * 0.7),
      direction: params.going < 40 ? "positive" : "negative",
    },
    {
      variable: "Field Size",
      impact: Math.min(100, 18 + (16 - params.fieldSize) * 2),
      direction: params.fieldSize <= 10 ? "positive" : "negative",
    },
    {
      variable: "Strike Rate",
      impact: 72,
      direction: "positive" as const,
    },
    {
      variable: "Odds Accuracy",
      impact: 65,
      direction: "positive" as const,
    },
    {
      variable: "Staking Method",
      impact: 44,
      direction: "neutral" as const,
    },
  ];
  return bars.sort((a, b) => b.impact - a.impact);
}

// Adjust Monte Carlo bands based on params
function adjustMonteCarlo(params: SimParams) {
  const spreadMult = 0.5 + params.going / 100 + Math.abs(params.marketDrift) / 40;
  const driftMult = 1 + params.marketDrift / 100;
  return MONTE_CARLO_DATA.map((d) => ({
    day: d.day,
    median: Math.round(d.median * driftMult),
    p10: Math.round(d.p10 * driftMult * (2 - spreadMult * 0.5)),
    p90: Math.round(d.p90 * driftMult * (1 + spreadMult * 0.15)),
    p5:  Math.round(d.p5  * driftMult * (2 - spreadMult * 0.7)),
    p95: Math.round(d.p95 * driftMult * (1 + spreadMult * 0.25)),
  }));
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface SliderRowProps {
  label: string;
  leftLabel: string;
  rightLabel: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  displayValue?: string;
  accentColor?: string;
}

function SliderRow({
  label, leftLabel, rightLabel, value, min, max, step = 1,
  onChange, displayValue, accentColor = "#4DA3FF",
}: SliderRowProps) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-text-primary">{label}</label>
        <span className="text-xs font-mono font-bold" style={{ color: accentColor }}>
          {displayValue ?? value}
        </span>
      </div>
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-surface-elevated"
          style={{
            background: `linear-gradient(to right, ${accentColor} 0%, ${accentColor} ${pct}%, #22314F ${pct}%, #22314F 100%)`,
          }}
        />
      </div>
      <div className="flex justify-between text-[9px] text-text-muted">
        <span>{leftLabel}</span>
        <span>{rightLabel}</span>
      </div>
    </div>
  );
}

function ScenarioCard({ scenario }: { scenario: ScenarioResult }) {
  const isBase = scenario.variant === "base";
  const isOpt = scenario.variant === "optimistic";
  return (
    <div
      className={cn(
        "p-4 rounded-xl border transition-all",
        isBase
          ? "bg-info/5 border-info/30"
          : isOpt
          ? "bg-positive/5 border-positive/30"
          : "bg-negative/5 border-negative/30"
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <Badge
          variant={isBase ? "info" : isOpt ? "positive" : "negative"}
          size="md"
        >
          {scenario.label}
        </Badge>
        {isOpt && <TrendingUp className="w-4 h-4 text-positive" />}
        {!isOpt && !isBase && <TrendingDown className="w-4 h-4 text-negative" />}
      </div>
      <div className="space-y-2.5">
        {[
          { label: "Expected Bankroll", value: formatCurrency(scenario.expectedBankroll), color: scenario.color },
          { label: "Win Rate",          value: `${scenario.winRate}%`,                    color: scenario.color },
          { label: "ROI",               value: `${scenario.roi >= 0 ? "+" : ""}${scenario.roi}%`, color: scenario.roi >= 0 ? "#24D16F" : "#FF5C7A" },
          { label: "Max Drawdown",      value: `${scenario.maxDrawdown}%`,                color: "#FF5C7A" },
        ].map((row) => (
          <div key={row.label} className="flex items-center justify-between">
            <span className="text-[11px] text-text-muted">{row.label}</span>
            <span className="font-mono text-xs font-bold" style={{ color: row.color }}>
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface MCTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function MCTooltip({ active, payload, label }: MCTooltipProps) {
  if (!active || !payload?.length) return null;
  const median = payload.find((p) => p.name === "median");
  const p5 = payload.find((p) => p.name === "p5");
  const p95 = payload.find((p) => p.name === "p95");
  return (
    <div className="bg-surface-elevated border border-border rounded-lg p-3 text-xs shadow-xl">
      <p className="text-text-muted mb-2 font-semibold">Day {label}</p>
      {p95 && <p className="text-text-muted">P95: <span className="text-positive font-mono">{formatCurrency(p95.value)}</span></p>}
      {median && <p className="text-text-primary font-bold">Median: <span className="font-mono text-info">{formatCurrency(median.value)}</span></p>}
      {p5 && <p className="text-text-muted">P5: <span className="text-negative font-mono">{formatCurrency(p5.value)}</span></p>}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function SimulationPage() {
  const [params, setParams] = useState<SimParams>(DEFAULT_PARAMS);
  const [isRunning, setIsRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const setParam = useCallback(<K extends keyof SimParams>(key: K, value: SimParams[K]) => {
    setParams((prev) => ({ ...prev, [key]: value }));
    setActivePreset(null);
  }, []);

  const applyPreset = useCallback((preset: (typeof PRESETS)[number]) => {
    setParams((prev) => ({ ...prev, ...preset.params }));
    setActivePreset(preset.label);
  }, []);

  const runSimulation = useCallback(() => {
    setIsRunning(true);
    setTimeout(() => {
      setIsRunning(false);
      setHasRun(true);
    }, 1200);
  }, []);

  const resetParams = useCallback(() => {
    setParams(DEFAULT_PARAMS);
    setActivePreset(null);
    setHasRun(false);
  }, []);

  const scenarios = useMemo(() => computeScenarios(params), [params]);
  const sensitivity = useMemo(() => computeSensitivity(params), [params]);
  const mcData = useMemo(() => adjustMonteCarlo(params), [params]);

  const goingLabel = (v: number) => {
    if (v <= 20) return "Firm";
    if (v <= 40) return "Good-to-Firm";
    if (v <= 60) return "Good";
    if (v <= 80) return "Good-to-Soft";
    return "Heavy";
  };

  const paceLabel = (v: number) => {
    if (v <= 20) return "Very Slow";
    if (v <= 40) return "Slow";
    if (v <= 60) return "Moderate";
    if (v <= 80) return "Fast";
    return "Very Fast";
  };

  const assumptions: AssumptionCard[] = [
    {
      title: "Strike Rate Assumption",
      value: `${(28 + (params.pace - 50) * 0.1 - (params.going - 50) * 0.08).toFixed(1)}%`,
      detail: `Baseline 28% · adjusted for ${paceLabel(params.pace).toLowerCase()} pace · ${goingLabel(params.going).toLowerCase()} going`,
      icon: <TrendingUp className="w-4 h-4" />,
      accentColor: "#24D16F",
    },
    {
      title: "Odds Accuracy",
      value: `±${(8.5 + Math.abs(params.marketDrift) * 0.3).toFixed(1)}%`,
      detail: `Market drift of ${params.marketDrift >= 0 ? "+" : ""}${params.marketDrift}% applied to fair value estimates`,
      icon: <Info className="w-4 h-4" />,
      accentColor: "#4DA3FF",
    },
    {
      title: "Staking Method",
      value: "Kelly ×0.25",
      detail: `Quarter-Kelly criterion · max 2.5% per bet · field size ${params.fieldSize} runners`,
      icon: <Zap className="w-4 h-4" />,
      accentColor: "#D9B65B",
    },
  ];

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary p-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-purple" />
            Simulation Lab
            <Badge variant="purple" size="md">What-If Engine</Badge>
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            Monte Carlo simulation · Scenario analysis · Sensitivity modelling
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasRun && (
            <Badge variant="positive" size="md">
              <span className="w-1.5 h-1.5 rounded-full bg-positive animate-pulse" />
              {params.iterations.toLocaleString()} iterations complete
            </Badge>
          )}
          <button
            onClick={resetParams}
            className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text-secondary border border-border/60 hover:border-border rounded-lg px-3 py-1.5 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
      </div>

      {/* ── Main layout: 35% controls | 65% results ── */}
      <div className="flex gap-5 items-start">
        {/* ────────────────── LEFT PANEL (35%) ────────────────── */}
        <div className="w-[35%] flex-shrink-0 space-y-4">

          {/* Preset scenarios */}
          <section className="bg-surface-card border border-border/60 rounded-xl p-4">
            <SectionHeader title="Scenario Presets" accent />
            <div className="mt-3 space-y-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => applyPreset(preset)}
                  className={cn(
                    "w-full text-left p-2.5 rounded-lg border transition-all text-xs",
                    activePreset === preset.label
                      ? "bg-purple/10 border-purple/40 text-text-primary"
                      : "bg-surface-elevated/50 border-border/40 text-text-secondary hover:border-border hover:bg-surface-elevated"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">
                      {preset.emoji} {preset.label}
                    </span>
                    <ChevronRight className={cn("w-3 h-3 transition-transform", activePreset === preset.label && "rotate-90 text-purple")} />
                  </div>
                  <p className="text-[10px] text-text-muted mt-0.5">{preset.description}</p>
                </button>
              ))}
            </div>
          </section>

          {/* Control sliders */}
          <section className="bg-surface-card border border-border/60 rounded-xl p-4 space-y-5">
            <SectionHeader title="Simulation Parameters" accent />

            <SliderRow
              label="Pace Scenario"
              leftLabel="Slow Pace"
              rightLabel="Fast Pace"
              value={params.pace}
              min={0}
              max={100}
              onChange={(v) => setParam("pace", v)}
              displayValue={paceLabel(params.pace)}
              accentColor="#FFB547"
            />

            <SliderRow
              label="Going Conditions"
              leftLabel="Firm"
              rightLabel="Heavy"
              value={params.going}
              min={0}
              max={100}
              onChange={(v) => setParam("going", v)}
              displayValue={goingLabel(params.going)}
              accentColor="#4DA3FF"
            />

            <SliderRow
              label="Market Drift"
              leftLabel="-20% tighter"
              rightLabel="+20% wider"
              value={params.marketDrift}
              min={-20}
              max={20}
              step={1}
              onChange={(v) => setParam("marketDrift", v)}
              displayValue={`${params.marketDrift >= 0 ? "+" : ""}${params.marketDrift}%`}
              accentColor={params.marketDrift > 0 ? "#FF5C7A" : params.marketDrift < 0 ? "#24D16F" : "#73819E"}
            />

            {/* Field Size selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-text-primary">Field Size</label>
                <span className="text-xs font-mono font-bold text-purple">{params.fieldSize} runners</span>
              </div>
              <div className="flex gap-1.5">
                {FIELD_SIZES.map((size) => (
                  <button
                    key={size}
                    onClick={() => setParam("fieldSize", size)}
                    className={cn(
                      "flex-1 py-1.5 rounded text-[11px] font-semibold transition-all border",
                      params.fieldSize === size
                        ? "bg-purple/20 border-purple/40 text-purple"
                        : "bg-surface-elevated border-border/40 text-text-muted hover:border-border hover:text-text-secondary"
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Iterations selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-text-primary">Monte Carlo Iterations</label>
                <span className="text-xs font-mono font-bold text-gold">{params.iterations.toLocaleString()}</span>
              </div>
              <div className="flex gap-1.5">
                {ITERATION_OPTIONS.map((iters) => (
                  <button
                    key={iters}
                    onClick={() => setParam("iterations", iters)}
                    className={cn(
                      "flex-1 py-1.5 rounded text-[11px] font-semibold transition-all border",
                      params.iterations === iters
                        ? "bg-gold/20 border-gold/40 text-gold"
                        : "bg-surface-elevated border-border/40 text-text-muted hover:border-border hover:text-text-secondary"
                    )}
                  >
                    {iters >= 1000 ? `${iters / 1000}k` : iters}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Run button */}
          <button
            onClick={runSimulation}
            disabled={isRunning}
            className={cn(
              "w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all",
              isRunning
                ? "opacity-70 cursor-not-allowed"
                : "hover:scale-[1.02] active:scale-[0.98]"
            )}
            style={{
              background: isRunning
                ? "#22314F"
                : "linear-gradient(135deg, #D9B65B 0%, #FFB547 50%, #D9B65B 100%)",
              color: "#0B1020",
              boxShadow: isRunning ? "none" : "0 4px 24px rgba(217,182,91,0.35)",
            }}
          >
            {isRunning ? (
              <>
                <span className="w-4 h-4 border-2 border-gold/40 border-t-gold rounded-full animate-spin" />
                Running {params.iterations.toLocaleString()} iterations…
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Run Simulation
              </>
            )}
          </button>

          {/* Assumption cards */}
          <div className="space-y-2">
            {assumptions.map((card) => (
              <div
                key={card.title}
                className="bg-surface-card border border-border/60 rounded-xl p-3"
                style={{ borderLeftColor: card.accentColor, borderLeftWidth: 3 }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] text-text-muted uppercase tracking-wider font-semibold">
                      {card.title}
                    </p>
                    <p className="text-sm font-mono font-bold mt-0.5" style={{ color: card.accentColor }}>
                      {card.value}
                    </p>
                    <p className="text-[10px] text-text-muted mt-1 leading-relaxed">{card.detail}</p>
                  </div>
                  <span style={{ color: card.accentColor }} className="opacity-70 mt-0.5">
                    {card.icon}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ────────────────── RIGHT PANEL (65%) ────────────────── */}
        <div className="flex-1 space-y-5">

          {/* Monte Carlo Confidence Bands */}
          <section className="bg-surface-card border border-border/60 rounded-xl p-4">
            <SectionHeader
              title="Monte Carlo Confidence Bands"
              subtitle={`${params.iterations.toLocaleString()} iterations · 30-day projection from £10,000 starting bankroll`}
              accent
              actions={
                <div className="flex items-center gap-3 text-[10px] text-text-muted">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-2 rounded-sm bg-positive/20 inline-block border border-positive/40" />
                    P5–P95
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-2 rounded-sm bg-info/20 inline-block border border-info/40" />
                    P10–P90
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-0.5 bg-info inline-block" />
                    Median
                  </span>
                </div>
              }
            />
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mcData} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
                  <defs>
                    {/* Outer band P5-P95 */}
                    <linearGradient id="bandOuter" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#24D16F" stopOpacity={0.12} />
                      <stop offset="100%" stopColor="#24D16F" stopOpacity={0.03} />
                    </linearGradient>
                    {/* Inner band P10-P90 */}
                    <linearGradient id="bandInner" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4DA3FF" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#4DA3FF" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E" strokeOpacity={0.4} />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: "#73819E", fontSize: 10 }}
                    axisLine={{ stroke: "#2B3B5E" }}
                    tickLine={false}
                    label={{ value: "Day", position: "insideBottom", offset: -4, fill: "#73819E", fontSize: 10 }}
                  />
                  <YAxis
                    tick={{ fill: "#73819E", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `£${(v / 1000).toFixed(1)}k`}
                    width={56}
                  />
                  <Tooltip content={<MCTooltip />} />
                  <ReferenceLine y={10000} stroke="#73819E" strokeDasharray="4 3" strokeWidth={1} />

                  {/* Outer band: P5 fill (bottom), then P95 layered on top */}
                  <Area
                    type="monotone"
                    dataKey="p5"
                    stroke="none"
                    fill="url(#bandOuter)"
                    fillOpacity={0.4}
                    legendType="none"
                    name="p5"
                  />
                  <Area
                    type="monotone"
                    dataKey="p95"
                    stroke="#24D16F"
                    strokeWidth={1}
                    strokeOpacity={0.5}
                    fill="url(#bandOuter)"
                    fillOpacity={0.2}
                    legendType="none"
                    name="p95"
                  />
                  {/* Inner band: P10 and P90 */}
                  <Area
                    type="monotone"
                    dataKey="p10"
                    stroke="none"
                    fill="url(#bandInner)"
                    fillOpacity={0.3}
                    legendType="none"
                    name="p10"
                  />
                  <Area
                    type="monotone"
                    dataKey="p90"
                    stroke="#4DA3FF"
                    strokeWidth={1}
                    strokeOpacity={0.6}
                    fill="url(#bandInner)"
                    fillOpacity={0.2}
                    legendType="none"
                    name="p90"
                  />
                  {/* Median line */}
                  <Area
                    type="monotone"
                    dataKey="median"
                    stroke="#4DA3FF"
                    strokeWidth={2.5}
                    fill="none"
                    dot={false}
                    name="median"
                    activeDot={{ r: 5, fill: "#4DA3FF", stroke: "#0B1020", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Scenario Comparison */}
          <section className="bg-surface-card border border-border/60 rounded-xl p-4">
            <SectionHeader
              title="Scenario Comparison"
              subtitle="Base · Optimistic · Pessimistic outcomes from current parameter set"
              accent
            />
            <div className="mt-4 grid grid-cols-3 gap-4">
              {scenarios.map((s) => (
                <ScenarioCard key={s.label} scenario={s} />
              ))}
            </div>
          </section>

          {/* Sensitivity Analysis */}
          <section className="bg-surface-card border border-border/60 rounded-xl p-4">
            <SectionHeader
              title="Sensitivity Analysis"
              subtitle="Variables ranked by impact on expected bankroll outcome"
              accent
            />
            <div className="mt-4 space-y-2.5">
              {sensitivity.map((s, i) => {
                const barColor =
                  s.direction === "positive"
                    ? "#24D16F"
                    : s.direction === "negative"
                    ? "#FF5C7A"
                    : "#73819E";
                return (
                  <div key={s.variable} className="flex items-center gap-3">
                    {/* Rank */}
                    <span className="text-[10px] text-text-muted w-3 text-right font-mono">{i + 1}</span>
                    {/* Label */}
                    <span className="text-xs text-text-secondary w-36 flex-shrink-0">{s.variable}</span>
                    {/* Bar */}
                    <div className="flex-1 h-4 bg-surface-elevated rounded-full overflow-hidden relative">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${s.impact}%`,
                          background: `linear-gradient(90deg, ${barColor}88 0%, ${barColor} 100%)`,
                        }}
                      />
                    </div>
                    {/* Value */}
                    <span className="text-[11px] font-mono font-semibold w-10 text-right" style={{ color: barColor }}>
                      {s.impact.toFixed(0)}%
                    </span>
                    {/* Direction indicator */}
                    <span className="w-4">
                      {s.direction === "positive" ? (
                        <TrendingUp className="w-3 h-3 text-positive" />
                      ) : s.direction === "negative" ? (
                        <TrendingDown className="w-3 h-3 text-negative" />
                      ) : null}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="text-[10px] text-text-muted mt-3 border-t border-border/40 pt-3">
              Impact score = % contribution to variance in expected bankroll across {params.iterations.toLocaleString()} simulations.
              Green = higher value increases expected outcome · Red = higher value reduces outcome.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
