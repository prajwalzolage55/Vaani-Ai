"use client";

import React, { useState } from "react";
import Link from "next/link";
import ScrollReveal from "./ScrollReveal";

const STUDY_MODULES = [
  {
    id: "roadmap",
    label: "Learning Roadmap",
    title: "4-Stage Path From Sounds to Verses",
    desc: "Start with vocal placement, move into sound junctions (Sandhi), explore noun cases and verb tenses, and build toward classical meter recitation.",
    items: [
      "Stage 1 — Sounds & Articulation Sites",
      "Stage 2 — Sandhi Combinations",
      "Stage 3 — Noun Cases & Verb Tenses",
      "Stage 4 — Verse Order & Meter",
    ],
  },
  {
    id: "sandhi",
    label: "Sandhi Rules",
    title: "How Adjacent Sounds Blend Together",
    desc: "Clear formulas and Devanagari examples for Dirgha, Guna, Vriddhi, Yan, Ayadi, and Visarga Sandhi.",
    items: [
      "विद्या + आलयः = विद्यालयः (Dirgha)",
      "सूर्य + उदयः = सूर्योदयः (Guna)",
      "सदा + एव = सदैव (Vriddhi)",
      "नमः + ते = नमस्ते (Visarga)",
    ],
  },
  {
    id: "vibhakti",
    label: "Noun Cases",
    title: "The 8 Vibhakti Case Endings",
    desc: "See how Sanskrit builds roles like subject, object, recipient, and location directly into the noun ending using the classic Rama paradigm.",
    items: [
      "Prathama — Subject (रामः)",
      "Dvitiya — Object (रामम्)",
      "Tritiya — Instrument (रामेण)",
      "Saptami — Location (रामे)",
    ],
  },
  {
    id: "dhatu",
    label: "Verb Tenses",
    title: "Core Verb Conjugations (Lakara)",
    desc: "Study present, past, future, and imperative forms of common roots like पठ् (to read/study) across singular, dual, and plural.",
    items: [
      "Present — पठति, पठतः, पठन्ति",
      "Past — अपठत्",
      "Future — पठिष्यति",
      "Imperative — पठतु",
    ],
  },
  {
    id: "pitfalls",
    label: "Common Pitfalls",
    title: "Four Sound Distinctions Beginners Miss",
    desc: "Targeted side-by-side guidance for dental vs retroflex stops, aspiration effort, the three sibilants, and vowel length.",
    items: [
      "Dental त vs Retroflex ट",
      "Unaspirated ग vs Aspirated घ",
      "Sibilants श, ष, and स",
      "1-beat Short vs 2-beat Long Vowels",
    ],
  },
  {
    id: "shiva",
    label: "Shiva Sutras",
    title: "The 14 Compact Sound Arrays",
    desc: "Explore how Panini compressed the entire Sanskrit sound system into 14 concise sutras.",
    items: [
      "अ इ उ ण् · ऋ ऌ क्",
      "ए ओ ङ् · ऐ औ च्",
      "ह य व र ट् · लँ ण्",
      "श ष स र् · ह ल्",
    ],
  },
];

export default function StudyHubSection() {
  const [activeId, setActiveId] = useState("roadmap");
  const mod = STUDY_MODULES.find((m) => m.id === activeId) || STUDY_MODULES[0];

  return (
    <section className="lp-section lp-section-white" aria-labelledby="studyhub-heading">
      <div className="lp-container">
        <ScrollReveal>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "1.5rem", marginBottom: "2.75rem" }}>
            <div style={{ maxWidth: "620px" }}>
              <div className="lp-eyebrow">
                <span className="lp-eyebrow-dot" />
                Study Hub
              </div>
              <h2 id="studyhub-heading" className="lp-h2" style={{ marginBottom: "0.9rem" }}>
                Your Sanskrit Learning Space.
              </h2>
              <p className="lp-lead">
                Bring your Sanskrit learning journey together with a dedicated study experience featuring structured grammar notes and heritage manuscripts.
              </p>
            </div>
            <Link href="/learn" className="lp-btn lp-btn-primary">
              Explore Study Hub
            </Link>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={80}>
          <div className="lp-study-workspace">
            {/* Left Module Rail */}
            <div className="lp-study-rail" role="tablist" aria-label="Study Hub modules">
              <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--lp-subtle)", textTransform: "uppercase", letterSpacing: "0.08em", padding: "0 0.9rem 0.5rem" }}>
                Study Modules
              </div>
              {STUDY_MODULES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={m.id === activeId}
                  className={`lp-study-tab ${m.id === activeId ? "active" : ""}`}
                  onClick={() => setActiveId(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Right Module Preview Body */}
            <div className="lp-study-body">
              <div>
                <div style={{ fontSize: "0.74rem", fontWeight: 600, color: "var(--lp-terracotta)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                  {mod.label}
                </div>
                <h3 className="lp-h3" style={{ marginBottom: "0.65rem" }}>
                  {mod.title}
                </h3>
                <p className="lp-body" style={{ maxWidth: "600px" }}>
                  {mod.desc}
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.7rem", marginTop: "1.5rem" }}>
                  {mod.items.map((line) => (
                    <div
                      key={line}
                      className="lp-deva"
                      style={{
                        padding: "0.85rem 1rem",
                        borderRadius: "var(--lp-radius-sm)",
                        background: "var(--lp-ivory)",
                        border: "1px solid var(--lp-border)",
                        fontSize: "0.9rem",
                        color: "var(--lp-charcoal)",
                      }}
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>

              {/* Authentic Heritage Manuscript Preview Strip */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "1rem", borderTop: "1px solid var(--lp-border)", paddingTop: "1.5rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/rigveda_manuscript.jpg"
                    alt="Historical Rigveda manuscript folio"
                    loading="lazy"
                    style={{ width: "68px", height: "52px", objectFit: "cover", borderRadius: "10px", border: "1px solid var(--lp-border)", flexShrink: 0 }}
                  />
                  <div>
                    <div style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--lp-charcoal)" }}>Rigveda Manuscript</div>
                    <div style={{ fontSize: "0.76rem", color: "var(--lp-muted)" }}>Vedic Heritage Archive</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/vedic_palmleaf_manuscript.jpg"
                    alt="Preserved Sanskrit palm-leaf manuscript"
                    loading="lazy"
                    style={{ width: "68px", height: "52px", objectFit: "cover", borderRadius: "10px", border: "1px solid var(--lp-border)", flexShrink: 0 }}
                  />
                  <div>
                    <div style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--lp-charcoal)" }}>Palm-Leaf Folio</div>
                    <div style={{ fontSize: "0.76rem", color: "var(--lp-muted)" }}>Study Hub Gallery</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
