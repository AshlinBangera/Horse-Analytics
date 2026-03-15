"use client";

import React, { useState } from "react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { Bell, Shield, Palette, Database, User, Zap, ChevronRight, Check } from "lucide-react";

const SETTINGS_SECTIONS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "alerts", label: "Notifications", icon: Bell },
  { id: "data", label: "Data & API", icon: Database },
  { id: "model", label: "Model Settings", icon: Zap },
  { id: "security", label: "Security", icon: Shield },
];

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={cn("w-10 h-5 rounded-full transition-colors relative", checked ? "bg-positive" : "bg-border")}
    >
      <div className={cn("absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform", checked ? "translate-x-5" : "translate-x-0.5")} />
    </button>
  );
}

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("appearance");
  const [settings, setSettings] = useState({
    darkMode: true, colorblindMode: false, compactView: false,
    pushNotifs: true, emailNotifs: false, valueBetAlerts: true, nrAlerts: true,
    modelConfThreshold: 75, edgeThreshold: 15, stakeUnit: 50,
    apiKey: "eq_live_••••••••••••••••",
    twoFactor: false, sessionTimeout: "4h",
  });

  const set = (key: string, value: unknown) => setSettings((s) => ({ ...s, [key]: value }));

  return (
    <div className="p-5 max-w-[1100px] mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-text-primary">Settings</h1>
        <p className="text-sm text-text-muted mt-1">Configure your analytics workspace</p>
      </div>

      <div className="flex gap-5">
        {/* Sidebar */}
        <div className="w-48 shrink-0">
          <nav className="space-y-1">
            {SETTINGS_SECTIONS.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => setActiveSection(s.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all",
                    activeSection === s.id
                      ? "bg-info/10 text-info border border-info/20"
                      : "text-text-secondary hover:text-text-primary hover:bg-surface-elevated"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {s.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-4">
          {activeSection === "appearance" && (
            <div className="bg-surface-card border border-border/60 rounded-xl p-5 space-y-5">
              <SectionHeader title="Appearance" subtitle="Customize your visual workspace" accent />
              <div className="space-y-4">
                {[
                  { key: "darkMode", label: "Dark Mode", desc: "Premium dark interface (recommended)", val: settings.darkMode },
                  { key: "colorblindMode", label: "Colorblind-Safe Mode", desc: "Use alternative color palette for accessibility", val: settings.colorblindMode },
                  { key: "compactView", label: "Compact View", desc: "Reduce spacing for more data density", val: settings.compactView },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between py-3 border-b border-border/30 last:border-0">
                    <div>
                      <div className="text-sm font-medium text-text-primary">{item.label}</div>
                      <div className="text-xs text-text-muted mt-0.5">{item.desc}</div>
                    </div>
                    <Toggle checked={item.val} onChange={(v) => set(item.key, v)} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === "model" && (
            <div className="bg-surface-card border border-border/60 rounded-xl p-5 space-y-5">
              <SectionHeader title="Model Settings" subtitle="Configure prediction thresholds and staking" accent />
              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-text-primary">Model Confidence Threshold</span>
                    <span className="text-sm font-mono font-bold text-info">{settings.modelConfThreshold}%</span>
                  </div>
                  <input type="range" min={50} max={95} value={settings.modelConfThreshold}
                    onChange={(e) => set("modelConfThreshold", +e.target.value)}
                    className="w-full accent-info" />
                  <div className="flex justify-between text-[10px] text-text-muted mt-1">
                    <span>50% (Aggressive)</span><span>95% (Conservative)</span>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-text-primary">Minimum Edge Threshold</span>
                    <span className="text-sm font-mono font-bold text-positive">{settings.edgeThreshold}%</span>
                  </div>
                  <input type="range" min={5} max={40} value={settings.edgeThreshold}
                    onChange={(e) => set("edgeThreshold", +e.target.value)}
                    className="w-full accent-positive" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-text-primary">Base Stake Unit (£)</span>
                    <span className="text-sm font-mono font-bold text-gold">£{settings.stakeUnit}</span>
                  </div>
                  <input type="range" min={10} max={500} step={10} value={settings.stakeUnit}
                    onChange={(e) => set("stakeUnit", +e.target.value)}
                    className="w-full accent-gold" />
                </div>
              </div>
            </div>
          )}

          {(activeSection === "profile" || activeSection === "alerts" || activeSection === "data" || activeSection === "security") && (
            <div className="bg-surface-card border border-border/60 rounded-xl p-5">
              <SectionHeader title={SETTINGS_SECTIONS.find((s) => s.id === activeSection)?.label ?? ""} accent />
              <div className="mt-4 flex items-center justify-center py-12 text-text-muted text-sm">
                Settings panel coming soon
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button className="px-4 py-2 rounded-lg bg-surface-elevated border border-border text-xs text-text-secondary hover:text-text-primary transition-colors">
              Reset defaults
            </button>
            <button className="px-4 py-2 rounded-lg bg-info text-white text-xs font-medium hover:bg-info/90 transition-colors flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              Save changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
