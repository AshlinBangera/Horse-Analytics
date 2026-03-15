"use client";

import React, { useState } from "react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Badge } from "@/components/ui/Badge";
import { TabSwitcher } from "@/components/ui/TabSwitcher";
import { Bell, BellOff, ChevronRight, TrendingUp, AlertTriangle, CheckCircle2, Info, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

const ALERTS = [
  { id: 1, type: "value", title: "Thunder Bolt — Value Bet Identified", desc: "Market odds 3.5 vs fair odds 2.6. Edge +34.6%. Newmarket 12:30", time: "11:42", read: false, priority: "high" },
  { id: 2, type: "nr", title: "Non-Runner: Golden Arrow", desc: "Golden Arrow withdrawn from Newmarket 14:20. Race reduced to 7 runners.", time: "09:42", read: false, priority: "medium" },
  { id: 3, type: "going", title: "Going Change: Cheltenham", desc: "Official going changed to Soft, Good to Soft in places. 4 races affected.", time: "08:15", read: true, priority: "high" },
  { id: 4, type: "steamer", title: "Desert Rose — Market Move", desc: "Odds shortened from 6.0 → 4.5 in last 30 minutes. Possible stable confidence.", time: "11:28", read: false, priority: "high" },
  { id: 5, type: "model", title: "Iron Duke — Model Confidence 91%", desc: "Highest model confidence of the day. Champion Hurdle Cheltenham 13:05.", time: "10:00", read: true, priority: "medium" },
  { id: 6, type: "result", title: "Settlement: Thunder Bolt WON", desc: "Craven Trial Newmarket. Bet settled. +£300 P&L. CLV +12.4%.", time: "13:15", read: true, priority: "low" },
  { id: 7, type: "jockey", title: "Booking: Ryan Moore → Iron Duke", desc: "Champion jockey confirmed for today's G1. Positive booking signal.", time: "10:05", read: true, priority: "medium" },
  { id: 8, type: "value", title: "Stellar Wind — Each-Way Value", desc: "Kempton 15:45. Edge +35.1% on E/W terms. Model confidence 79%.", time: "11:50", read: false, priority: "high" },
];

const ALERT_RULES = [
  { id: 1, name: "Value Bet Alert", condition: "Edge > 20%", active: true, channel: "Push" },
  { id: 2, name: "Non-Runner Alert", condition: "Any NR declared", active: true, channel: "Push + Email" },
  { id: 3, name: "Going Change", condition: "Official going update", active: true, channel: "Push" },
  { id: 4, name: "Market Move", condition: "Odds shorten > 20%", active: true, channel: "Push" },
  { id: 5, name: "Model Signal", condition: "Confidence > 85%", active: false, channel: "Email" },
  { id: 6, name: "Jockey Booking", condition: "Champion jockey booked", active: true, channel: "Push" },
];

const typeConfig: Record<string, { color: string; bg: string; icon: React.ReactNode; label: string }> = {
  value: { color: "#24D16F", bg: "#24D16F1A", icon: <TrendingUp className="w-4 h-4" />, label: "Value" },
  nr: { color: "#FF5C7A", bg: "#FF5C7A1A", icon: <AlertTriangle className="w-4 h-4" />, label: "NR" },
  going: { color: "#FFB547", bg: "#FFB5471A", icon: <Info className="w-4 h-4" />, label: "Going" },
  steamer: { color: "#4DA3FF", bg: "#4DA3FF1A", icon: <TrendingUp className="w-4 h-4" />, label: "Market" },
  model: { color: "#8B7CFF", bg: "#8B7CFF1A", icon: <CheckCircle2 className="w-4 h-4" />, label: "Model" },
  result: { color: "#D9B65B", bg: "#D9B65B1A", icon: <CheckCircle2 className="w-4 h-4" />, label: "Result" },
  jockey: { color: "#24D16F", bg: "#24D16F1A", icon: <CheckCircle2 className="w-4 h-4" />, label: "Jockey" },
};

export default function AlertsPage() {
  const [tab, setTab] = useState("all");
  const [alerts, setAlerts] = useState(ALERTS);
  const [rules, setRules] = useState(ALERT_RULES);

  const unread = alerts.filter((a) => !a.read).length;
  const filtered = tab === "all" ? alerts : tab === "unread" ? alerts.filter((a) => !a.read) : alerts.filter((a) => a.type === tab);

  return (
    <div className="p-5 space-y-5 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Alerts</h1>
          <p className="text-sm text-text-muted mt-1">Race intelligence and market notifications</p>
        </div>
        <div className="flex items-center gap-3">
          {unread > 0 && (
            <Badge variant="negative" size="md">{unread} unread</Badge>
          )}
          <button
            onClick={() => setAlerts((a) => a.map((x) => ({ ...x, read: true })))}
            className="px-3 py-1.5 rounded-lg bg-surface-card border border-border text-xs text-text-secondary hover:text-text-primary transition-colors"
          >
            Mark all read
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Alerts Feed */}
        <div className="lg:col-span-2 space-y-3">
          <div className="bg-surface-card border border-border/60 rounded-xl p-4">
            <div className="mb-4">
              <TabSwitcher
                tabs={[
                  { id: "all", label: "All", badge: alerts.length },
                  { id: "unread", label: "Unread", badge: unread },
                  { id: "value", label: "Value" },
                  { id: "nr", label: "NR" },
                  { id: "going", label: "Going" },
                ]}
                active={tab}
                onChange={setTab}
                variant="underline"
              />
            </div>

            <div className="space-y-2">
              {filtered.map((alert) => {
                const cfg = typeConfig[alert.type] || typeConfig.value;
                return (
                  <div
                    key={alert.id}
                    className={cn(
                      "flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer hover:border-border",
                      alert.read ? "bg-transparent border-border/30" : "bg-surface-elevated border-border/60"
                    )}
                    onClick={() => setAlerts((a) => a.map((x) => x.id === alert.id ? { ...x, read: true } : x))}
                  >
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ color: cfg.color, background: cfg.bg }}>
                      {cfg.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={cn("text-sm font-medium leading-snug", alert.read ? "text-text-secondary" : "text-text-primary")}>
                        {alert.title}
                      </div>
                      <div className="text-xs text-text-muted mt-1 leading-relaxed">{alert.desc}</div>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[10px] text-text-muted">{alert.time}</span>
                        <Badge
                          variant={alert.priority === "high" ? "negative" : alert.priority === "medium" ? "warning" : "muted"}
                          size="sm"
                        >
                          {alert.priority}
                        </Badge>
                      </div>
                    </div>
                    {!alert.read && (
                      <div className="w-2 h-2 rounded-full bg-info mt-1 shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Alert Rules */}
        <div className="space-y-4">
          <div className="bg-surface-card border border-border/60 rounded-xl p-4">
            <SectionHeader title="Alert Rules" subtitle="Configure your notifications" accent className="mb-4" />
            <div className="space-y-3">
              {rules.map((rule) => (
                <div key={rule.id} className="flex items-center gap-3 p-3 rounded-lg bg-surface-elevated border border-border/40">
                  <button
                    onClick={() => setRules((r) => r.map((x) => x.id === rule.id ? { ...x, active: !x.active } : x))}
                    className={cn(
                      "w-8 h-4 rounded-full transition-colors relative shrink-0",
                      rule.active ? "bg-positive" : "bg-border"
                    )}
                  >
                    <div className={cn(
                      "absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform",
                      rule.active ? "translate-x-4" : "translate-x-0.5"
                    )} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-text-primary">{rule.name}</div>
                    <div className="text-[10px] text-text-muted">{rule.condition}</div>
                  </div>
                  <Badge variant="muted" size="sm">{rule.channel}</Badge>
                </div>
              ))}
            </div>
            <button className="mt-3 w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-dashed border-border text-xs text-text-muted hover:text-text-secondary hover:border-border/80 transition-colors">
              <Plus className="w-3.5 h-3.5" />
              Add rule
            </button>
          </div>

          {/* Summary */}
          <div className="bg-surface-card border border-border/60 rounded-xl p-4">
            <SectionHeader title="Today's Summary" accent className="mb-3" />
            <div className="space-y-2">
              {[
                { label: "Value Bets Found", value: "5", color: "#24D16F" },
                { label: "Non-Runners", value: "2", color: "#FF5C7A" },
                { label: "Going Changes", value: "1", color: "#FFB547" },
                { label: "Market Moves", value: "3", color: "#4DA3FF" },
                { label: "Model Signals", value: "4", color: "#8B7CFF" },
              ].map((s) => (
                <div key={s.label} className="flex items-center justify-between py-1.5 border-b border-border/30 last:border-0">
                  <span className="text-xs text-text-secondary">{s.label}</span>
                  <span className="text-sm font-bold font-mono" style={{ color: s.color }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
