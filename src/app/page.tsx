"use client";

import React from "react";
import { KpiCard } from "@/components/ui/KpiCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Badge, EdgeBadge, SignalBadge, ConfidenceBadge } from "@/components/ui/Badge";
import { HeatmapGrid } from "@/components/charts/HeatmapGrid";
import { PerformanceChart } from "@/components/charts/PerformanceChart";
import {
  SPARKLINES, BETTING_SIGNALS, HORSES, STABLE_INTEL
} from "@/lib/mockData";
import {
  TrendingUp, ChevronRight, AlertTriangle, Info, CheckCircle2
} from "lucide-react";
import { cn } from "@/lib/utils";

function BettingSignalsPanel() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border/40">
            {["Time", "Race", "Track", "Top Pick", "Fair Odds", "Mkt Odds", "Edge", "Conf.", "Signal"].map((h) => (
              <th key={h} className="pb-2 pt-1 text-left font-medium text-text-muted px-2 first:pl-0 whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {BETTING_SIGNALS.map((sig) => (
            <tr key={sig.id} className="border-b border-border/20 hover:bg-surface-elevated/50 transition-colors cursor-pointer">
              <td className="py-2.5 px-2 pl-0 font-mono text-text-secondary">{sig.time}</td>
              <td className="py-2.5 px-2 font-medium text-text-primary truncate max-w-[120px]">{sig.race}</td>
              <td className="py-2.5 px-2 text-text-muted">{sig.track}</td>
              <td className="py-2.5 px-2 text-text-primary font-medium">{sig.topPick}</td>
              <td className="py-2.5 px-2 font-mono text-text-secondary">{sig.fairOdds.toFixed(2)}</td>
              <td className="py-2.5 px-2 font-mono text-text-secondary">{sig.marketOdds.toFixed(2)}</td>
              <td className="py-2.5 px-2"><EdgeBadge edge={sig.edge} /></td>
              <td className="py-2.5 px-2"><ConfidenceBadge value={sig.confidence} /></td>
              <td className="py-2.5 px-2"><SignalBadge signal={sig.signal} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TopHorsesTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border/40">
            {["Horse", "Race", "Form", "Model %", "Mkt %", "Edge", "Pace Fit", "Going", "Conf."].map((h) => (
              <th key={h} className="pb-2 pt-1 text-left font-medium text-text-muted px-2 first:pl-0 whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {HORSES.slice(0, 5).map((horse) => (
            <tr key={horse.id} className="border-b border-border/20 hover:bg-surface-elevated/50 transition-colors cursor-pointer">
              <td className="py-2.5 px-2 pl-0 font-medium text-text-primary whitespace-nowrap">{horse.name}</td>
              <td className="py-2.5 px-2 text-text-muted text-[10px]">{horse.preferredDistance} · {horse.lastTrackId.toUpperCase()}</td>
              <td className="py-2.5 px-2 font-mono text-text-secondary">{horse.form}</td>
              <td className="py-2.5 px-2 font-mono font-bold text-positive">{horse.modelScore}%</td>
              <td className="py-2.5 px-2 font-mono text-text-secondary">{horse.marketPct}%</td>
              <td className="py-2.5 px-2"><EdgeBadge edge={horse.edge} /></td>
              <td className="py-2.5 px-2">
                <div className="flex items-center gap-1">
                  <div className="w-12 h-1.5 bg-surface-elevated rounded-full overflow-hidden">
                    <div className="h-full bg-positive rounded-full" style={{ width: `${horse.drawBias * 100}%` }} />
                  </div>
                  <span className="text-[10px] text-text-muted font-mono">{(horse.drawBias * 100).toFixed(0)}</span>
                </div>
              </td>
              <td className="py-2.5 px-2 text-text-muted">{horse.preferredGoing}</td>
              <td className="py-2.5 px-2"><ConfidenceBadge value={horse.confidence} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TrackBiasPanel() {
  const biases = [
    { label: "Draw Bias", track: "Newmarket", value: "+0.82", sub: "Low draws favored", accent: "#D9B65B" },
    { label: "Pace Bias", track: "Cheltenham", value: "+0.78", sub: "Front runners +18%", accent: "#4DA3FF" },
    { label: "Course Bias", track: "Ascot", value: "+0.71", sub: "Stands rail advantage", accent: "#8B7CFF" },
    { label: "Fav Strike Rate", track: "Kempton AW", value: "42.3%", sub: "Above avg predictability", accent: "#24D16F" },
    { label: "Upset Frequency", track: "Cheltenham", value: "41.0%", sub: "High volatility today", accent: "#FF5C7A" },
  ];
  return (
    <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
      {biases.map((b, i) => (
        <div key={i} className="shrink-0 bg-surface-elevated border border-border/60 rounded-xl p-3 min-w-[148px] card-hover">
          <div className="text-[10px] text-text-muted uppercase tracking-wider mb-1">{b.label}</div>
          <div className="text-lg font-bold font-mono mb-0.5" style={{ color: b.accent }}>{b.value}</div>
          <div className="text-[10px] text-text-muted">{b.track}</div>
          <div className="text-[10px] text-text-muted/70 mt-1">{b.sub}</div>
        </div>
      ))}
    </div>
  );
}

function StableIntelFeed() {
  const typeConfig: Record<string, { color: string; bg: string; icon: React.ReactNode }> = {
    NR: { color: "#FF5C7A", bg: "#FF5C7A1A", icon: <AlertTriangle className="w-3 h-3" /> },
    going: { color: "#FFB547", bg: "#FFB5471A", icon: <Info className="w-3 h-3" /> },
    trainer: { color: "#24D16F", bg: "#24D16F1A", icon: <CheckCircle2 className="w-3 h-3" /> },
    jockey: { color: "#24D16F", bg: "#24D16F1A", icon: <CheckCircle2 className="w-3 h-3" /> },
    market: { color: "#4DA3FF", bg: "#4DA3FF1A", icon: <TrendingUp className="w-3 h-3" /> },
  };
  return (
    <div className="space-y-1">
      {STABLE_INTEL.map((item) => {
        const cfg = typeConfig[item.type] || typeConfig.going;
        return (
          <div key={item.id} className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-surface-elevated transition-colors cursor-pointer">
            <div className="w-5 h-5 rounded flex items-center justify-center shrink-0 mt-0.5" style={{ color: cfg.color, background: cfg.bg }}>
              {cfg.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-text-primary leading-snug">{item.text}</div>
              <div className="text-[10px] text-text-muted mt-0.5">{item.time}</div>
            </div>
            <Badge
              variant={item.sentiment === "positive" ? "positive" : item.sentiment === "negative" ? "negative" : "warning"}
              size="sm"
            >
              {item.type.toUpperCase()}
            </Badge>
          </div>
        );
      })}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="p-5 space-y-5 max-w-[1600px] mx-auto">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard title="Win Strike Rate" value="28.4" suffix="%" delta={3.2} deltaLabel="vs prev" sparklineData={SPARKLINES.winStrikeRate} accent="info" badge={{ label: "7D Avg", variant: "info" }} />
        <KpiCard title="ROI by Strategy" value="+15.8" suffix="%" delta={2.4} sparklineData={SPARKLINES.roi} accent="positive" badge={{ label: "Live", variant: "positive" }} />
        <KpiCard title="Value Bets Today" value="5" sparklineData={SPARKLINES.valueBets} accent="gold" badge={{ label: "High", variant: "gold" }} />
        <KpiCard title="Model Accuracy" value="87" suffix="%" delta={1.8} sparklineData={SPARKLINES.modelAccuracy} accent="purple" badge={{ label: "7D", variant: "info" }} />
        <KpiCard title="Best Track Edge" value="+24.5" suffix="%" deltaLabel="Newmarket" sparklineData={SPARKLINES.bestEdge} accent="warning" badge={{ label: "Newmarket", variant: "warning" }} />
        <KpiCard title="Live Race Opps" value="3" deltaLabel="Now" sparklineData={SPARKLINES.liveRaces} accent="negative" badge={{ label: "+2", variant: "positive" }} />
      </div>

      {/* Heatmap + Signals */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-2 bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader title="Race Opportunity Heatmap" subtitle="Market inefficiency by time × track" accent actions={<Badge variant="info" size="sm">Live</Badge>} className="mb-4" />
          <HeatmapGrid />
        </div>
        <div className="lg:col-span-3 bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader title="Live Betting Signals" subtitle="Ranked by edge quality" accent actions={<button className="flex items-center gap-1 text-xs text-info hover:text-info/80 transition-colors">View all <ChevronRight className="w-3 h-3" /></button>} className="mb-4" />
          <BettingSignalsPanel />
        </div>
      </div>

      {/* Performance + Top Horses */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-2 bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader title="Performance Overview" subtitle="Cumulative ROI trend" accent className="mb-3" />
          <div style={{ height: 200 }}>
            <PerformanceChart />
          </div>
        </div>
        <div className="lg:col-span-3 bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader title="Top Horses by Model Score" subtitle="Today's highest-rated contenders" accent actions={<button className="flex items-center gap-1 text-xs text-info hover:text-info/80 transition-colors">All horses <ChevronRight className="w-3 h-3" /></button>} className="mb-4" />
          <TopHorsesTable />
        </div>
      </div>

      {/* Track Bias + Stable Intel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader title="Track Bias Snapshot" subtitle="Today's key bias indicators" accent className="mb-4" />
          <TrackBiasPanel />
        </div>
        <div className="bg-surface-card border border-border/60 rounded-xl p-4">
          <SectionHeader title="Stable Intel" subtitle="Latest alerts & trainer notes" accent actions={<Badge variant="negative" size="sm">6 updates</Badge>} className="mb-3" />
          <StableIntelFeed />
        </div>
      </div>
    </div>
  );
}
