"use client";

import React, { useId } from "react";

interface SthanaMeta {
  x: number;
  y: number;
  name: string;
  sutra: string;
  markers?: string[];
}

const KEY_ALIASES: Record<string, string> = {
  "dantoṣṭhya": "dantoshthya",
  dantoshthya: "dantoshthya",
  "kanthatālavya": "kanthatalavya",
  kanthatalavya: "kanthatalavya",
  "kanthoṣṭhya": "kanthoshthya",
  kanthoshthya: "kanthoshthya",
  nasika: "nasikya",
  nasikya: "nasikya",
};

const STHANA_COORDS: Record<string, SthanaMeta> = {
  kanthya: { x: 195, y: 255, name: "Kanthya · Throat", sutra: "अकुहविसर्जनीयानां कण्ठः" },
  talavya: { x: 260, y: 155, name: "Talavya · Hard Palate", sutra: "इचुयशानां तालु" },
  murdhanya: { x: 320, y: 145, name: "Murdhanya · Roof of Palate", sutra: "ऋटुरषाणां मूर्धा" },
  dantya: { x: 378, y: 190, name: "Dantya · Upper Teeth", sutra: "ऌतुलसानां दन्ताः" },
  oshthya: { x: 425, y: 215, name: "Oshthya · Lips", sutra: "उपूपध्मानीयानामोष्ठौ" },
  nasikya: { x: 335, y: 112, name: "Nasikya · Nasal Cavity", sutra: "ञमङणननां नासिका च" },
  dantoshthya: { x: 400, y: 222, name: "Dantoshthya · Teeth & Lips", sutra: "वकारस्य दन्तोष्ठम्" },
  kanthatalavya: {
    x: 228,
    y: 205,
    name: "Kanthatalavya · Throat & Palate",
    sutra: "एदैतोः कण्ठतालु",
    markers: ["kanthya", "talavya"],
  },
  kanthoshthya: {
    x: 310,
    y: 235,
    name: "Kanthoshthya · Throat & Lips",
    sutra: "ओदौतोः कण्ठोष्ठम्",
    markers: ["kanthya", "oshthya"],
  },
};

const TONGUE_PATHS: Record<string, string> = {
  neutral: "M 180 290 Q 220 280 260 250 Q 300 230 330 225 Q 360 230 380 250 L 320 320 Q 240 330 180 290 Z",
  dantya: "M 180 290 Q 220 280 260 240 Q 310 210 368 194 Q 374 198 370 215 L 320 320 Q 240 330 180 290 Z",
  murdhanya: "M 180 290 Q 220 280 250 230 Q 280 180 310 155 Q 318 160 305 185 L 320 320 Q 240 330 180 290 Z",
  talavya: "M 180 290 Q 210 260 255 172 Q 280 170 320 195 Q 350 220 360 240 L 320 320 Q 240 330 180 290 Z",
  kanthya: "M 180 290 Q 200 230 215 210 Q 230 230 270 245 Q 320 240 350 250 L 320 320 Q 240 330 180 290 Z",
  oshthya: "M 180 290 Q 220 280 260 255 Q 310 245 350 240 Q 375 240 385 245 L 320 320 Q 240 330 180 290 Z",
  nasikya: "M 180 290 Q 215 270 255 235 Q 295 215 335 218 Q 365 224 378 242 L 320 320 Q 240 330 180 290 Z",
  dantoshthya: "M 180 290 Q 220 280 260 250 Q 310 238 355 232 Q 382 225 392 228 L 320 320 Q 240 330 180 290 Z",
  kanthatalavya: "M 180 290 Q 205 235 245 188 Q 280 182 320 208 Q 350 225 365 245 L 320 320 Q 240 330 180 290 Z",
  kanthoshthya: "M 180 290 Q 202 235 225 220 Q 270 240 325 242 Q 365 242 385 246 L 320 320 Q 240 330 180 290 Z",
};

function normalizeKey(raw?: string | null): string {
  const lower = (raw || "kanthya").toLowerCase().trim();
  return KEY_ALIASES[lower] || lower;
}

export interface SthanaDiagramProps {
  expectedSthana?: string;
  heardSthana?: string | null;
  customLabel?: string;
  emptyBannerTitle?: string;
}

const MARKER_NODES = [
  { key: "kanthya", cx: 195, cy: 255, rDot: 7, rPulse: 14, label: "१. कण्ठ्य", lx: -14, ly: 6, anchor: "end" as const },
  { key: "talavya", cx: 260, cy: 155, rDot: 7, rPulse: 14, label: "२. तालव्य", lx: -12, ly: -14, anchor: "end" as const },
  { key: "murdhanya", cx: 320, cy: 145, rDot: 7, rPulse: 14, label: "३. मूर्धन्य", lx: 8, ly: -16, anchor: "start" as const },
  { key: "dantya", cx: 378, cy: 190, rDot: 7, rPulse: 14, label: "४. दन्त्य", lx: 12, ly: -12, anchor: "start" as const },
  { key: "oshthya", cx: 425, cy: 215, rDot: 7, rPulse: 14, label: "५. ओष्ठ्य", lx: 16, ly: 5, anchor: "start" as const },
  { key: "nasikya", cx: 335, cy: 118, rDot: 5.5, rPulse: 11 },
  { key: "dantoshthya", cx: 400, cy: 222, rDot: 5.5, rPulse: 11 },
];

export default function SthanaDiagram({
  expectedSthana = "kanthya",
  heardSthana = null,
  customLabel,
  emptyBannerTitle,
}: SthanaDiagramProps) {
  const uid = useId().replace(/:/g, "");
  const tongueGradId = `tongueGrad-${uid}`;
  const glowGoldId = `glowGold-${uid}`;
  const arrowHeadId = `arrowHead-${uid}`;

  const expKey = normalizeKey(expectedSthana);
  const hrdKey = heardSthana ? normalizeKey(heardSthana) : "";

  const expMeta = STHANA_COORDS[expKey];
  const hrdMeta = hrdKey ? STHANA_COORDS[hrdKey] : undefined;

  const expMarkers = new Set(expMeta?.markers || [expKey]);
  const isCompareMismatch = Boolean(hrdKey && hrdKey !== expKey);
  const hrdMarkers = new Set(isCompareMismatch ? hrdMeta?.markers || [hrdKey] : []);

  const tonguePath = TONGUE_PATHS[expKey] || TONGUE_PATHS.neutral;
  const bannerTitle = customLabel || expMeta?.name || emptyBannerTitle || expectedSthana;
  const bannerSutra = expMeta?.sutra || "";

  const startCoord = isCompareMismatch ? STHANA_COORDS[hrdKey] : undefined;
  const endCoord = isCompareMismatch ? STHANA_COORDS[expKey] : undefined;

  return (
    <>
      <div className="sutra-banner">
        <div className="sutra-title">{bannerTitle}</div>
        {bannerSutra && <div className="sutra-text deva-text">{bannerSutra}</div>}
      </div>

      <div className="sthana-svg-container">
        <svg
          viewBox="0 0 500 380"
          className="sthana-svg"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Pāṇinian vocal tract place of articulation diagram"
        >
          <defs>
            <linearGradient id={tongueGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E57373" />
              <stop offset="100%" stopColor="#C62828" />
            </linearGradient>
            <filter id={glowGoldId} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <marker id={arrowHeadId} markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto">
              <path d="M0,0 L0,6 L6,3 z" fill="#059669" />
            </marker>
          </defs>

          <rect width="100%" height="100%" fill="transparent" />

          {/* Outer Facial Profile & Throat Silhouette */}
          <path
            d="M 280 40 Q 330 50 370 85 Q 400 115 410 145 Q 425 170 415 185 Q 440 200 445 215 Q 440 225 425 228 Q 445 240 435 260 Q 415 285 390 295 Q 370 330 350 360 L 150 360 L 150 300 Q 160 240 180 200 Q 210 130 250 70 Z"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="2"
          />

          {/* Nasal Cavity */}
          <path
            d="M 320 80 Q 370 85 385 130 Q 350 145 300 140 Q 280 110 320 80 Z"
            fill="#F1F5F9"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          <text
            x="352"
            y="108"
            fontFamily="'Eczar', serif"
            fontSize="11"
            fontWeight="700"
            fill="#64748B"
            textAnchor="middle"
            style={{ paintOrder: "stroke", stroke: "#F1F5F9", strokeWidth: 3.5 }}
          >
            नासिक्य
          </text>

          {/* Hard & Soft Palate Contour */}
          <path
            d="M 175 285 Q 185 240 210 200 Q 250 140 315 142 Q 360 145 380 180 L 380 200"
            fill="none"
            stroke="#475569"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Upper Teeth */}
          <path
            d="M 374 180 L 378 198 L 386 198 L 383 180 Z"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="1.8"
          />

          {/* Upper & Lower Lips */}
          <path d="M 405 200 Q 435 208 425 218 L 398 215 Z" fill="#F87171" stroke="#DC2626" strokeWidth="1.5" />
          <path d="M 400 230 Q 430 232 420 248 L 392 242 Z" fill="#F87171" stroke="#DC2626" strokeWidth="1.5" />

          {/* Glottis */}
          <path
            d="M 160 350 Q 175 300 180 260 Q 185 220 200 180"
            fill="none"
            stroke="#E65100"
            strokeWidth="2"
            strokeDasharray="4,4"
            opacity="0.6"
          />
          <text
            x="140"
            y="346"
            fontFamily="'Plus Jakarta Sans', sans-serif"
            fontSize="11"
            fontWeight="700"
            fill="#C2410C"
            textAnchor="end"
            style={{ paintOrder: "stroke", stroke: "#FFFFFF", strokeWidth: 4 }}
          >
            स्वरतन्त्री (Glottis)
          </text>

          {/* Dynamic Tongue */}
          <path
            d={tonguePath}
            fill={`url(#${tongueGradId})`}
            stroke="#DC2626"
            strokeWidth="2.2"
            style={{ transition: "all 0.45s cubic-bezier(0.4, 0, 0.2, 1)" }}
          />

          {/* Articulation Markers */}
          {MARKER_NODES.map((node) => {
            const isHeard = hrdMarkers.has(node.key);
            const isExpected = expMarkers.has(node.key);
            const isActive = isHeard || isExpected;
            const color = isHeard ? "#DC2626" : isExpected ? (isCompareMismatch ? "#059669" : "#EA580C") : "#E65100";

            return (
              <g key={node.key} className="sthana-marker" transform={`translate(${node.cx}, ${node.cy})`}>
                <circle
                  className="ring-pulse"
                  r={node.rPulse}
                  fill={color}
                  opacity={isActive ? 0.6 : 0.18}
                  filter={isActive ? `url(#${glowGoldId})` : undefined}
                />
                <circle
                  className="core-dot"
                  r={isActive ? 9 : 6.5}
                  fill={color}
                  stroke="#FFF"
                  strokeWidth="2"
                />
                {node.label && (
                  <text
                    x={node.lx}
                    y={node.ly}
                    fontFamily="'Eczar', serif"
                    fontSize="12.5"
                    fontWeight="700"
                    fill="#0F172A"
                    textAnchor={node.anchor}
                    style={{ paintOrder: "stroke", stroke: "#FFFFFF", strokeWidth: 4, strokeLinejoin: "round" }}
                  >
                    {node.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Comparison Shift Arrow & Non-Overlapping Top Callout Pill */}
          {startCoord && endCoord && (
            <g>
              <path
                d={`M ${startCoord.x} ${startCoord.y} Q ${(startCoord.x + endCoord.x) / 2} ${Math.min(startCoord.y, endCoord.y) - 25} ${endCoord.x} ${endCoord.y}`}
                fill="none"
                stroke="#059669"
                strokeWidth="3"
                strokeDasharray="6,4"
                markerEnd={`url(#${arrowHeadId})`}
              />
              <rect
                x="130"
                y="10"
                width="240"
                height="26"
                rx="13"
                fill="#ECFDF5"
                stroke="#A7F3D0"
                strokeWidth="1.5"
              />
              <text
                x="250"
                y="27"
                fill="#047857"
                fontFamily="'Plus Jakarta Sans', sans-serif"
                fontSize="11.5"
                fontWeight="700"
                textAnchor="middle"
              >
                स्थानान्तरणम् · Shift Tongue Here
              </text>
            </g>
          )}
        </svg>
      </div>
    </>
  );
}
