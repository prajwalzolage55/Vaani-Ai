"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import ScrollReveal from "./ScrollReveal";

interface EcosystemTool {
  id: string;
  num: string;
  title: string;
  summary: string;
  href: string;
  authRedirect?: boolean;
  ctaLabel: string;
  details: string[];
  specimen: { glyph: string; label: string; sub: string };
}

const TOOLS: EcosystemTool[] = [
  {
    id: "speech-studio",
    num: "01",
    title: "Sanskrit Speech Studio",
    summary: "Compare similar phonemes, inspect vocal placement, and run guided pronunciation drills or free verse recitation.",
    href: "/practice",
    authRedirect: true,
    ctaLabel: "Open Speech Studio",
    details: ["Minimal pairs, words, and shlokas", "Character-by-character feedback", "Sample audio option when no mic is available"],
    specimen: { glyph: "उच्चारणम्", label: "Speech Studio", sub: "Guided & Free Mode" },
  },
  {
    id: "alphabet",
    num: "02",
    title: "Sanskrit Alphabet",
    summary: "Explore vowels, the 5×5 consonant matrix, sibilants, conjuncts, and the 14 Shiva Sutras with instant audio previews.",
    href: "/alphabet",
    ctaLabel: "Explore All Letters",
    details: ["Search by Roman sound, glyph, or site", "Filter by Throat, Palate, Roof, Teeth, Lips", "Phonetic modal with classical sutra"],
    specimen: { glyph: "वर्णमाला", label: "46+ Sounds", sub: "Interactive Explorer" },
  },
  {
    id: "study-hub",
    num: "03",
    title: "Study Hub",
    summary: "Read structured grammar lessons across Sandhi, noun cases, verb tenses, pronunciation pitfalls, and heritage manuscripts.",
    href: "/learn",
    ctaLabel: "Browse Study Hub",
    details: ["4-stage Sanskrit learning roadmap", "6 reference grammar modules", "Historical manuscript gallery"],
    specimen: { glyph: "अध्ययनम्", label: "6 Modules", sub: "Notes & Heritage" },
  },
  {
    id: "calendar",
    num: "04",
    title: "Hindu Calendar",
    summary: "View daily Panchang calculations including Tithi, Nakshatra, Yoga, Karana, sunrise timings, and monthly observances.",
    href: "/panchang",
    ctaLabel: "Open Hindu Calendar",
    details: ["Supports Purnimanta & Amanta systems", "City-based sunrise & Muhurta windows", "Monthly Ekadashi & festival view"],
    specimen: { glyph: "पञ्चाङ्गम्", label: "Daily Panchang", sub: "Live Calculations" },
  },
  {
    id: "scriptures",
    num: "05",
    title: "Scriptures Tree",
    summary: "Understand how Hindu scriptures fit together — from the 4 Vedas and 108 Upanishads to the Epics, Puranas, and Darshanas.",
    href: "/scriptures",
    ctaLabel: "Explore Scriptures",
    details: ["Clear Shruti & Smriti hierarchy", "Beginner 3-step starting path", "Overview & listening preview per node"],
    specimen: { glyph: "शास्त्राणि", label: "Visual Tree", sub: "Shruti & Smriti" },
  },
  {
    id: "translator",
    num: "06",
    title: "Multilingual Translator",
    summary: "Translate Sanskrit words or shlokas to and from English, Hindi, and Marathi with optional meanings and grammar notes.",
    href: "/translator",
    authRedirect: true,
    ctaLabel: "Open Translator",
    details: ["4 supported languages (bidirectional)", "Text typing & voice input support", "Copy, replay, share, and history"],
    specimen: { glyph: "अनुवादः", label: "4 Languages", sub: "EN · HI · MR · SA" },
  },
];

export default function EcosystemSection() {
  const { user } = useAuth();
  const [activeId, setActiveId] = useState("speech-studio");
  const active = TOOLS.find((t) => t.id === activeId) || TOOLS[0];
  const dest = active.authRedirect && !user ? `/login?next=${encodeURIComponent(active.href)}` : active.href;

  return (
    <section id="ecosystem" className="v-chapter v-chapter-beige" aria-labelledby="ecosystem-heading">
      <div className="v-wrap">
        <ScrollReveal>
          <div style={{ maxWidth: "700px", marginBottom: "3.5rem" }}>
            <div className="v-kicker">Complete Ecosystem</div>
            <h2 id="ecosystem-heading" className="v-h2">
              Six connected tools. One calm workspace.
            </h2>
          </div>
        </ScrollReveal>

        <div className="v-eco-layout">
          <div className="v-eco-list" role="tablist" aria-label="VaaniAI products">
            {TOOLS.map((tool) => {
              const isSelected = tool.id === activeId;
              return (
                <button
                  key={tool.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`v-eco-btn ${isSelected ? "active" : ""}`}
                  onClick={() => setActiveId(tool.id)}
                >
                  <span style={{ display: "inline-flex", alignItems: "baseline", gap: "1rem" }}>
                    <span style={{ fontSize: "0.78rem", color: isSelected ? "var(--v-terracotta)" : "var(--v-quiet)", fontWeight: 500 }}>
                      {tool.num}
                    </span>
                    <span className="v-eco-btn-title">{tool.title}</span>
                  </span>
                  <span style={{ fontSize: "1.1rem", color: isSelected ? "var(--v-terracotta)" : "var(--v-quiet)" }}>
                    →
                  </span>
                </button>
              );
            })}
          </div>

          <div className="v-eco-stage" role="tabpanel" aria-label={active.title}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1.5rem", flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: "0.78rem", fontWeight: 500, color: "var(--v-terracotta)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: "0.6rem" }}>
                  {active.num} · {active.specimen.label}
                </div>
                <h3 className="v-h3" style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.15rem)", marginBottom: "0.85rem" }}>
                  {active.title}
                </h3>
                <p className="v-lead" style={{ maxWidth: "520px", fontSize: "1.05rem" }}>
                  {active.summary}
                </p>
              </div>

              <div style={{ textAlign: "right" }}>
                <div className="v-deva-art" style={{ fontSize: "clamp(2.25rem, 3.6vw, 3.2rem)", color: "var(--v-terracotta)" }}>
                  {active.specimen.glyph}
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--v-quiet)", marginTop: "0.2rem" }}>
                  {active.specimen.sub}
                </div>
              </div>
            </div>

            <div style={{ borderTop: "1px solid var(--v-line)", paddingTop: "1.5rem", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1.5rem" }}>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                {active.details.map((line) => (
                  <li key={line} style={{ fontSize: "0.94rem", color: "var(--v-ink)", display: "flex", alignItems: "center", gap: "0.65rem" }}>
                    <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: "var(--v-terracotta)", flexShrink: 0 }} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <Link href={dest} className="v-btn v-btn-dark">
                {active.ctaLabel} →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
