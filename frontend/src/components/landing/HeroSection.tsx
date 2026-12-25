"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { speakSanskritText } from "@/lib/speech";
import SthanaDiagram from "@/components/SthanaDiagram";

const HERO_MODES = [
  {
    id: "dental-retro",
    label: "त vs ट",
    speak: "त ट",
    left: { char: "त", name: "Dental", site: "Upper teeth", key: "dantya" },
    right: { char: "ट", name: "Retroflex", site: "Roof of palate", key: "murdhanya" },
    caption: "English blurs both into one sound. Sanskrit separates them cleanly by tongue tip position.",
  },
  {
    id: "asp",
    label: "क vs ख",
    speak: "क ख",
    left: { char: "क", name: "Unaspirated", site: "Soft throat stop", key: "kanthya" },
    right: { char: "ख", name: "Aspirated", site: "Warm breath burst", key: "kanthya" },
    caption: "Same throat contact point — separated purely by controlled breath release.",
  },
  {
    id: "sib",
    label: "श · ष · स",
    speak: "श ष स",
    left: { char: "श", name: "Palatal", site: "Hard palate", key: "talavya" },
    right: { char: "ष", name: "Retroflex", site: "Palate dome", key: "murdhanya" },
    caption: "Three distinct sibilant positions shape word meaning across classical Sanskrit.",
  },
] as const;

export default function HeroSection() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [modeIdx, setModeIdx] = useState(0);
  const [focusSide, setFocusSide] = useState<"left" | "right">("right");
  const [playing, setPlaying] = useState(false);

  const mode = HERO_MODES[modeIdx];
  const activeItem = focusSide === "left" ? mode.left : mode.right;
  const heardCompare = focusSide === "right" && mode.left.key !== mode.right.key ? mode.left.key : null;

  function handleListen() {
    setPlaying(true);
    speakSanskritText(mode.speak, {
      onNoVoice: () => showToast("Using your device voice for audio preview.", "info"),
      onEnd: () => setPlaying(false),
    });
    setTimeout(() => setPlaying(false), 1100);
  }

  return (
    <section className="v-hero" aria-labelledby="hero-heading">
      <div className="v-wrap">
        {/* Centered Monumental Poster Header */}
        <div className="v-hero-copy">
          <div className="v-kicker">The Free Sanskrit Learning Studio</div>
          <h1 id="hero-heading" className="v-display">
            Discover Sanskrit.
            <br />
            Understand Every Sound.
          </h1>
          <p className="v-lead" style={{ maxWidth: "600px", margin: "1.5rem auto 0" }}>
            Learn Sanskrit pronunciation, explore the alphabet and discover the depth of Sanskrit through one intelligent learning ecosystem.
          </p>

          <div className="v-hero-actions">
            <Link href={user ? "/dashboard" : "/login"} className="v-btn v-btn-dark">
              {user ? "Open Studio" : "Start Learning Free"}
            </Link>
            <a href="#ecosystem" className="v-btn v-btn-line">
              Explore VaaniAI
            </a>
          </div>
        </div>

        {/* Full-Width Interactive VaaniAI Studio Stage */}
        <div className="v-hero-stage" aria-label="Interactive VaaniAI Speech Studio preview">
          {/* Minimal Browser / App Bar */}
          <div className="v-stage-chrome">
            <div className="v-chrome-left">
              <span
                className="lp-brand-mark"
                style={{ width: "30px", height: "30px", padding: "2px", overflow: "visible" }}
                aria-hidden="true"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/vaani-logo.png"
                  alt="VaaniAI"
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              </span>
              <span>VaaniAI Studio — Sound Contrast &amp; Vocal Placement</span>
            </div>

            <div className="v-seg" role="tablist" aria-label="Select sound pair">
              {HERO_MODES.map((m, i) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={modeIdx === i}
                  className={`v-seg-btn v-deva ${modeIdx === i ? "active" : ""}`}
                  onClick={() => {
                    setModeIdx(i);
                    setFocusSide("right");
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button type="button" onClick={handleListen} className="v-btn v-btn-line v-btn-sm">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
              <span>{playing ? "Playing..." : "Listen Pair"}</span>
            </button>
          </div>

          {/* 3-Column Realistic App Stage */}
          <div className="v-hero-app">
            {/* Actual VaaniAI Navigation Rail */}
            <aside className="v-hero-rail" aria-label="Studio navigation preview">
              <div style={{ fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--v-quiet)", padding: "0 0.72rem 0.5rem" }}>
                Workspace
              </div>
              <Link href={user ? "/dashboard" : "/login"} className="v-hero-rail-item">Dashboard</Link>
              <Link href={user ? "/practice" : "/login?next=/practice"} className="v-hero-rail-item active">Speech Studio</Link>
              <Link href="/alphabet" className="v-hero-rail-item">Sanskrit Alphabet</Link>
              <Link href={user ? "/translator" : "/login?next=/translator"} className="v-hero-rail-item">Translator</Link>
              <div style={{ height: "1px", background: "var(--v-line)", margin: "0.65rem 0.5rem" }} />
              <div style={{ fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--v-quiet)", padding: "0 0.72rem 0.5rem" }}>
                Explore
              </div>
              <Link href="/learn" className="v-hero-rail-item">Study Hub</Link>
              <Link href="/panchang" className="v-hero-rail-item">Hindu Calendar</Link>
              <Link href="/scriptures" className="v-hero-rail-item">Scriptures</Link>
            </aside>

            {/* Oversized Devanagari Contrast Stage */}
            <div className="v-hero-main">
              <div>
                <div style={{ fontSize: "0.78rem", color: "var(--v-muted)", marginBottom: "0.9rem" }}>
                  Tap a sound to inspect tongue placement
                </div>

                <div className="v-hero-pair">
                  <button
                    type="button"
                    onClick={() => setFocusSide("left")}
                    className={`v-hero-pair-cell ${focusSide === "left" ? "is-focus" : ""}`}
                    style={{ border: "none", cursor: "pointer" }}
                  >
                    <div className="v-hero-big-glyph">{mode.left.char}</div>
                    <div style={{ fontSize: "0.96rem", fontWeight: 600, color: "var(--v-charcoal)", marginTop: "0.5rem" }}>
                      {mode.left.name}
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "var(--v-muted)", marginTop: "0.15rem" }}>
                      {mode.left.site}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFocusSide("right")}
                    className={`v-hero-pair-cell ${focusSide === "right" ? "is-focus" : ""}`}
                    style={{ border: "none", cursor: "pointer" }}
                  >
                    <div className="v-hero-big-glyph">{mode.right.char}</div>
                    <div style={{ fontSize: "0.96rem", fontWeight: 600, color: focusSide === "right" ? "var(--v-terracotta-deep)" : "var(--v-charcoal)", marginTop: "0.5rem" }}>
                      {mode.right.name}
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "var(--v-muted)", marginTop: "0.15rem" }}>
                      {mode.right.site}
                    </div>
                  </button>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                <p style={{ fontSize: "0.94rem", color: "var(--v-ink)", lineHeight: 1.58 }}>
                  {mode.caption}
                </p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", paddingTop: "0.9rem", borderTop: "1px solid var(--v-line)" }}>
                  <span style={{ fontSize: "0.8rem", color: "var(--v-muted)" }}>
                    Active: {activeItem.char} · {activeItem.name}
                  </span>
                  <Link href="/alphabet" className="v-arrow-link" style={{ fontSize: "0.84rem" }}>
                    Open full alphabet →
                  </Link>
                </div>
              </div>
            </div>

            {/* Real Existing VaaniAI Vocal Tract Diagram */}
            <div className="v-hero-diagram-col v-diagram-clean">
              <SthanaDiagram
                expectedSthana={activeItem.key}
                heardSthana={heardCompare}
                customLabel={`${activeItem.char} · ${activeItem.name} (${activeItem.site})`}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
