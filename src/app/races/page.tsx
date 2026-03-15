"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Clock,
  MapPin,
  Cloud,
  Sun,
  CloudRain,
  Users,
  TrendingUp,
  ArrowUpDown,
  ChevronRight,
  Filter,
} from "lucide-react";
import { RACES_TODAY, JOCKEYS } from "@/lib/mockData";
import { cn, formatOdds, getEdgeColor } from "@/lib/utils";
import { Badge, EdgeBadge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TabSwitcher } from "@/components/ui/TabSwitcher";

// ─── Types ────────────────────────────────────────────────────────────────────

type RaceType = "All" | "Flat" | "NH" | "AW";
type SortKey = "time" | "edge" | "purse" | "predictability";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getTypeColor(type: string): "info" | "gold" | "purple" | "muted" {
  if (type === "Flat") return "info";
  if (type === "NH") return "gold";
  if (type === "AW") return "purple";
  return "muted";
}

function getTypeAccentClass(type: string): string {
  if (type === "Flat") return "border-l-info";
  if (type === "NH") return "border-l-gold";
  if (type === "AW") return "border-l-purple";
  return "border-l-border";
}

function getClassBadgeVariant(cls: string): "gold" | "info" | "warning" | "muted" {
  if (cls === "G1") return "gold";
  if (cls === "G2") return "info";
  if (cls === "G3") return "warning";
  return "muted";
}

function WeatherIcon({ weather }: { weather: string }) {
  const lower = weather.toLowerCase();
  if (lower.includes("sunny")) return <Sun className="w-3.5 h-3.5 text-warning" />;
  if (lower.includes("rain")) return <CloudRain className="w-3.5 h-3.5 text-info" />;
  return <Cloud className="w-3.5 h-3.5 text-text-muted" />;
}

function PredictabilityBar({ score }: { score: number }) {
  const color =
    score >= 75
      ? "#24D16F"
      : score >= 55
      ? "#FFB547"
      : "#FF5C7A";

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1 bg-surface-elevated rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${score}%`, background: color }}
        />
      </div>
      <span className="text-[10px] font-mono text-text-muted w-6 text-right">{score}</span>
    </div>
  );
}

function EdgeBar({ edge }: { edge: number }) {
  const clamped = Math.max(0, Math.min(100, Math.abs(edge)));
  const isPositive = edge >= 0;
  return (
    <div className="h-0.5 bg-surface-elevated rounded-full overflow-hidden">
      <div
        className="h-full rounded-full"
        style={{
          width: `${clamped}%`,
          background: isPositive ? "#24D16F" : "#FF5C7A",
        }}
      />
    </div>
  );
}

// ─── Race Card ────────────────────────────────────────────────────────────────

interface RaceCardProps {
  race: (typeof RACES_TODAY)[number];
}

function RaceCard({ race }: RaceCardProps) {
  const topPick = race.runners_list[0] ?? null;
  const topEdge = topPick?.edge ?? 0;
  const jockey = topPick
    ? JOCKEYS.find((j) => j.id === topPick.jockeyId)
    : null;

  return (
    <Link href={`/races/${race.id}`} className="block group">
      <div
        className={cn(
          "bg-surface-card border border-border/60 rounded-xl overflow-hidden",
          "hover:border-border hover:bg-surface-elevated/40 transition-all duration-200",
          "border-l-2",
          getTypeAccentClass(race.type)
        )}
      >
        {/* Card Header */}
        <div className="px-4 pt-4 pb-3 border-b border-border/40">
          <div className="flex items-start justify-between gap-2">
            {/* Left: time + name */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <div className="flex items-center gap-1 text-info">
                  <Clock className="w-3 h-3" />
                  <span className="text-sm font-bold font-mono">{race.time}</span>
                </div>
                <Badge variant={getTypeColor(race.type)} size="sm">
                  {race.type}
                </Badge>
                <Badge variant={getClassBadgeVariant(race.class)} size="sm">
                  {race.class}
                </Badge>
              </div>
              <h3 className="text-sm font-semibold text-text-primary truncate group-hover:text-info transition-colors">
                {race.name}
              </h3>
            </div>

            {/* Right: chevron */}
            <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-info transition-colors mt-0.5 flex-shrink-0" />
          </div>
        </div>

        {/* Card Body */}
        <div className="px-4 py-3 space-y-3">
          {/* Track + Going + Weather row */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <div className="flex items-center gap-1 text-text-secondary">
              <MapPin className="w-3 h-3 text-text-muted" />
              <span className="text-xs font-medium">{race.track}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-text-muted uppercase tracking-wide">Going</span>
              <span className="text-xs font-medium text-text-secondary">{race.going}</span>
            </div>
            <div className="flex items-center gap-1">
              <WeatherIcon weather={race.weather} />
              <span className="text-xs text-text-muted">{race.weather}</span>
            </div>
          </div>

          {/* Distance + Runners */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-text-muted uppercase tracking-wide">Dist</span>
              <span className="text-xs font-mono text-text-secondary">{race.distance}</span>
            </div>
            <div className="w-px h-3 bg-border" />
            <div className="flex items-center gap-1">
              <Users className="w-3 h-3 text-text-muted" />
              <span className="text-xs text-text-secondary">{race.runners} runners</span>
            </div>
            <div className="w-px h-3 bg-border" />
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-text-muted uppercase tracking-wide">Purse</span>
              <span className="text-xs font-mono text-text-secondary">{race.purse}</span>
            </div>
          </div>

          {/* Predictability */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-text-muted uppercase tracking-wide">
                Predictability
              </span>
              <span className="text-[10px] text-text-muted">
                Fav SR {race.historicFavStrikeRate}%
              </span>
            </div>
            <PredictabilityBar score={race.predictabilityScore} />
          </div>

          {/* Edge quality bar */}
          {topPick && (
            <div className="space-y-1">
              <span className="text-[10px] text-text-muted uppercase tracking-wide">
                Top pick edge quality
              </span>
              <EdgeBar edge={topEdge} />
            </div>
          )}
        </div>

        {/* Top Pick Footer */}
        {topPick ? (
          <div className="px-4 py-3 bg-bg-secondary/50 border-t border-border/40 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <TrendingUp className="w-3.5 h-3.5 text-positive flex-shrink-0" />
              <div className="min-w-0">
                <span className="text-xs font-semibold text-text-primary truncate block">
                  {topPick.name}
                </span>
                {jockey && (
                  <span className="text-[10px] text-text-muted">{jockey.shortName}</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="text-right">
                <div className="text-xs font-mono text-text-secondary">
                  Fair {formatOdds(topPick.fairOdds)}
                </div>
                <div className="text-xs font-mono text-text-muted">
                  Mkt {formatOdds(topPick.marketOdds)}
                </div>
              </div>
              <EdgeBadge edge={topEdge} size="sm" />
            </div>
          </div>
        ) : (
          <div className="px-4 py-3 bg-bg-secondary/50 border-t border-border/40">
            <span className="text-xs text-text-muted italic">No runners analysed yet</span>
          </div>
        )}
      </div>
    </Link>
  );
}

// ─── Stats Summary ────────────────────────────────────────────────────────────

function RacesSummary({ races }: { races: typeof RACES_TODAY }) {
  const totalRunners = races.reduce((s, r) => s + r.runners, 0);
  const valueBets = races.filter((r) =>
    r.runners_list.some((h) => h.edge >= 20)
  ).length;
  const avgPredictability =
    races.length > 0
      ? Math.round(races.reduce((s, r) => s + r.predictabilityScore, 0) / races.length)
      : 0;

  return (
    <div className="grid grid-cols-3 gap-3 mb-6">
      {[
        { label: "Races Today", value: races.length, color: "#4DA3FF" },
        { label: "Total Runners", value: totalRunners, color: "#24D16F" },
        { label: "Value Races", value: valueBets, color: "#D9B65B" },
      ].map((stat) => (
        <div
          key={stat.label}
          className="bg-surface-card border border-border/60 rounded-xl px-4 py-3 text-center"
        >
          <div
            className="text-2xl font-bold font-mono mb-0.5"
            style={{ color: stat.color }}
          >
            {stat.value}
          </div>
          <div className="text-[10px] text-text-muted uppercase tracking-wide">
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const TYPE_TABS = [
  { id: "All", label: "All Races" },
  { id: "Flat", label: "Flat" },
  { id: "NH", label: "National Hunt" },
  { id: "AW", label: "All Weather" },
];

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "time", label: "Race Time" },
  { value: "edge", label: "Best Edge" },
  { value: "purse", label: "Prize Money" },
  { value: "predictability", label: "Predictability" },
];

export default function RacesPage() {
  const [typeFilter, setTypeFilter] = useState<RaceType>("All");
  const [sortKey, setSortKey] = useState<SortKey>("time");
  const [sortAsc, setSortAsc] = useState(true);

  const filtered = useMemo(() => {
    let list = [...RACES_TODAY];
    if (typeFilter !== "All") {
      list = list.filter((r) => r.type === typeFilter);
    }
    list.sort((a, b) => {
      let av: number, bv: number;
      switch (sortKey) {
        case "time":
          av = parseInt(a.time.replace(":", ""), 10);
          bv = parseInt(b.time.replace(":", ""), 10);
          break;
        case "edge":
          av = Math.max(0, ...a.runners_list.map((h) => h.edge));
          bv = Math.max(0, ...b.runners_list.map((h) => h.edge));
          break;
        case "purse":
          av = parseFloat(a.purse.replace(/[£,k]/g, "")) * (a.purse.includes("k") ? 1000 : 1);
          bv = parseFloat(b.purse.replace(/[£,k]/g, "")) * (b.purse.includes("k") ? 1000 : 1);
          break;
        case "predictability":
          av = a.predictabilityScore;
          bv = b.predictabilityScore;
          break;
        default:
          av = 0;
          bv = 0;
      }
      return sortAsc ? av - bv : bv - av;
    });
    return list;
  }, [typeFilter, sortKey, sortAsc]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc((p) => !p);
    } else {
      setSortKey(key);
      setSortAsc(key === "time");
    }
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Page header */}
      <div className="bg-bg-secondary border-b border-border/60 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-lg font-bold text-text-primary">Today's Races</h1>
              <p className="text-xs text-text-muted mt-0.5">
                {new Date().toLocaleDateString("en-GB", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            {/* Sort controls */}
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-text-muted" />
              <span className="text-xs text-text-muted">Sort:</span>
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => toggleSort(opt.value)}
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition-all border",
                    sortKey === opt.value
                      ? "bg-info/15 text-info border-info/30"
                      : "text-text-muted border-transparent hover:text-text-secondary hover:bg-surface-elevated"
                  )}
                >
                  {opt.label}
                  {sortKey === opt.value && (
                    <ArrowUpDown className="w-3 h-3" style={{ transform: sortAsc ? "scaleY(1)" : "scaleY(-1)" }} />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Type filter tabs */}
          <div className="mt-3">
            <TabSwitcher
              tabs={TYPE_TABS.map((t) => ({
                ...t,
                badge:
                  t.id === "All"
                    ? RACES_TODAY.length
                    : RACES_TODAY.filter((r) => r.type === t.id).length,
              }))}
              active={typeFilter}
              onChange={(id) => setTypeFilter(id as RaceType)}
              variant="underline"
            />
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Summary KPIs */}
        <RacesSummary races={filtered} />

        {/* Section header */}
        <SectionHeader
          title={`${filtered.length} Race${filtered.length !== 1 ? "s" : ""} Found`}
          subtitle={
            typeFilter === "All"
              ? "All race types"
              : `Filtered by ${typeFilter}`
          }
          accent
          className="mb-4"
        />

        {/* Race cards grid */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-4xl mb-3">🏇</div>
            <p className="text-text-secondary font-medium">No races found</p>
            <p className="text-text-muted text-sm mt-1">
              Try adjusting the filters above
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((race) => (
              <RaceCard key={race.id} race={race} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
