"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import ScrollReveal from "./ScrollReveal";

const SAMPLES = [
  {
    id: "en",
    sourceLabel: "English",
    targetLabel: "Sanskrit",
    sourceText: "Knowledge is the highest wealth.",
    outputText: "विद्या परमं धनम्।",
    translit: "vidya paramam dhanam",
  },
  {
    id: "hi",
    sourceLabel: "Hindi",
    targetLabel: "Sanskrit",
    sourceText: "सत्य हमेशा विजयी होता है।",
    outputText: "सत्यमेव जयते।",
    translit: "satyameva jayate",
  },
  {
    id: "mr",
    sourceLabel: "Marathi",
    targetLabel: "Sanskrit",
    sourceText: "आपले स्वागत आहे.",
    outputText: "स्वागतं भवतु।",
    translit: "svagatam bhavatu",
  },
  {
    id: "sa",
    sourceLabel: "Sanskrit",
    targetLabel: "English",
    sourceText: "योगः कर्मसु कौशलम्।",
    outputText: "Yoga is excellence in action.",
    translit: "yogah karmasu kaushalam",
  },
];

export default function TranslatorSection() {
  const { user } = useAuth();
  const [idx, setIdx] = useState(0);
  const sample = SAMPLES[idx];

  return (
    <section id="translator" className="lp-section lp-section-white" aria-labelledby="translator-heading">
      <div className="lp-container">
        <ScrollReveal>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "1.5rem", marginBottom: "2.75rem" }}>
            <div style={{ maxWidth: "620px" }}>
              <div className="lp-eyebrow">
                <span className="lp-eyebrow-dot" />
                Multilingual Translator
              </div>
              <h2 id="translator-heading" className="lp-h2" style={{ marginBottom: "0.9rem" }}>
                Understand Across Languages.
              </h2>
              <p className="lp-lead">
                Translate between English, Hindi, Marathi, and Sanskrit — with optional word meanings, grammar notes, and spoken playback.
              </p>
            </div>
            <Link href={user ? "/translator" : "/login?next=/translator"} className="lp-btn lp-btn-primary">
              Explore Translator
            </Link>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={80}>
          <div className="lp-translator-mock">
            <div className="lp-tr-bar">
              <div className="lp-filter-tabs" role="tablist" aria-label="Sample translation languages">
                {SAMPLES.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === i}
                    className={`lp-filter-tab ${idx === i ? "active" : ""}`}
                    onClick={() => setIdx(i)}
                  >
                    {s.sourceLabel} → {s.targetLabel}
                  </button>
                ))}
              </div>
              <span style={{ fontSize: "0.78rem", color: "var(--lp-muted)" }}>
                4 supported languages · Sample preview
              </span>
            </div>

            <div className="lp-tr-split">
              <div className="lp-tr-pane">
                <span style={{ fontSize: "0.74rem", fontWeight: 600, color: "var(--lp-subtle)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  {sample.sourceLabel}
                </span>
                <div className={sample.id === "en" ? "" : "lp-deva"} style={{ fontSize: "clamp(1.35rem, 2.2vw, 1.75rem)", color: "var(--lp-charcoal)", lineHeight: 1.45 }}>
                  {sample.sourceText}
                </div>
                <span style={{ fontSize: "0.8rem", color: "var(--lp-muted)" }}>
                  Supports text typing or voice input
                </span>
              </div>

              <div className="lp-tr-pane">
                <span style={{ fontSize: "0.74rem", fontWeight: 600, color: "var(--lp-terracotta)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  {sample.targetLabel}
                </span>
                <div>
                  <div className={sample.targetLabel === "English" ? "" : "lp-deva"} style={{ fontSize: "clamp(1.45rem, 2.4vw, 1.95rem)", color: "var(--lp-charcoal)", lineHeight: 1.45 }}>
                    {sample.outputText}
                  </div>
                  <div style={{ fontSize: "0.9rem", color: "var(--lp-muted)", fontStyle: "italic", marginTop: "0.4rem" }}>
                    {sample.translit}
                  </div>
                </div>
                <span style={{ fontSize: "0.8rem", color: "var(--lp-muted)" }}>
                  Copy, listen, share &amp; save to history when signed in
                </span>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
