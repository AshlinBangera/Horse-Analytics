"use client";

import React, { useState } from "react";
import { Search, Calendar, ChevronDown, Bell, User, CloudSun, Filter, Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";

const TRACK_OPTIONS = ["All Tracks", "Newmarket", "Cheltenham", "Ascot", "Goodwood", "Kempton", "York", "Haydock"];
const CODE_OPTIONS = ["All Codes", "Flat", "NH", "Chase", "Hurdle", "AW"];

interface DropdownProps {
  value: string;
  options: string[];
  onChange: (v: string) => void;
  icon?: React.ReactNode;
}

function DropdownSelect({ value, options, onChange, icon }: DropdownProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-card border border-border hover:border-info/40 text-text-secondary hover:text-text-primary text-xs font-medium transition-all"
      >
        {icon}
        <span>{value}</span>
        <ChevronDown className="w-3 h-3 text-text-muted" />
      </button>
      {open && (
        <div className="absolute top-full mt-1 left-0 z-50 bg-surface-elevated border border-border rounded-lg shadow-elevated min-w-[140px] overflow-hidden">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => { onChange(opt); setOpen(false); }}
              className={cn(
                "w-full text-left px-3 py-2 text-xs transition-colors hover:bg-surface-card",
                value === opt ? "text-info" : "text-text-secondary"
              )}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Topbar() {
  const [track, setTrack] = useState("All Tracks");
  const [code, setCode] = useState("All Codes");
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 px-4 bg-bg-secondary/95 backdrop-blur border-b border-border/60 min-h-[60px]">
      {/* Search */}
      <div className={cn(
        "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-all",
        searchFocused
          ? "bg-surface-elevated border-info/50 w-72"
          : "bg-surface-card border-border w-56 hover:border-border/80"
      )}>
        <Search className="w-3.5 h-3.5 text-text-muted shrink-0" />
        <input
          type="text"
          placeholder="Search horses, races, tracks..."
          className="bg-transparent text-text-secondary placeholder:text-text-muted/60 outline-none w-full text-xs"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
        />
        {searchFocused && (
          <kbd className="text-[10px] text-text-muted bg-surface-card px-1.5 py-0.5 rounded border border-border">⌘K</kbd>
        )}
      </div>

      {/* Date picker */}
      <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-card border border-border hover:border-info/40 text-text-secondary hover:text-text-primary text-xs font-medium transition-all">
        <Calendar className="w-3.5 h-3.5 text-text-muted" />
        <span>April 12, 2024</span>
        <ChevronDown className="w-3 h-3 text-text-muted" />
      </button>

      {/* Track filter */}
      <DropdownSelect
        value={track}
        options={TRACK_OPTIONS}
        onChange={setTrack}
        icon={<Filter className="w-3 h-3" />}
      />

      {/* Code filter */}
      <DropdownSelect
        value={code}
        options={CODE_OPTIONS}
        onChange={setCode}
      />

      {/* Weather */}
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-card border border-border text-xs text-text-secondary">
        <CloudSun className="w-3.5 h-3.5 text-warning" />
        <span>14° Mostly Sunny</span>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Saved views */}
      <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-card border border-border hover:border-gold/40 text-text-secondary hover:text-gold text-xs font-medium transition-all">
        <Bookmark className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Saved Views</span>
      </button>

      {/* Notifications */}
      <button className="relative w-8 h-8 flex items-center justify-center rounded-lg bg-surface-card border border-border hover:border-info/40 text-text-secondary hover:text-text-primary transition-colors">
        <Bell className="w-4 h-4" />
        <span className="absolute top-1 right-1 w-2 h-2 bg-negative rounded-full" />
      </button>

      {/* Profile */}
      <button className="flex items-center gap-2 px-2 py-1 rounded-lg bg-surface-card border border-border hover:border-info/40 transition-colors">
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-info to-purple flex items-center justify-center">
          <User className="w-3 h-3 text-white" />
        </div>
        <span className="text-xs text-text-secondary hidden sm:inline">Analyst</span>
        <ChevronDown className="w-3 h-3 text-text-muted hidden sm:inline" />
      </button>
    </header>
  );
}
