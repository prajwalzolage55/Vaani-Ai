"use client";

import React, { useId, useState } from "react";
import type { AttemptRecord } from "@/types/vaani";

interface AccuracyChartProps {
  attempts: AttemptRecord[];
}

export default function AccuracyChart({ attempts }: AccuracyChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const uid = useId().replace(/:/g, "");
  const limeGradId = `limeBarGrad-${uid}`;

  const chronological = [...attempts]
    .sort((a, b) => {
      const ta = a.created_at ? Date.parse(a.created_at) : 0;
      const tb = b.created_at ? Date.parse(b.created_at) : 0;
      return (Number.isNaN(ta) ? 0 : ta) - (Number.isNaN(tb) ? 0 : tb);
    })
    .slice(-12);
  const hasData = chronological.length > 0;

  if (!hasData) {
    return (
      <div
        id="chart-empty-state"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "220px",
          textAlign: "center",
          padding: "1.5rem",
          color: "var(--text-muted)",
          background: "var(--bg-subtle)",
          borderRadius: "var(--radius-md)",
        }}
      >
        <div style={{ fontWeight: 600, color: "var(--text-primary)", marginBottom: "0.25rem", fontSize: "0.94rem" }}>
          No pronunciation sessions yet
        </div>
        <div style={{ fontSize: "0.83rem" }}>
          Complete a guided or free recitation to visualize your score bars here.
        </div>
      </div>
    );
  }

  const slotCount = Math.max(8, chronological.length);
  const width = 660;
  const height = 220;
  const padL = 38;
  const padR = 14;
  const padT = 36;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const slotW = plotW / slotCount;
  const barW = Math.min(34, Math.max(18, slotW * 0.62));

  const activeIdx = hoverIdx !== null ? hoverIdx : chronological.length - 1;

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: "100%", height: "225px", overflow: "visible" }}
        aria-label="Pronunciation Accuracy Bar Chart"
      >
        <defs>
          <linearGradient id={limeGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
        </defs>

        {[0, 25, 50, 75, 100].map((tick) => {
          const y = padT + (1 - tick / 100) * plotH;
          return (
            <g key={tick}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#f2efec" strokeWidth="1" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#8a8f96" fontWeight="500">
                {tick}%
              </text>
            </g>
          );
        })}

        {chronological.map((item, idx) => {
          const score = Math.max(4, Math.min(100, Math.round(item.score || 0)));
          const barH = (score / 100) * plotH;
          const cx = padL + idx * slotW + slotW / 2;
          const x = cx - barW / 2;
          const y = padT + plotH - barH;
          const isActive = idx === activeIdx;

          return (
            <g
              key={item._id || idx}
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
            >
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={10}
                fill={isActive ? `url(#${limeGradId})` : "#f3efec"}
                style={{ transition: "fill 160ms ease" }}
              />

              <text
                x={cx}
                y={height - 6}
                textAnchor="middle"
                fontSize="10"
                fill={isActive ? "#141517" : "#8a8f96"}
                fontWeight={isActive ? "600" : "500"}
              >
                #{idx + 1}
              </text>

              {isActive && (
                <g transform={`translate(${cx}, ${Math.max(16, y - 10)})`}>
                  <rect x="-32" y="-22" width="64" height="22" rx="11" fill="#141517" />
                  <polygon points="-4,0 4,0 0,4" fill="#141517" />
                  <text
                    x="0"
                    y="-7"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#ffffff"
                  >
                    {score}%
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
