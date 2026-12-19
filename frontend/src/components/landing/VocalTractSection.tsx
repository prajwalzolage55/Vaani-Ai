"use client";

import React, { useState } from "react";
import ScrollReveal from "./ScrollReveal";

interface RegionInfo {
  id: string;
  name: string;
  subtitle: string;
  examples: string[];
  sutra: string;
  desc: string;
  dot: { x: number; y: number };
  tonguePath: string;
}

const REGIONS: RegionInfo[] = [
  {
    id: "kanthya",
    name: "Kanthya",
    subtitle: "Guttural · Throat",
    examples: ["अ", "आ", "क", "ख", "ग", "घ", "ह"],
    sutra: "अकुहविसर्जनीयानां कण्ठः",
    desc: "The back of the tongue rises gently toward the soft palate near the throat opening.",
    dot: { x: 168, y: 204 },
    tonguePath: "M 132 252 Q 152 198 176 196 Q 214 214 268 214 Q 312 214 334 226 L 268 286 Q 190 294 132 252 Z",
  },
  {
    id: "talavya",
    name: "Talavya",
    subtitle: "Palatal · Hard Palate",
    examples: ["इ", "ई", "च", "छ", "ज", "य", "श"],
    sutra: "इचुयशानां तालु",
    desc: "The middle blade of the tongue arches smoothly upward toward the hard palate.",
    dot: { x: 226, y: 122 },
    tonguePath: "M 132 252 Q 168 180 224 128 Q 262 132 308 190 Q 328 212 340 222 L 268 286 Q 190 294 132 252 Z",
  },
  {
    id: "murdhanya",
    name: "Murdhanya",
    subtitle: "Retroflex · Roof of Palate",
    examples: ["ऋ", "ट", "ठ", "ड", "ण", "र", "ष"],
    sutra: "ऋटुरषाणां मूर्धा",
    desc: "The tongue tip curls cleanly backward to meet the high central dome of the palate.",
    dot: { x: 278, y: 112 },
    tonguePath: "M 132 252 Q 178 210 218 164 Q 252 126 276 118 Q 282 126 266 164 L 268 286 Q 190 294 132 252 Z",
  },
  {
    id: "dantya",
    name: "Dantya",
    subtitle: "Dental · Upper Teeth",
    examples: ["ऌ", "त", "थ", "द", "ध", "न", "ल", "स"],
    sutra: "ऌतुलसानां दन्ताः",
    desc: "The flat tongue tip rests lightly against the inner surface of the upper front teeth.",
    dot: { x: 344, y: 158 },
    tonguePath: "M 132 252 Q 186 218 242 184 Q 294 156 338 160 Q 344 166 336 184 L 268 286 Q 190 294 132 252 Z",
  },
  {
    id: "oshthya",
    name: "Oshthya",
    subtitle: "Labial · Both Lips",
    examples: ["उ", "ऊ", "प", "फ", "ब", "भ", "म"],
    sutra: "उपूपध्मानीयानामोष्ठौ",
    desc: "The tongue stays relaxed while the upper and lower lips round or seal cleanly together.",
    dot: { x: 388, y: 186 },
    tonguePath: "M 132 252 Q 190 228 248 216 Q 302 208 344 206 L 268 286 Q 190 294 132 252 Z",
  },
];

export default function VocalTractSection() {
  const [activeId, setActiveId] = useState<string>("murdhanya");
  const active = REGIONS.find((r) => r.id === activeId) || REGIONS[2];

  return (
    <section className="lp-section lp-section-alt" aria-labelledby="vocal-heading">
      <div className="lp-container">
        <ScrollReveal>
          <div className="lp-section-head">
            <div className="lp-eyebrow">
              <span className="lp-eyebrow-dot" />
              Sanskrit Phonetics
            </div>
            <h2 id="vocal-heading" className="lp-h2" style={{ marginBottom: "0.9rem" }}>
              Every Sound Has a Place.
            </h2>
            <p className="lp-lead">
              Discover how different Sanskrit sounds are formed through precise tongue and mouth positions. Select any traditional region to inspect its anatomy and examples.
            </p>
          </div>
        </ScrollReveal>

        <div className="lp-vocal-layout">
          {/* Left: 5 Traditional Regions Selector */}
          <div className="lp-region-list" role="tablist" aria-label="Five articulation regions">
            {REGIONS.map((region) => {
              const isSelected = region.id === activeId;
              return (
                <button
                  key={region.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`lp-region-btn ${isSelected ? "active" : ""}`}
                  onClick={() => setActiveId(region.id)}
                >
                  <div>
                    <div style={{ fontSize: "1.02rem", fontWeight: 600, color: "var(--lp-charcoal)" }}>
                      {region.name}
                    </div>
                    <div style={{ fontSize: "0.84rem", color: "var(--lp-muted)" }}>
                      {region.subtitle}
                    </div>
                  </div>
                  <span className="lp-deva" style={{ fontSize: "1.2rem", color: isSelected ? "var(--lp-terracotta-dark)" : "var(--lp-sand)" }}>
                    {region.examples.slice(0, 3).join(" ")}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Large Educational Vocal Tract Stage */}
          <div className="lp-vocal-stage">
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
              <div>
                <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--lp-terracotta)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Active Region
                </div>
                <h3 className="lp-h3" style={{ marginTop: "0.2rem" }}>
                  {active.name} — {active.subtitle}
                </h3>
              </div>
              <div className="lp-deva" style={{ padding: "0.42rem 0.9rem", borderRadius: "999px", background: "var(--lp-ivory)", border: "1px solid var(--lp-border)", fontSize: "0.92rem", color: "var(--lp-charcoal)" }}>
                {active.sutra}
              </div>
            </div>

            <svg
              viewBox="0 0 460 305"
              style={{ width: "100%", height: "auto", background: "var(--lp-ivory)", borderRadius: "var(--lp-radius-md)", border: "1px solid var(--lp-border)" }}
              aria-label={`Vocal tract diagram highlighting ${active.name}`}
            >
              {/* Head & throat cross-section silhouette */}
              <path
                d="M 105 292 L 105 180 C 105 90, 178 36, 272 44 C 332 50, 368 82, 392 122 L 372 146 L 398 166 L 382 184 L 388 198 L 366 218 L 336 226 C 308 260, 260 284, 198 292 Z"
                fill="#FFFFFF"
                stroke="#D8CFC1"
                strokeWidth="2"
              />
              {/* Nasal cavity hint */}
              <path d="M 182 104 Q 248 64 328 96 Q 290 112 224 108 Z" fill="#F0EBE3" />
              {/* Hard palate arch */}
              <path d="M 164 190 Q 222 86 340 144" fill="none" stroke="#A98B69" strokeWidth="3.5" strokeLinecap="round" />
              {/* Upper teeth */}
              <path d="M 336 144 L 348 168 L 338 170 Z" fill="#F8F6F1" stroke="#A98B69" strokeWidth="1.5" />
              {/* Lower jaw & teeth */}
              <path d="M 334 198 L 344 216 L 358 214 L 348 196 Z" fill="#F8F6F1" stroke="#A98B69" strokeWidth="1.5" />
              {/* Dynamic tongue shape */}
              <path
                d={active.tonguePath}
                fill="rgba(217, 107, 50, 0.16)"
                stroke="#D96B32"
                strokeWidth="2.5"
                style={{ transition: "d 260ms ease" }}
              />
              {/* All 5 reference dots */}
              {REGIONS.map((r) => {
                const isSel = r.id === activeId;
                return (
                  <g
                    key={r.id}
                    style={{ cursor: "pointer" }}
                    onClick={() => setActiveId(r.id)}
                  >
                    {isSel && (
                      <circle cx={r.dot.x} cy={r.dot.y} r="17" fill="rgba(217, 107, 50, 0.18)" />
                    )}
                    <circle
                      cx={r.dot.x}
                      cy={r.dot.y}
                      r={isSel ? 9 : 5.5}
                      fill={isSel ? "#D96B32" : "#A98B69"}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
              {/* Subtle region label near active dot */}
              <text
                x={active.dot.x - 10}
                y={Math.max(26, active.dot.y - 24)}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#171717"
              >
                {active.name}
              </text>
            </svg>

            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem", borderTop: "1px solid var(--lp-border)", paddingTop: "1rem" }}>
              <p style={{ fontSize: "0.9rem", color: "var(--lp-ink-soft)", maxWidth: "430px", lineHeight: 1.55 }}>
                {active.desc}
              </p>
              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                {active.examples.map((ch) => (
                  <span
                    key={ch}
                    className="lp-deva"
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "9px",
                      background: "var(--lp-beige)",
                      color: "var(--lp-charcoal)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.1rem",
                    }}
                  >
                    {ch}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
