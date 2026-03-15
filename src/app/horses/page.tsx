"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, ChevronDown, TrendingUp, Star } from "lucide-react";
import { HORSES } from "@/lib/mockData";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

type SortKey = "modelScore" | "rating" | "winRate" | "roi";
type Horse = (typeof HORSES)[number];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function modelScoreVariant(score: number): "positive" | "warning" | "negative" | "muted" {
  if (score >= 80) return "positive";
  if (score >= 65) return "warning";
  if (score >= 50) return "negative";
  return "muted";
}

function getFormChars(form: string) {
  return form.split("-").slice(0, 5);
}

function formCharColor(ch: string): string {
  if (ch === "1") return "text-gold font-bold";
  if (ch === "2") return "text-text-secondary";
  if (ch === "3") return "text-warning";
  return "text-text-muted";
}

function sexLabel(sex: string): string {
  const map: Record<string, string> = { G: "Gelding", M: "Mare", F: "Filly", C: "Colt", H: "Horse" };
  return map[sex] ?? sex;
}

// ─── Horse Card ───────────────────────────────────────────────────────────────

function HorseCard({ horse }: { horse: Horse }) {
  const formChars = getFormChars(horse.form);
  const placePct = horse.runs > 0 ? ((horse.places / horse.runs) * 100).toFixed(0) : "0";

  return (
    <Link href={`/horses/${horse.id}`} className="block group">
      <div className="relative bg-surface-card border border-border/60 rounded-xl p-4 card-hover overflow-hidden transition-all duration-200 group-hover:border-info/40">
        {/* Score accent top strip */}
        <div
          className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl"
          style={{
            background:
              horse.modelScore >= 80
                ? "#24D16F"
                : horse.modelScore >= 65
                ? "#FFB547"
                : "#FF5C7A",
          }}
        />

        {/* Header row */}
        <div className="flex items-start justify-between mb-3">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-text-primary group-hover:text-info transition-colors truncate leading-tight">
              {horse.name}
            </h3>
            <p className="text-[11px] text-text-muted mt-0.5">
              {horse.age}yo {sexLabel(horse.sex)} · {horse.sire}
            </p>
          </div>
          <div className="ml-2 shrink-0 flex flex-col items-end gap-1">
            <Badge variant={modelScoreVariant(horse.modelScore)} size="md">
              <Star className="w-2.5 h-2.5" />
              {horse.modelScore}
            </Badge>
            <span className="text-[10px] text-text-muted">Model Score</span>
          </div>
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap gap-x-3 gap-y-0.5 mb-3">
          <span className="text-[11px] text-text-muted">
            <span className="text-text-secondary">Trainer:</span> {horse.trainer}
          </span>
          <span className="text-[11px] text-text-muted">
            <span className="text-text-secondary">Owner:</span> {horse.owner}
          </span>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-2 mb-3">
          <div className="text-center">
            <div className="text-xs font-bold font-mono text-info">{horse.rating}</div>
            <div className="text-[10px] text-text-muted mt-0.5">OR</div>
          </div>
          <div className="text-center">
            <div
              className={cn(
                "text-xs font-bold font-mono",
                horse.winRate >= 40 ? "text-positive" : horse.winRate >= 25 ? "text-warning" : "text-text-secondary"
              )}
            >
              {horse.winRate.toFixed(1)}%
            </div>
            <div className="text-[10px] text-text-muted mt-0.5">Win Rate</div>
          </div>
          <div className="text-center">
            <div
              className={cn(
                "text-xs font-bold font-mono",
                horse.roi >= 0 ? "text-positive" : "text-negative"
              )}
            >
              {horse.roi >= 0 ? "+" : ""}
              {horse.roi.toFixed(1)}%
            </div>
            <div className="text-[10px] text-text-muted mt-0.5">ROI</div>
          </div>
          <div className="text-center">
            <div className="text-xs font-bold font-mono text-text-secondary">{placePct}%</div>
            <div className="text-[10px] text-text-muted mt-0.5">Place %</div>
          </div>
        </div>

        {/* Form strip */}
        <div className="flex items-center gap-2 pt-2.5 border-t border-border/40">
          <span className="text-[10px] text-text-muted uppercase tracking-wide shrink-0">Form</span>
          <div className="flex items-center gap-1.5">
            {formChars.map((ch, i) => (
              <span key={i} className={cn("text-xs font-mono", formCharColor(ch))}>
                {ch}
              </span>
            ))}
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-text-muted">{horse.preferredGoing}</span>
            <span className="text-text-muted/40">·</span>
            <span className="text-[10px] text-text-muted">{horse.preferredDistance}</span>
          </div>
        </div>

        {/* Speed figure mini bar */}
        <div className="mt-2.5 flex items-center gap-1.5">
          <span className="text-[10px] text-text-muted uppercase tracking-wide shrink-0">Speed</span>
          <div className="flex items-end gap-0.5 h-4 flex-1">
            {horse.speedFigures.map((fig, i) => {
              const minFig = Math.min(...horse.speedFigures);
              const maxFig = Math.max(...horse.speedFigures);
              const range = maxFig - minFig || 1;
              const heightPct = ((fig - minFig) / range) * 60 + 40;
              const isLast = i === horse.speedFigures.length - 1;
              return (
                <div
                  key={i}
                  className={cn(
                    "flex-1 rounded-sm",
                    isLast ? "bg-info" : "bg-surface-elevated"
                  )}
                  style={{ height: `${heightPct}%` }}
                  title={`${fig}`}
                />
              );
            })}
          </div>
          <span className="text-[10px] font-mono text-info shrink-0">
            {horse.speedFigures[horse.speedFigures.length - 1]}
          </span>
        </div>
      </div>
    </Link>
  );
}

// ─── Filter Bar ───────────────────────────────────────────────────────────────

const GOING_OPTIONS = ["All", "Firm", "GF", "Good", "GS", "Soft", "Heavy", "AW", "Std"];
const DISTANCE_OPTIONS = ["All", "5f", "6f", "7f", "1m", "1m1f", "1m2f", "1m4f", "2m"];
const TRAINER_OPTIONS = ["All", ...Array.from(new Set(HORSES.map((h) => h.trainer)))];

interface FilterBarProps {
  search: string;
  onSearch: (v: string) => void;
  going: string;
  onGoing: (v: string) => void;
  distance: string;
  onDistance: (v: string) => void;
  trainer: string;
  onTrainer: (v: string) => void;
  sort: SortKey;
  onSort: (v: SortKey) => void;
}

function FilterBar({
  search, onSearch,
  going, onGoing,
  distance, onDistance,
  trainer, onTrainer,
  sort, onSort,
}: FilterBarProps) {
  const sortOptions: { key: SortKey; label: string }[] = [
    { key: "modelScore", label: "Model Score" },
    { key: "rating", label: "Rating" },
    { key: "winRate", label: "Win Rate" },
    { key: "roi", label: "ROI" },
  ];

  return (
    <div className="bg-surface-card border border-border/60 rounded-xl p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none" />
          <input
            type="text"
            placeholder="Search horses, trainers…"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="w-full bg-surface-elevated border border-border/60 rounded-lg pl-8 pr-3 py-2 text-xs text-text-primary placeholder-text-muted focus:outline-none focus:border-info/60 transition-colors"
          />
        </div>

        {/* Filter label */}
        <div className="flex items-center gap-1.5 text-xs text-text-muted shrink-0">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Filters</span>
        </div>

        {/* Going */}
        <SelectFilter label="Going" value={going} options={GOING_OPTIONS} onChange={onGoing} />
        {/* Distance */}
        <SelectFilter label="Distance" value={distance} options={DISTANCE_OPTIONS} onChange={onDistance} />
        {/* Trainer */}
        <SelectFilter label="Trainer" value={trainer} options={TRAINER_OPTIONS} onChange={onTrainer} />

        <div className="flex-1" />

        {/* Sort */}
        <div className="flex items-center gap-1.5 shrink-0">
          <TrendingUp className="w-3.5 h-3.5 text-text-muted" />
          <span className="text-xs text-text-muted">Sort:</span>
          <div className="flex items-center gap-1">
            {sortOptions.map((s) => (
              <button
                key={s.key}
                onClick={() => onSort(s.key)}
                className={cn(
                  "px-2.5 py-1 rounded text-[11px] font-medium transition-all",
                  sort === s.key
                    ? "bg-info/15 text-info border border-info/30"
                    : "text-text-muted hover:text-text-secondary hover:bg-surface-elevated border border-transparent"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SelectFilter({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-surface-elevated border border-border/60 rounded-lg pl-3 pr-7 py-2 text-xs text-text-secondary focus:outline-none focus:border-info/60 transition-colors cursor-pointer"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {label}: {opt}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-text-muted pointer-events-none" />
    </div>
  );
}

// ─── Summary Stats Strip ──────────────────────────────────────────────────────

function SummaryStrip({ horses }: { horses: Horse[] }) {
  const avgScore = horses.length
    ? (horses.reduce((a, h) => a + h.modelScore, 0) / horses.length).toFixed(1)
    : "0";
  const avgRating = horses.length
    ? (horses.reduce((a, h) => a + h.rating, 0) / horses.length).toFixed(0)
    : "0";
  const avgWinRate = horses.length
    ? (horses.reduce((a, h) => a + h.winRate, 0) / horses.length).toFixed(1)
    : "0";
  const highScore = horses.length ? Math.max(...horses.map((h) => h.modelScore)) : 0;

  const stats = [
    { label: "Horses", value: horses.length.toString(), color: "#4DA3FF" },
    { label: "Avg Model Score", value: avgScore, color: "#24D16F" },
    { label: "Avg OR Rating", value: avgRating, color: "#D9B65B" },
    { label: "Avg Win Rate", value: `${avgWinRate}%`, color: "#FFB547" },
    { label: "Top Score", value: `${highScore}`, color: "#8B7CFF" },
  ];

  return (
    <div className="flex items-center gap-6 px-4 py-2 bg-surface-card border border-border/60 rounded-xl overflow-x-auto scrollbar-hide">
      {stats.map((s, i) => (
        <React.Fragment key={s.label}>
          {i > 0 && <div className="w-px h-6 bg-border/40 shrink-0" />}
          <div className="shrink-0 text-center">
            <div className="text-sm font-bold font-mono" style={{ color: s.color }}>
              {s.value}
            </div>
            <div className="text-[10px] text-text-muted mt-0.5 whitespace-nowrap">{s.label}</div>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HorsesPage() {
  const [search, setSearch] = useState("");
  const [going, setGoing] = useState("All");
  const [distance, setDistance] = useState("All");
  const [trainer, setTrainer] = useState("All");
  const [sort, setSort] = useState<SortKey>("modelScore");

  const filtered = useMemo(() => {
    let result = [...HORSES];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          h.trainer.toLowerCase().includes(q) ||
          h.sire.toLowerCase().includes(q) ||
          h.owner.toLowerCase().includes(q)
      );
    }

    if (going !== "All") {
      result = result.filter((h) => h.preferredGoing === going);
    }

    if (distance !== "All") {
      result = result.filter((h) => h.preferredDistance === distance);
    }

    if (trainer !== "All") {
      result = result.filter((h) => h.trainer === trainer);
    }

    result.sort((a, b) => b[sort] - a[sort]);

    return result;
  }, [search, going, distance, trainer, sort]);

  return (
    <div className="p-5 space-y-4 max-w-[1600px] mx-auto">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-text-primary">Horses</h1>
          <p className="text-xs text-text-muted mt-0.5">
            Analytics profiles for all tracked horses
          </p>
        </div>
        <Badge variant="info" size="md">
          {HORSES.length} horses tracked
        </Badge>
      </div>

      {/* Filter bar */}
      <FilterBar
        search={search}
        onSearch={setSearch}
        going={going}
        onGoing={setGoing}
        distance={distance}
        onDistance={setDistance}
        trainer={trainer}
        onTrainer={setTrainer}
        sort={sort}
        onSort={setSort}
      />

      {/* Summary strip */}
      <SummaryStrip horses={filtered} />

      {/* Results count */}
      <div className="flex items-center justify-between">
        <SectionHeader
          title={`${filtered.length} horse${filtered.length !== 1 ? "s" : ""} found`}
          subtitle={`Sorted by ${sort === "modelScore" ? "Model Score" : sort === "winRate" ? "Win Rate" : sort === "roi" ? "ROI" : "Rating"}`}
          accent
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-surface-card border border-border/60 rounded-xl p-12 text-center">
          <p className="text-text-muted text-sm">No horses match your filters.</p>
          <button
            className="mt-3 text-xs text-info hover:underline"
            onClick={() => {
              setSearch("");
              setGoing("All");
              setDistance("All");
              setTrainer("All");
            }}
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((horse) => (
            <HorseCard key={horse.id} horse={horse} />
          ))}
        </div>
      )}
    </div>
  );
}
