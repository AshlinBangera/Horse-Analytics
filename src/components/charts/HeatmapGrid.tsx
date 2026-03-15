"use client";

import React, { useState } from "react";
import { HEATMAP_DATA, HEATMAP_TIMES, HEATMAP_TRACKS } from "@/lib/mockData";
import { heatmapColor } from "@/lib/utils";
import { TabSwitcher } from "@/components/ui/TabSwitcher";

export function HeatmapGrid() {
  const [mode, setMode] = useState("edge");
  const [hovered, setHovered] = useState<{ t: number; tr: number } | null>(null);

  return (
    <div>
      <div className="flex items-center justify-end mb-3">
        <TabSwitcher
          tabs={[
            { id: "edge", label: "Edge" },
            { id: "track", label: "Tracks" },
            { id: "reality", label: "Runners" },
          ]}
          active={mode}
          onChange={setMode}
          size="sm"
        />
      </div>

      <div className="relative overflow-x-auto">
        <div className="flex">
          {/* Time labels */}
          <div className="flex flex-col gap-1 mr-2 pt-6">
            {HEATMAP_TIMES.map((t) => (
              <div key={t} className="text-[10px] text-text-muted h-8 flex items-center justify-end pr-1 whitespace-nowrap">
                {t}
              </div>
            ))}
          </div>

          <div className="flex-1">
            {/* Track labels */}
            <div className="flex gap-1 mb-1">
              {HEATMAP_TRACKS.map((tr) => (
                <div key={tr} className="flex-1 text-[9px] text-text-muted text-center truncate px-0.5">
                  {tr.substring(0, 3)}
                </div>
              ))}
            </div>

            {/* Grid */}
            {HEATMAP_DATA.map((row, timeIdx) => (
              <div key={timeIdx} className="flex gap-1 mb-1">
                {row.map((cell, trackIdx) => {
                  const isHovered = hovered?.t === timeIdx && hovered?.tr === trackIdx;
                  const color = heatmapColor(cell.edge);
                  return (
                    <div
                      key={trackIdx}
                      className="heatmap-cell flex-1 h-8 rounded-sm cursor-pointer"
                      style={{ backgroundColor: color, opacity: isHovered ? 1 : 0.85 }}
                      onMouseEnter={() => setHovered({ t: timeIdx, tr: trackIdx })}
                      onMouseLeave={() => setHovered(null)}
                      title={`${HEATMAP_TRACKS[trackIdx]} ${HEATMAP_TIMES[timeIdx]}: ${(cell.edge * 100).toFixed(0)}% edge`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2 mt-3 justify-center">
          <span className="text-[10px] text-text-muted">Low Edge</span>
          <div className="flex gap-0.5">
            {[0, 0.15, 0.3, 0.5, 0.7, 0.85, 1].map((v) => (
              <div key={v} className="w-4 h-2 rounded-sm" style={{ backgroundColor: heatmapColor(v) }} />
            ))}
          </div>
          <span className="text-[10px] text-text-muted">High Edge</span>
        </div>
      </div>
    </div>
  );
}
