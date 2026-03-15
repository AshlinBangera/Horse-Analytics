"use client";

import React, { useState } from "react";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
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
import { KpiCard } from "@/components/ui/KpiCard";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TabSwitcher } from "@/components/ui/TabSwitcher";
import {
  PORTFOLIO,
  EQUITY_CURVE,
  BET_HISTORY,
  CALENDAR_PNL,
  STRATEGY_PERF,
} from "@/lib/mockData";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Clock,
  Target,
  Award,
  BarChart2,
  Calendar,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface OpenBet {
  id: string;
  horse: string;
  race: string;
  track: string;
  time: string;
  stake: number;
  odds: number;
  potReturn: number;
  status: "pre-race" | "running" | "suspended";
  strategy: string;
}

// ─── Extended mock data ───────────────────────────────────────────────────────

const OPEN_BETS: OpenBet[] = [
  { id: "ob1", horse: "Thunder Bolt",     race: "Craven Stakes",      track: "Newmarket",  time: "12:30", stake: 120, odds: 3.50, potReturn: 420,  status: "pre-race",  strategy: "Value"  },
  { id: "ob2", horse: "Iron Duke",        race: "Champion Hurdle",    track: "Cheltenham", time: "13:05", stake: 200, odds: 2.90, potReturn: 580,  status: "pre-race",  strategy: "Strong" },
  { id: "ob3", horse: "Desert Rose",      race: "Windsor Forest",     track: "Ascot",      time: "14:20", stake: 80,  odds: 4.50, potReturn: 360,  status: "pre-race",  strategy: "Value"  },
  { id: "ob4", horse: "Monsoon Fury",     race: "Yorkshire Cup",      track: "York",       time: "16:30", stake: 60,  odds: 6.00, potReturn: 360,  status: "pre-race",  strategy: "E/W"    },
];

// Drawdown series computed from EQUITY_CURVE
const DRAWDOWN_SERIES = (() => {
  let peak = 0;
  return EQUITY_CURVE.map((pt) => {
    if (pt.value > peak) peak = pt.value;
    const dd = peak > 0 ? ((pt.value - peak) / peak) * 100 : 0;
    return { date: pt.date, drawdown: parseFloat(dd.toFixed(2)) };
  });
})();

// Calendar grid for March 2024 (5×7)
const MARCH_DAYS = (() => {
  // March 2024 starts on Friday (day 5 in 0=Sun grid)
  const startDow = 5; // Friday
  const days: Array<{ day: number | null; date: string | null; pnl: number | null }> = [];
  // Pad start
  for (let i = 0; i < startDow; i++) days.push({ day: null, date: null, pnl: null });
  for (let d = 1; d <= 31; d++) {
    const date = `2024-03-${String(d).padStart(2, "0")}`;
    days.push({ day: d, date, pnl: CALENDAR_PNL[date] ?? null });
  }
  // Pad end to complete weeks
  while (days.length % 7 !== 0) days.push({ day: null, date: null, pnl: null });
  return days;
})();

const WEEKS = (() => {
  const weeks = [];
  for (let i = 0; i < MARCH_DAYS.length; i += 7) {
    weeks.push(MARCH_DAYS.slice(i, i + 7));
  }
  return weeks;
})();

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusDot({ status }: { status: OpenBet["status"] }) {
  const map = {
    "pre-race":  "bg-warning",
    "running":   "bg-positive animate-pulse",
    "suspended": "bg-negative",
  };
  return <span className={cn("inline-block w-1.5 h-1.5 rounded-full", map[status])} />;
}

function StrategyBadge({ strategy }: { strategy: string }) {
  const map: Record<string, "positive" | "warning" | "gold" | "info" | "muted"> = {
    Value:  "positive",
    Strong: "gold",
    "E/W":  "info",
    Model:  "muted",
  };
  return <Badge variant={map[strategy] ?? "muted"} size="sm">{strategy}</Badge>;
}

function CalendarCell({ day, pnl }: { day: number | null; pnl: number | null }) {
  if (day === null) {
    return <div className="aspect-square rounded" />;
  }

  const isToday = day === 15;
  let bgColor = "bg-surface-elevated";
  let textColor = "text-text-muted";

  if (pnl !== null && pnl !== 0) {
    if (pnl > 200) {
      bgColor = "bg-positive/40";
      textColor = "text-positive";
    } else if (pnl > 0) {
      bgColor = "bg-positive/20";
      textColor = "text-positive";
    } else if (pnl < -50) {
      bgColor = "bg-negative/30";
      textColor = "text-negative";
    } else {
      bgColor = "bg-negative/15";
      textColor = "text-negative";
    }
  }

  return (
    <div
      className={cn(
        "aspect-square rounded flex flex-col items-center justify-center gap-0.5 transition-transform hover:scale-105 cursor-default",
        bgColor,
        isToday && "ring-1 ring-info"
      )}
      title={pnl !== null ? `P&L: ${formatCurrency(pnl)}` : "No bets"}
    >
      <span className={cn("text-[10px] font-semibold leading-none", textColor)}>{day}</span>
      {pnl !== null && pnl !== 0 && (
        <span className={cn("text-[8px] font-mono leading-none", textColor)}>
          {pnl > 0 ? "+" : ""}{pnl > 999 ? `${(pnl / 1000).toFixed(1)}k` : pnl}
        </span>
      )}
    </div>
  );
}

// Custom tooltip for equity curve
function EquityTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  const pnl = val - PORTFOLIO.startBankroll;
  return (
    <div className="bg-surface-elevated border border-border rounded-lg p-3 text-xs shadow-xl">
      <p className="text-text-muted mb-1">{label}</p>
      <p className="text-text-primary font-mono font-bold">{formatCurrency(val)}</p>
      <p className={cn("font-mono", pnl >= 0 ? "text-positive" : "text-negative")}>
        {pnl >= 0 ? "+" : ""}{formatCurrency(pnl)} from start
      </p>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function PortfolioPage() {
  const [betTab, setBetTab] = useState("settled");

  const totalProfit = PORTFOLIO.bankroll - PORTFOLIO.startBankroll;

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary p-6 space-y-6">
      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Wallet className="w-5 h-5 text-info" />
            Portfolio &amp; Bet Tracker
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            Season performance · Oct 2023 – Mar 2024 · 127 settled bets
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-[10px] text-text-muted uppercase tracking-wider">Total P&amp;L</p>
            <p className="text-lg font-bold font-mono text-positive">
              +{formatCurrency(totalProfit)}
            </p>
          </div>
          <div className="w-px h-10 bg-border/60" />
          <div className="text-right">
            <p className="text-[10px] text-text-muted uppercase tracking-wider">Started</p>
            <p className="text-sm font-mono text-text-secondary">{formatCurrency(PORTFOLIO.startBankroll)}</p>
          </div>
        </div>
      </div>

      {/* ── KPI Row ── */}
      <div className="grid grid-cols-7 gap-3">
        <KpiCard
          title="Bankroll"
          value={formatCurrency(PORTFOLIO.bankroll)}
          delta={parseFloat(((PORTFOLIO.bankroll - PORTFOLIO.startBankroll) / PORTFOLIO.startBankroll * 100).toFixed(1))}
          deltaLabel="from start"
          accent="positive"
          badge={{ label: "Live", variant: "positive" }}
        />
        <KpiCard
          title="Exposure"
          value={formatCurrency(PORTFOLIO.exposure)}
          accent="warning"
          badge={{ label: `${PORTFOLIO.openBets} bets`, variant: "warning" }}
          tooltip="Total staked on open positions"
        />
        <KpiCard
          title="Open Bets"
          value={PORTFOLIO.openBets}
          accent="info"
          badge={{ label: "Active", variant: "info" }}
        />
        <KpiCard
          title="ROI"
          value={`${PORTFOLIO.roi}%`}
          delta={2.4}
          deltaLabel="vs last month"
          accent="positive"
          sparklineData={[18, 19.2, 18.8, 20.1, 21.3, 21.9]}
        />
        <KpiCard
          title="Win Rate"
          value={`${PORTFOLIO.winRate}%`}
          accent="info"
          sparklineData={[31, 32, 33, 34, 34.2, 34.6]}
        />
        <KpiCard
          title="CLV"
          value={`+${PORTFOLIO.clv}%`}
          accent="gold"
          tooltip="Closing Line Value — measure of edge captured"
          badge={{ label: "Strong", variant: "gold" }}
        />
        <KpiCard
          title="Max Drawdown"
          value={`${PORTFOLIO.maxDrawdown}%`}
          accent="negative"
          delta={PORTFOLIO.currentDrawdown}
          deltaLabel="current"
        />
      </div>

      {/* ── Equity Curve ── */}
      <section className="bg-surface-card border border-border/60 rounded-xl p-4">
        <SectionHeader
          title="Equity Curve"
          subtitle="Bankroll over time · starting £8,200 · reference line at starting balance"
          accent
          actions={
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-info inline-block" /> Bankroll</span>
              <span className="flex items-center gap-1"><span className="w-3 h-px border-t border-dashed border-text-muted inline-block" /> Start</span>
            </div>
          }
        />
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={EQUITY_CURVE} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4DA3FF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4DA3FF" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E" strokeOpacity={0.5} />
              <XAxis
                dataKey="date"
                tick={{ fill: "#73819E", fontSize: 10 }}
                axisLine={{ stroke: "#2B3B5E" }}
                tickLine={false}
                interval={1}
              />
              <YAxis
                tick={{ fill: "#73819E", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                domain={[7800, 10500]}
                tickFormatter={(v) => `£${(v / 1000).toFixed(1)}k`}
              />
              <Tooltip content={<EquityTooltip />} />
              <ReferenceLine
                y={PORTFOLIO.startBankroll}
                stroke="#73819E"
                strokeDasharray="6 3"
                strokeWidth={1}
                label={{ value: "Start £8.2k", fill: "#73819E", fontSize: 9, position: "right" }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#4DA3FF"
                strokeWidth={2.5}
                fill="url(#equityGrad)"
                dot={false}
                activeDot={{ r: 5, fill: "#4DA3FF", stroke: "#0B1020", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* ── Open Bets + Strategy Perf ── */}
      <div className="grid grid-cols-5 gap-5">
        {/* Open Bets – 2/5 */}
        <section className="col-span-2 bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader
            title="Open Positions"
            subtitle="Live &amp; pre-race bets"
            accent
            actions={
              <Badge variant="warning" size="sm">
                <Clock className="w-2.5 h-2.5" />
                {OPEN_BETS.length} open · {formatCurrency(PORTFOLIO.exposure)} at risk
              </Badge>
            }
          />
          <div className="mt-3 space-y-2">
            {OPEN_BETS.map((bet) => (
              <div
                key={bet.id}
                className="p-3 rounded-lg bg-surface-elevated/70 border border-border/40 hover:border-info/30 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <StatusDot status={bet.status} />
                      <span className="text-xs font-bold text-text-primary">{bet.horse}</span>
                    </div>
                    <p className="text-[10px] text-text-muted mt-0.5">
                      {bet.time} · {bet.track} · {bet.race}
                    </p>
                  </div>
                  <StrategyBadge strategy={bet.strategy} />
                </div>
                <div className="grid grid-cols-3 mt-2 gap-2 text-[10px]">
                  <div>
                    <p className="text-text-muted">Stake</p>
                    <p className="font-mono font-semibold text-text-primary">{formatCurrency(bet.stake)}</p>
                  </div>
                  <div>
                    <p className="text-text-muted">Odds</p>
                    <p className="font-mono font-semibold text-info">{bet.odds.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-text-muted">If wins</p>
                    <p className="font-mono font-semibold text-positive">{formatCurrency(bet.potReturn)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Strategy Profit – 3/5 */}
        <section className="col-span-3 bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader
            title="Profit by Strategy"
            subtitle="Cumulative P&amp;L per betting approach"
            accent
          />
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={STRATEGY_PERF}
                layout="vertical"
                margin={{ top: 4, right: 60, left: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E" strokeOpacity={0.4} horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: "#73819E", fontSize: 10 }}
                  axisLine={{ stroke: "#2B3B5E" }}
                  tickLine={false}
                  tickFormatter={(v) => `£${v}`}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={{ fill: "#A9B4CC", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={88}
                />
                <Tooltip
                  contentStyle={{
                    background: "#22314F",
                    border: "1px solid #2B3B5E",
                    borderRadius: 8,
                    fontSize: 11,
                    color: "#F5F7FB",
                  }}
                  formatter={(value: unknown) => { const v = typeof value === "number" ? `£${value}` : String(value); return [v, "Profit"] as [string, string]; }}
                />
                <Bar dataKey="profit" radius={[0, 4, 4, 0]} label={{ position: "right", fill: "#A9B4CC", fontSize: 10 }}>
                  {STRATEGY_PERF.map((entry, i) => {
                    const colors = ["#24D16F", "#4DA3FF", "#D9B65B", "#8B7CFF"];
                    return <Cell key={i} fill={colors[i % colors.length]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Strategy stats table */}
          <div className="mt-2 border-t border-border/40 pt-3">
            <div className="grid grid-cols-4 gap-2">
              {STRATEGY_PERF.map((s) => (
                <div key={s.name} className="text-center">
                  <p className="text-[10px] text-text-muted">{s.name}</p>
                  <p className="text-xs font-mono font-bold text-positive">+{s.roi}%</p>
                  <p className="text-[10px] text-text-muted">{s.wins}/{s.bets} wins</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ── Settled Bets Table ── */}
      <section className="bg-surface-card border border-border/60 rounded-xl overflow-hidden">
        <div className="px-4 pt-4 pb-3 border-b border-border/40">
          <SectionHeader
            title="Bet History"
            subtitle="Settled bets · most recent first"
            accent
            actions={
              <div className="flex items-center gap-2">
                <TabSwitcher
                  tabs={[
                    { id: "settled", label: "Settled" },
                    { id: "all", label: "All Bets" },
                  ]}
                  active={betTab}
                  onChange={setBetTab}
                  variant="buttons"
                />
                <Badge variant="muted" size="sm">{BET_HISTORY.length} records</Badge>
              </div>
            }
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border/40">
                {["Date", "Horse", "Race", "Track", "Stake", "Odds", "P&L", "CLV", "Strategy"].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-2.5 text-left text-[10px] font-semibold text-text-muted uppercase tracking-wider whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BET_HISTORY.map((bet, i) => {
                const isWin = bet.pnl > 0;
                const isPlace = bet.status === "Place";
                return (
                  <tr
                    key={bet.id}
                    className={cn(
                      "border-b border-border/20 transition-colors hover:bg-surface-elevated/40",
                      i % 2 === 0 ? "bg-transparent" : "bg-surface-card/30"
                    )}
                  >
                    <td className="px-4 py-3 font-mono text-text-muted text-[10px]">
                      {bet.date.slice(5)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-text-primary">{bet.horse}</span>
                    </td>
                    <td className="px-4 py-3 text-text-secondary">{bet.race}</td>
                    <td className="px-4 py-3 text-text-muted">{bet.track}</td>
                    <td className="px-4 py-3 font-mono text-text-secondary">{formatCurrency(bet.stake)}</td>
                    <td className="px-4 py-3 font-mono text-info">{bet.odds.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className={cn("font-mono font-bold", isWin || isPlace ? "text-positive" : "text-negative")}>
                          {bet.pnl >= 0 ? "+" : ""}{formatCurrency(bet.pnl)}
                        </span>
                        <Badge
                          variant={isWin ? "positive" : isPlace ? "warning" : "negative"}
                          size="sm"
                        >
                          {bet.status}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "font-mono text-xs",
                          bet.clv >= 10 ? "text-positive" : bet.clv >= 0 ? "text-warning" : "text-negative"
                        )}
                      >
                        {bet.clv >= 0 ? "+" : ""}{bet.clv.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StrategyBadge strategy={bet.strategy} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Calendar Heatmap + Drawdown Chart ── */}
      <div className="grid grid-cols-2 gap-5">
        {/* Calendar */}
        <section className="bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader
            title="P&amp;L Calendar — March 2024"
            subtitle="Daily profit/loss heatmap · green = profit · red = loss"
            accent
            actions={
              <div className="flex items-center gap-3 text-[10px] text-text-muted">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-positive/40 inline-block" /> Profit
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-negative/30 inline-block" /> Loss
                </span>
              </div>
            }
          />
          <div className="mt-4">
            {/* Day labels */}
            <div className="grid grid-cols-7 gap-1 mb-1">
              {DAY_LABELS.map((d) => (
                <div key={d} className="text-center text-[9px] text-text-muted font-semibold uppercase">
                  {d}
                </div>
              ))}
            </div>
            {/* Weeks */}
            {WEEKS.map((week, wi) => (
              <div key={wi} className="grid grid-cols-7 gap-1 mb-1">
                {week.map((day, di) => (
                  <CalendarCell key={di} day={day.day} pnl={day.pnl} />
                ))}
              </div>
            ))}
          </div>

          {/* Month summary */}
          <div className="mt-3 pt-3 border-t border-border/40 grid grid-cols-3 gap-3">
            {[
              {
                label: "Month P&L",
                value: formatCurrency(Object.values(CALENDAR_PNL).reduce((a, b) => a + b, 0)),
                color: "text-positive",
              },
              {
                label: "Best Day",
                value: "+£420",
                color: "text-positive",
              },
              {
                label: "Winning Days",
                value: `${Object.values(CALENDAR_PNL).filter((v) => v > 0).length}/${Object.values(CALENDAR_PNL).filter((v) => v !== 0).length}`,
                color: "text-info",
              },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-[10px] text-text-muted">{s.label}</p>
                <p className={cn("text-sm font-mono font-bold", s.color)}>{s.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Drawdown Chart */}
        <section className="bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader
            title="Drawdown Profile"
            subtitle="Percentage decline from peak bankroll at each point in time"
            accent
            actions={
              <Badge variant="negative" size="sm">
                Max: {PORTFOLIO.maxDrawdown}%
              </Badge>
            }
          />
          <div className="mt-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={DRAWDOWN_SERIES}
                margin={{ top: 8, right: 16, left: 4, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="ddGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF5C7A" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#FF5C7A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E" strokeOpacity={0.4} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "#73819E", fontSize: 10 }}
                  axisLine={{ stroke: "#2B3B5E" }}
                  tickLine={false}
                  interval={1}
                />
                <YAxis
                  tick={{ fill: "#73819E", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v.toFixed(0)}%`}
                  domain={[-16, 0.5]}
                />
                <Tooltip
                  contentStyle={{
                    background: "#22314F",
                    border: "1px solid #2B3B5E",
                    borderRadius: 8,
                    fontSize: 11,
                    color: "#F5F7FB",
                  }}
                  formatter={(v: unknown) => { const val = typeof v === "number" ? `${v.toFixed(2)}%` : String(v); return [val, "Drawdown"] as [string, string]; }}
                />
                <ReferenceLine y={0} stroke="#2B3B5E" strokeWidth={1} />
                <ReferenceLine
                  y={PORTFOLIO.maxDrawdown}
                  stroke="#FF5C7A"
                  strokeDasharray="4 3"
                  strokeWidth={1}
                  label={{ value: "Max DD", fill: "#FF5C7A", fontSize: 9, position: "right" }}
                />
                <Line
                  type="monotone"
                  dataKey="drawdown"
                  stroke="#FF5C7A"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: "#FF5C7A", stroke: "#0B1020", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Drawdown stats */}
          <div className="mt-3 pt-3 border-t border-border/40 grid grid-cols-3 gap-3">
            {[
              { label: "Max Drawdown", value: `${PORTFOLIO.maxDrawdown}%`, color: "text-negative" },
              { label: "Current DD",   value: `${PORTFOLIO.currentDrawdown}%`, color: "text-warning" },
              { label: "Recovery",     value: "Active",  color: "text-positive" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-[10px] text-text-muted">{s.label}</p>
                <p className={cn("text-sm font-mono font-bold", s.color)}>{s.value}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
