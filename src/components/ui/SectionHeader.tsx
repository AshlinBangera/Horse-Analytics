import React from "react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
  accent?: boolean;
}

export function SectionHeader({ title, subtitle, actions, className, accent }: SectionHeaderProps) {
  return (
    <div className={cn("flex items-center justify-between", className)}>
      <div>
        <div className="flex items-center gap-2">
          {accent && <div className="w-0.5 h-4 bg-info rounded-full" />}
          <h2 className="text-sm font-semibold text-text-primary">{title}</h2>
        </div>
        {subtitle && (
          <p className="text-xs text-text-muted mt-0.5 ml-2.5">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
