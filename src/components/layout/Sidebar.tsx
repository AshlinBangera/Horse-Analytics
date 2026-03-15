"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Clock, Search, User, Users, Dumbbell,
  MapPin, TrendingUp, Briefcase, FlaskConical, Bell, FileBarChart,
  Settings, ChevronLeft, ChevronRight, Zap,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/races", label: "Today's Races", icon: Clock },
  { href: "/explorer", label: "Race Explorer", icon: Search },
  { href: "/horses", label: "Horse Profiles", icon: User },
  { href: "/jockeys", label: "Jockey Analytics", icon: Users },
  { href: "/trainers", label: "Trainer Analytics", icon: Dumbbell },
  { href: "/tracks", label: "Track Intelligence", icon: MapPin },
  { href: "/market", label: "Betting Market", icon: TrendingUp },
  { href: "/portfolio", label: "Portfolio", icon: Briefcase },
  { href: "/simulation", label: "Simulation Lab", icon: FlaskConical },
  { href: "/alerts", label: "Alerts", icon: Bell, badge: 3 },
  { href: "/reports", label: "Reports", icon: FileBarChart },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex flex-col bg-bg-secondary border-r border-border/60 transition-all duration-300 ease-in-out shrink-0 z-20",
        collapsed ? "w-16" : "w-56"
      )}
      style={{ height: "100vh", position: "sticky", top: 0 }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-border/60 min-h-[60px]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-info to-purple flex items-center justify-center shrink-0">
          <Zap className="w-4 h-4 text-white" fill="currentColor" />
        </div>
        {!collapsed && (
          <div className="flex flex-col">
            <span className="text-sm font-bold text-text-primary tracking-wide leading-none">
              EquiEdge
            </span>
            <span className="text-[10px] text-text-muted tracking-wider uppercase leading-tight">
              Analytics Pro
            </span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "ml-auto w-6 h-6 rounded flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-elevated transition-colors",
            collapsed && "ml-0 w-full"
          )}
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto scrollbar-hide py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 mx-2 my-0.5 rounded-lg text-sm transition-all duration-150 group relative",
                isActive
                  ? "bg-info/10 text-info border border-info/20"
                  : "text-text-secondary hover:text-text-primary hover:bg-surface-elevated"
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={cn("w-4 h-4 shrink-0", isActive ? "text-info" : "text-text-muted group-hover:text-text-secondary")} />
              {!collapsed && (
                <>
                  <span className="truncate font-medium">{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto bg-negative text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
              {collapsed && item.badge && (
                <span className="absolute top-1 right-1 bg-negative text-white text-[9px] font-bold rounded-full w-3.5 h-3.5 flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom info */}
      {!collapsed && (
        <div className="px-4 py-3 border-t border-border/60">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-positive animate-pulse" />
            <span className="text-[11px] text-text-muted">Live Data Active</span>
          </div>
          <div className="text-[10px] text-text-muted/60 mt-1">Updated 30s ago</div>
        </div>
      )}
    </aside>
  );
}
