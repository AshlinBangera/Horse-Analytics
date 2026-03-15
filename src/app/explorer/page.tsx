"use client";

import React, { useState } from "react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Badge, EdgeBadge, ConfidenceBadge } from "@/components/ui/Badge";
import { TabSwitcher } from "@/components/ui/TabSwitcher";
import { RACES_TODAY, HORSES } from "@/lib/mockData";
import { Search, SlidersHorizontal, ArrowUpDown, ChevronRight, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

const GOING_OPTIONS = ["All Going", "Firm", "Good to Firm", "Good", "Good to Soft", "Soft", "Heavy", "Standard (AW)"];
const DIST_OPTIONS = ["All Distances", "5f-6f", "7f-1m", "1m1f-1m2f", "1m4f-1m6f", "2m+"];
const CLASS_OPTIONS = ["All Classes", "G1", "G2", "G3", "Listed", "Handicap", "Novice"];

export default function ExplorerPage() {
  const [search, setSearch] = useState("");
  const [going, setGoing] = useState("All Going");
  const [dist, setDist] = useState("All Distances");
  const [classFilter, setClassFilter] = useState("All Classes");
  const [view, setView] = useState<"races" | "horses">("races");
  const [sortBy, setSortBy] = useState("edge");

  const races = RACES_TODAY.filter((r) =>
    search === "" || r.name.toLowerCase().includes(search.toLowerCase()) || r.track.toLowerCase().includes(search.toLowerCase())
  );
  const horses = HORSES.filter((h) =>
    search === "" || h.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-5 space-y-5 max-w-[1400px] mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-text-primary">Race Explorer</h1>
        <p className="text-sm text-text-muted mt-1">Search and filter all races and horses for deep analysis</p>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface-card border border-border/60 rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          <TabSwitcher
            tabs={[{ id: "races", label: "Races" }, { id: "horses", label: "Horses" }]}
            active={view}
            onChange={(v) => setView(v as "races" | "horses")}
            variant="buttons"
          />

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-elevated border border-border text-xs flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-text-muted shrink-0" />
            <input
              type="text"
              placeholder={view === "races" ? "Search races, tracks..." : "Search horses, trainers..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent outline-none text-text-secondary placeholder:text-text-muted/60 w-full text-xs"
            />
          </div>

          <select
            value={going}
            onChange={(e) => setGoing(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-surface-elevated border border-border text-xs text-text-secondary outline-none cursor-pointer"
          >
            {GOING_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>

          <select
            value={dist}
            onChange={(e) => setDist(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-surface-elevated border border-border text-xs text-text-secondary outline-none cursor-pointer"
          >
            {DIST_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-surface-elevated border border-border text-xs text-text-secondary outline-none cursor-pointer"
          >
            {CLASS_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>

          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-text-muted">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-surface-elevated border border-border text-xs text-text-secondary outline-none cursor-pointer"
            >
              <option value="edge">Edge %</option>
              <option value="confidence">Confidence</option>
              <option value="time">Time</option>
              <option value="class">Class</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {view === "races" ? (
        <div className="bg-surface-card border border-border/60 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-border/40">
            <SectionHeader title={`Races (${races.length})`} subtitle="Today's fixtures matching your filters" accent />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border/40 bg-surface-elevated/50">
                  {["Time", "Track", "Race", "Class", "Dist", "Going", "Runners", "Type", "Top Pick", "Edge", "Conf.", "Predictability", "Action"].map((h) => (
                    <th key={h} className="py-3 px-3 text-left font-medium text-text-muted whitespace-nowrap first:pl-4 last:pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {races.map((race, i) => {
                  const topPick = race.runners_list?.[0];
                  return (
                    <tr key={race.id} className="border-b border-border/20 hover:bg-surface-elevated/50 transition-colors cursor-pointer group"
                      style={{ animationDelay: `${i * 40}ms` }}>
                      <td className="py-3 px-3 pl-4 font-mono text-text-secondary font-medium">{race.time}</td>
                      <td className="py-3 px-3 text-text-primary font-medium">{race.track}</td>
                      <td className="py-3 px-3 text-text-primary max-w-[140px] truncate">{race.name}</td>
                      <td className="py-3 px-3">
                        <Badge variant={race.class === "G1" ? "gold" : race.class === "G2" ? "info" : "muted"} size="sm">
                          {race.class}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 font-mono text-text-secondary">{race.distance}</td>
                      <td className="py-3 px-3 text-text-secondary">{race.going}</td>
                      <td className="py-3 px-3 font-mono text-text-secondary text-center">{race.runners}</td>
                      <td className="py-3 px-3">
                        <Badge variant={race.code === "Flat" ? "info" : race.code === "AW" ? "purple" : "gold"} size="sm">
                          {race.code}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-text-primary">{topPick?.name ?? "—"}</td>
                      <td className="py-3 px-3">{topPick ? <EdgeBadge edge={topPick.edge} /> : "—"}</td>
                      <td className="py-3 px-3">{topPick ? <ConfidenceBadge value={topPick.confidence} /> : "—"}</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <div className="w-16 h-1.5 bg-surface-elevated rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${race.predictabilityScore}%`,
                                backgroundColor: race.predictabilityScore >= 75 ? "#24D16F" : race.predictabilityScore >= 55 ? "#FFB547" : "#FF5C7A"
                              }}
                            />
                          </div>
                          <span className="font-mono text-[10px] text-text-muted">{race.predictabilityScore}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 pr-4">
                        <a href={`/races/${race.id}`} className="flex items-center gap-1 text-info text-[10px] hover:text-info/80 transition-colors opacity-0 group-hover:opacity-100">
                          Analyse <ChevronRight className="w-3 h-3" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-surface-card border border-border/60 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-border/40">
            <SectionHeader title={`Horses (${horses.length})`} subtitle="Matching your search criteria" accent />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border/40 bg-surface-elevated/50">
                  {["Horse", "Age/Sex", "Trainer", "OR", "Form", "Model %", "Market %", "Edge", "Going", "Distance", "Conf.", "Action"].map((h) => (
                    <th key={h} className="py-3 px-3 text-left font-medium text-text-muted whitespace-nowrap first:pl-4 last:pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {horses.map((horse) => (
                  <tr key={horse.id} className="border-b border-border/20 hover:bg-surface-elevated/50 transition-colors cursor-pointer group">
                    <td className="py-3 px-3 pl-4 font-medium text-text-primary">{horse.name}</td>
                    <td className="py-3 px-3 text-text-muted font-mono">{horse.age}{horse.sex}</td>
                    <td className="py-3 px-3 text-text-secondary">{horse.trainer}</td>
                    <td className="py-3 px-3 font-mono font-bold text-info">{horse.rating}</td>
                    <td className="py-3 px-3 font-mono text-text-secondary">{horse.form}</td>
                    <td className="py-3 px-3 font-mono font-bold text-positive">{horse.modelScore}%</td>
                    <td className="py-3 px-3 font-mono text-text-secondary">{horse.marketPct}%</td>
                    <td className="py-3 px-3"><EdgeBadge edge={horse.edge} /></td>
                    <td className="py-3 px-3 text-text-secondary">{horse.preferredGoing}</td>
                    <td className="py-3 px-3 text-text-secondary">{horse.preferredDistance}</td>
                    <td className="py-3 px-3"><ConfidenceBadge value={horse.confidence} /></td>
                    <td className="py-3 px-3 pr-4">
                      <a href={`/horses/${horse.id}`} className="flex items-center gap-1 text-info text-[10px] hover:text-info/80 transition-colors opacity-0 group-hover:opacity-100">
                        Profile <ChevronRight className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
