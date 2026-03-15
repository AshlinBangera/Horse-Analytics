"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface Tab {
  id: string;
  label: string;
  badge?: number;
}

interface TabSwitcherProps {
  tabs: Tab[];
  active: string;
  onChange: (id: string) => void;
  size?: "sm" | "md";
  variant?: "pills" | "underline" | "buttons";
  className?: string;
}

export function TabSwitcher({ tabs, active, onChange, size = "sm", variant = "pills", className }: TabSwitcherProps) {
  if (variant === "underline") {
    return (
      <div className={cn("flex items-center gap-0 border-b border-border/60", className)}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              "px-4 py-2.5 text-xs font-medium transition-all relative",
              active === tab.id
                ? "text-info"
                : "text-text-muted hover:text-text-secondary"
            )}
          >
            {tab.label}
            {tab.badge !== undefined && (
              <span className="ml-1.5 bg-info/20 text-info text-[10px] rounded px-1">{tab.badge}</span>
            )}
            {active === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-info rounded-full" />
            )}
          </button>
        ))}
      </div>
    );
  }

  if (variant === "buttons") {
    return (
      <div className={cn("flex items-center gap-1 p-1 bg-surface-card rounded-lg border border-border/60", className)}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              "px-3 py-1 rounded text-xs font-medium transition-all",
              active === tab.id
                ? "bg-info text-white shadow-sm"
                : "text-text-muted hover:text-text-secondary hover:bg-surface-elevated"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
    );
  }

  // pills (default)
  return (
    <div className={cn("flex items-center gap-1", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "px-3 py-1 rounded-full font-medium transition-all",
            size === "sm" ? "text-[11px]" : "text-xs",
            active === tab.id
              ? "bg-info/15 text-info border border-info/30"
              : "text-text-muted hover:text-text-secondary hover:bg-surface-elevated border border-transparent"
          )}
        >
          {tab.label}
          {tab.badge !== undefined && (
            <span className="ml-1 bg-info/20 text-info text-[10px] rounded px-1">{tab.badge}</span>
          )}
        </button>
      ))}
    </div>
  );
}
