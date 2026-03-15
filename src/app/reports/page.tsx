"use client";

import React, { useState } from "react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Badge } from "@/components/ui/Badge";
import { STRATEGY_PERF, BET_HISTORY } from "@/lib/mockData";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend
} from "recharts";
import { Download, FileText, TrendingUp, Calendar, BarChart2 } from "lucide-react";
import { cn } from "@/lib/utils";

const MONTHLY_DATA = [
  { month: "Oct", bets: 28, wins: 11, roi: 12.3, profit: 338 },
  { month: "Nov", bets: 22, wins: 7, roi: -4.2, profit: -92 },
  { month: "Dec", bets: 31, wins: 14, roi: 18.6, profit: 577 },
  { month: "Jan", bets: 26, wins: 10, roi: 8.4, profit: 218 },
  { month: "Feb", bets: 18, wins: 6, roi: -2.8, profit: -50 },
  { month: "Mar", bets: 14, wins: 7, roi: 15.8, profit: 221 },
];

export default function ReportsPage() {
  const [period, setPeriod] = useState("6M");

  return (
    <div className="p-5 space-y-5 max-w-[1400px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Reports</h1>
          <p className="text-sm text-text-muted mt-1">Performance analytics and exportable reports</p>
        </div>
        <div className="flex items-center gap-2">
          {["1M", "3M", "6M", "YTD", "1Y"].map((p) => (
            <button key={p} onClick={() => setPeriod(p)}
              className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                period === p ? "bg-info text-white" : "bg-surface-card border border-border text-text-secondary hover:text-text-primary"
              )}>
              {p}
            </button>
          ))}
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gold/10 border border-gold/30 text-gold text-xs font-medium hover:bg-gold/20 transition-colors">
            <Download className="w-3.5 h-3.5" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Bets", value: "139", delta: "+14", color: "#4DA3FF" },
          { label: "Total Wins", value: "55", delta: "+6", color: "#24D16F" },
          { label: "Strike Rate", value: "39.6%", delta: "+2.1%", color: "#24D16F" },
          { label: "Net P&L", value: "+£1,212", delta: "+£221", color: "#D9B65B" },
        ].map((k) => (
          <div key={k.label} className="bg-surface-card border border-border/60 rounded-xl p-4">
            <div className="text-xs text-text-muted uppercase tracking-wider mb-2">{k.label}</div>
            <div className="text-2xl font-bold font-mono" style={{ color: k.color }}>{k.value}</div>
            <div className="text-xs text-positive mt-1 font-mono">{k.delta} this period</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Monthly P&L */}
        <div className="bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader title="Monthly P&L" subtitle="Profit/loss by calendar month" accent className="mb-4" />
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={MONTHLY_DATA} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E" strokeOpacity={0.4} vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#73819E" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#73819E" }} axisLine={false} tickLine={false} tickFormatter={(v) => `£${v}`} />
              <Tooltip
                contentStyle={{ background: "#22314F", border: "1px solid #2B3B5E", borderRadius: 8, fontSize: 11 }}
                formatter={(v: unknown) => [`£${v}`, "Profit"]}
              />
              <Bar dataKey="profit" radius={[3, 3, 0, 0]} fill="#24D16F"
                label={false}
                // color bars negative red
              >
                {MONTHLY_DATA.map((entry, index) => (
                  <React.Fragment key={index} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Strategy Breakdown */}
        <div className="bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader title="Performance by Strategy" subtitle="ROI and profit breakdown" accent className="mb-4" />
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={STRATEGY_PERF} layout="vertical" margin={{ top: 5, right: 10, bottom: 0, left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2B3B5E" strokeOpacity={0.4} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#73819E" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: "#A9B4CC" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#22314F", border: "1px solid #2B3B5E", borderRadius: 8, fontSize: 11 }}
                formatter={(v: unknown) => { const val = typeof v === "number" ? `${v}%` : String(v); return [val, "ROI"] as [string, string]; }}
              />
              <Bar dataKey="roi" fill="#4DA3FF" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bet History */}
      <div className="bg-surface-card border border-border/60 rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <SectionHeader title="Bet History" subtitle="Full settled bet log" accent />
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-elevated border border-border text-xs text-text-secondary hover:text-text-primary transition-colors">
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border/40">
                {["Date", "Horse", "Race", "Track", "Stake", "Odds", "P&L", "CLV", "Strategy", "Status"].map((h) => (
                  <th key={h} className="pb-2 pt-1 text-left font-medium text-text-muted px-2 first:pl-0 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BET_HISTORY.map((bet) => (
                <tr key={bet.id} className="border-b border-border/20 hover:bg-surface-elevated/50 transition-colors">
                  <td className="py-2.5 px-2 pl-0 text-text-muted font-mono">{bet.date}</td>
                  <td className="py-2.5 px-2 font-medium text-text-primary">{bet.horse}</td>
                  <td className="py-2.5 px-2 text-text-secondary">{bet.race}</td>
                  <td className="py-2.5 px-2 text-text-muted">{bet.track}</td>
                  <td className="py-2.5 px-2 font-mono text-text-secondary">£{bet.stake}</td>
                  <td className="py-2.5 px-2 font-mono text-text-secondary">{bet.odds.toFixed(2)}</td>
                  <td className={cn("py-2.5 px-2 font-mono font-bold", bet.pnl >= 0 ? "text-positive" : "text-negative")}>
                    {bet.pnl >= 0 ? "+" : ""}£{bet.pnl}
                  </td>
                  <td className={cn("py-2.5 px-2 font-mono", bet.clv >= 0 ? "text-positive" : "text-negative")}>
                    {bet.clv >= 0 ? "+" : ""}{bet.clv}%
                  </td>
                  <td className="py-2.5 px-2">
                    <Badge variant={bet.strategy === "Value" ? "positive" : bet.strategy === "Strong" ? "gold" : "info"} size="sm">
                      {bet.strategy}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-2">
                    <Badge
                      variant={bet.status === "Won" ? "positive" : bet.status === "Lost" ? "negative" : "warning"}
                      size="sm"
                    >
                      {bet.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
