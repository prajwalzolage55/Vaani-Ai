"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { speakSanskritText } from "@/lib/speech";
import { useToast } from "@/context/ToastContext";

const HERO_CONTRASTS = [
  {
    id: "t-t",
    label: "त vs ट",
    speak: "त ट",
    left: { char: "त", name: "Dental", site: "Upper teeth", activeSite: "dantya" },
    right: { char: "ट", name: "Retroflex", site: "Palate roof", activeSite: "murdhanya" },
    sutra: "ऌतुलसानां दन्ताः · ऋटुरषाणां मूर्धा",
  },
  {
    id: "k-kh",
    label: "क vs ख",
    speak: "क ख",
    left: { char: "क", name: "Soft stop", site: "Minimal breath", activeSite: "kanthya" },
    right: { char: "ख", name: "Aspirated", site: "Warm breath burst", activeSite: "kanthya" },
    sutra: "अकुहविसर्जनीयानां कण्ठः",
  },
  {
    id: "s-sh",
    label: "श · ष · स",
    speak: "श ष स",
    left: { char: "श", name: "Palatal", site: "Hard palate", activeSite: "talavya" },
    right: { char: "ष", name: "Retroflex", site: "Palate dome", activeSite: "murdhanya" },
    sutra: "इचुयशानां तालु · ऋटुरषाणां मूर्धा",
  },
] as const;

const DOT_POS: Record<string, { cx: number; cy: number }> = {
  kanthya: { cx: 66, cy: 98 },
  talavya: { cx: 92, cy: 52 },
  murdhanya: { cx: 120, cy: 48 },
  dantya: { cx: 146, cy: 70 },
  oshthya: { cx: 164, cy: 84 },
};

export default function HeroSection() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const active = HERO_CONTRASTS[idx];
  const leftDot = DOT_POS[active.left.activeSite] || DOT_POS.dantya;
  const rightDot = DOT_POS[active.right.activeSite] || DOT_POS.murdhanya;

  function handleListen() {
    setPlaying(true);
    speakSanskritText(active.speak, {
      onNoVoice: () => showToast("Using your device voice for audio preview.", "info"),
      onEnd: () => setPlaying(false),
    });
    setTimeout(() => setPlaying(false), 1100);
  }

  return (
    <section className="lp-hero" aria-labelledby="hero-heading">
      <div className="lp-container">
        <div className="lp-hero-grid">
          {/* Left: Editorial Headline & CTAs */}
          <div>
            <div className="lp-eyebrow">
              <span className="lp-eyebrow-dot" />
              The Art of Learning Sanskrit
            </div>

            <h1 id="hero-heading" className="lp-h1">
              Discover Sanskrit.
              <br />
              Understand Every Sound.
            </h1>

            <p className="lp-lead" style={{ marginTop: "1.4rem", maxWidth: "520px" }}>
              Learn Sanskrit pronunciation, explore its beautiful alphabet, understand phonetics and discover ancient knowledge through one intelligent learning platform.
            </p>

            <div className="lp-hero-actions">
              <Link href={user ? "/dashboard" : "/login"} className="lp-btn lp-btn-primary">
                {user ? "Open Studio" : "Start Learning Free"}
              </Link>
              <a href="#ecosystem" className="lp-btn lp-btn-outline">
                Explore the Platform
              </a>
            </div>

            <p className="lp-hero-note">
              Your journey into the Sanskrit language starts here.
            </p>
          </div>

          {/* Right: Large Product Showcase Frame */}
          <div className="lp-hero-stage" aria-label="VaaniAI Speech Studio Interactive Preview">
            <div className="lp-hero-window-bar">
              <div style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
                <span className="lp-window-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span style={{ fontSize: "0.78rem", fontWeight: 500, color: "var(--lp-muted)" }}>
                  VaaniAI Speech Studio
                </span>
              </div>

              <div className="lp-filter-tabs" style={{ padding: "0.2rem", gap: "0.15rem" }}>
                {HERO_CONTRASTS.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`lp-filter-tab ${idx === i ? "active" : ""}`}
                    style={{ padding: "0.3rem 0.7rem", fontSize: "0.76rem" }}
                    onClick={() => setIdx(i)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lp-hero-canvas-grid">
              {/* Large Devanagari Comparison Panel */}
              <div className="lp-hero-deva-panel">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.74rem", fontWeight: 600, color: "var(--lp-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Sound Contrast
                  </span>
                  <button
                    type="button"
                    onClick={handleListen}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      padding: "0.3rem 0.75rem",
                      borderRadius: "999px",
                      border: "1px solid var(--lp-border-strong)",
                      background: playing ? "var(--lp-terracotta)" : "var(--lp-white)",
                      color: playing ? "var(--lp-white)" : "var(--lp-charcoal)",
                      fontSize: "0.76rem",
                      fontWeight: 500,
                      cursor: "pointer",
                      transition: "all 160ms ease",
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    </svg>
                    {playing ? "Playing" : "Listen"}
                  </button>
                </div>

                <div className="lp-hero-glyph-pair">
                  <div className="lp-hero-glyph-box">
                    <div className="lp-hero-glyph-char">{active.left.char}</div>
                    <div style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--lp-charcoal)", marginTop: "0.25rem" }}>
                      {active.left.name}
                    </div>
                    <div style={{ fontSize: "0.76rem", color: "var(--lp-muted)" }}>
                      {active.left.site}
                    </div>
                  </div>
                  <div className="lp-hero-glyph-box accent">
                    <div className="lp-hero-glyph-char">{active.right.char}</div>
                    <div style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--lp-terracotta-dark)", marginTop: "0.25rem" }}>
                      {active.right.name}
                    </div>
                    <div style={{ fontSize: "0.76rem", color: "var(--lp-ink-soft)" }}>
                      {active.right.site}
                    </div>
                  </div>
                </div>

                <div style={{ paddingTop: "0.65rem", borderTop: "1px solid var(--lp-border)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                  <span style={{ fontSize: "0.72rem", color: "var(--lp-muted)" }}>Classical rule</span>
                  <span className="lp-deva" style={{ fontSize: "0.84rem", color: "var(--lp-charcoal)" }}>
                    {active.sutra}
                  </span>
                </div>
              </div>

              {/* Vocal Tract Map Preview */}
              <div className="lp-hero-vocal-panel">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                  <span style={{ fontSize: "0.74rem", fontWeight: 600, color: "var(--lp-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Vocal Tract
                  </span>
                  <span style={{ fontSize: "0.72rem", color: "var(--lp-terracotta)", fontWeight: 500 }}>
                    Placement
                  </span>
                </div>

                <svg viewBox="0 0 210 140" style={{ width: "100%", height: "auto" }} aria-label="Simplified vocal tract diagram highlighting articulation points">
                  <rect x="0" y="0" width="210" height="140" rx="12" fill="#F8F6F1" />
                  {/* Profile contour */}
                  <path
                    d="M 52 128 L 52 82 C 52 44, 88 22, 130 28 C 154 32, 166 48, 174 62 L 166 72 L 176 80 L 162 94 L 154 106 C 142 120, 122 126, 98 128 Z"
                    fill="#FFFFFF"
                    stroke="#D8CFC1"
                    strokeWidth="1.5"
                  />
                  {/* Palate arch */}
                  <path d="M 68 74 Q 108 32 152 66" fill="none" stroke="#A98B69" strokeWidth="2" strokeDasharray="3 3" />
                  {/* Tongue curve */}
                  <path
                    d="M 62 114 Q 90 78 134 74 Q 148 74 150 86 Q 124 104 82 120 Z"
                    fill="rgba(217, 107, 50, 0.14)"
                    stroke="#D96B32"
                    strokeWidth="1.5"
                  />
                  {/* Highlighted sites */}
                  <circle cx={leftDot.cx} cy={leftDot.cy} r="7" fill="#171717" />
                  <circle cx={leftDot.cx} cy={leftDot.cy} r="12" fill="none" stroke="#171717" strokeOpacity="0.22" strokeWidth="1.5" />
                  <circle cx={rightDot.cx} cy={rightDot.cy} r="7" fill="#D96B32" />
                  <circle cx={rightDot.cx} cy={rightDot.cy} r="12" fill="none" stroke="#D96B32" strokeOpacity="0.32" strokeWidth="1.5" />
                </svg>

                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.74rem", color: "var(--lp-muted)", paddingTop: "0.5rem" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                    <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#171717" }} />
                    {active.left.char} · {active.left.name}
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                    <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#D96B32" }} />
                    {active.right.char} · {active.right.name}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Ecosystem Snapshot Strip */}
            <div className="lp-hero-mini-strip">
              <Link href="/alphabet" className="lp-hero-chip-card">
                <div style={{ fontSize: "0.72rem", color: "var(--lp-muted)" }}>Alphabet</div>
                <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--lp-charcoal)", marginTop: "0.15rem" }}>
                  46+ Sounds
                </div>
              </Link>
              <Link href="/panchang" className="lp-hero-chip-card">
                <div style={{ fontSize: "0.72rem", color: "var(--lp-muted)" }}>Panchang</div>
                <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--lp-charcoal)", marginTop: "0.15rem" }}>
                  Daily Calendar
                </div>
              </Link>
              <Link href="/scriptures" className="lp-hero-chip-card">
                <div style={{ fontSize: "0.72rem", color: "var(--lp-muted)" }}>Scriptures</div>
                <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--lp-charcoal)", marginTop: "0.15rem" }}>
                  Visual Tree
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
