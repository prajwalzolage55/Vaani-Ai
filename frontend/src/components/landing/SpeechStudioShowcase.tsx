"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { speakSanskritText } from "@/lib/speech";
import { useToast } from "@/context/ToastContext";
import ScrollReveal from "./ScrollReveal";

const DEMO_WORDS = [
  {
    word: "सत्यम्",
    roman: "satyam",
    meaning: "Truth",
    chars: [
      { ch: "स", site: "Dental", match: true },
      { ch: "त्य", site: "Dental · Palate", match: true },
      { ch: "म्", site: "Lips", match: true },
    ],
    note: "Keep स and त crisp behind the upper front teeth without curling the tongue back.",
  },
  {
    word: "विष्णुः",
    roman: "vishnuh",
    meaning: "Vishnu",
    chars: [
      { ch: "वि", site: "Teeth & Lips", match: true },
      { ch: "ष्णु", site: "Retroflex Roof", match: false },
      { ch: "ः", site: "Throat Breath", match: true },
    ],
    note: "Curl the tongue tip gently toward the roof of the palate for both ष and ण.",
  },
  {
    word: "शान्तिः",
    roman: "shantih",
    meaning: "Peace",
    chars: [
      { ch: "शा", site: "Palate", match: true },
      { ch: "न्ति", site: "Teeth", match: true },
      { ch: "ः", site: "Throat Breath", match: true },
    ],
    note: "Hold the long vowel आ for two full beats and end with a soft breath echo.",
  },
];

const CAPABILITIES = [
  {
    title: "Phoneme-Level Feedback",
    desc: "Understand differences between similar sounds, including dental and retroflex consonants.",
  },
  {
    title: "Vocal Tract Guide",
    desc: "Explore how tongue placement relates to different articulation points.",
  },
  {
    title: "Listen to Sound Contrasts",
    desc: "Compare pronunciation examples clearly before practicing aloud.",
  },
  {
    title: "Guided Practice",
    desc: "Explore structured pronunciation exercises from syllables to shlokas.",
  },
];

export default function SpeechStudioShowcase() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [selected, setSelected] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  const item = DEMO_WORDS[selected];

  function handlePlay() {
    setSpeaking(true);
    speakSanskritText(item.word, {
      onNoVoice: () => showToast("Using browser speech voice for preview.", "info"),
      onEnd: () => setSpeaking(false),
    });
    setTimeout(() => setSpeaking(false), 1100);
  }

  return (
    <section id="speech-studio" className="lp-section lp-section-white" aria-labelledby="studio-heading">
      <div className="lp-container">
        <div className="lp-split-grid reverse">
          {/* Left: Large Interactive Studio Preview */}
          <ScrollReveal>
            <div className="lp-studio-mockup" aria-label="Speech Studio Preview">
              <div className="lp-hero-window-bar">
                <div style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
                  <span className="lp-window-dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                  <span style={{ fontSize: "0.8rem", fontWeight: 500, color: "var(--lp-muted)" }}>
                    Guided Pronunciation Preview
                  </span>
                </div>

                <div className="lp-filter-tabs" style={{ padding: "0.2rem" }}>
                  {DEMO_WORDS.map((w, i) => (
                    <button
                      key={w.word}
                      type="button"
                      className={`lp-filter-tab lp-deva ${selected === i ? "active" : ""}`}
                      style={{ padding: "0.28rem 0.72rem", fontSize: "0.84rem" }}
                      onClick={() => setSelected(i)}
                    >
                      {w.word}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ textAlign: "center", padding: "2rem 1rem 1.5rem", background: "var(--lp-ivory)", borderRadius: "var(--lp-radius-md)", border: "1px solid var(--lp-border)" }}>
                <div className="lp-deva" style={{ fontSize: "clamp(2.75rem, 5vw, 3.8rem)", color: "var(--lp-charcoal)" }}>
                  {item.word}
                </div>
                <div style={{ fontSize: "1rem", color: "var(--lp-muted)", marginTop: "0.25rem" }}>
                  {item.roman} · {item.meaning}
                </div>

                <button
                  type="button"
                  onClick={handlePlay}
                  className="lp-btn lp-btn-outline lp-btn-sm"
                  style={{ marginTop: "1.15rem", background: "var(--lp-white)" }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                  {speaking ? "Playing Example..." : "Listen Example"}
                </button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "0.75rem", marginTop: "1rem" }}>
                {item.chars.map((c) => (
                  <div
                    key={c.ch}
                    style={{
                      padding: "0.95rem 0.65rem",
                      borderRadius: "var(--lp-radius-sm)",
                      border: `1px solid ${c.match ? "var(--lp-border)" : "var(--lp-terracotta-border)"}`,
                      background: c.match ? "var(--lp-white)" : "var(--lp-terracotta-tint)",
                      textAlign: "center",
                    }}
                  >
                    <div className="lp-deva" style={{ fontSize: "1.65rem", color: c.match ? "var(--lp-charcoal)" : "var(--lp-terracotta-dark)" }}>
                      {c.ch}
                    </div>
                    <div style={{ fontSize: "0.74rem", color: "var(--lp-muted)", marginTop: "0.2rem" }}>
                      {c.site}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: "1rem", padding: "0.9rem 1.05rem", borderRadius: "var(--lp-radius-sm)", background: "var(--lp-beige-soft)", borderLeft: "3px solid var(--lp-terracotta)", fontSize: "0.86rem", color: "var(--lp-ink-soft)", lineHeight: 1.55 }}>
                {item.note}
              </div>
            </div>
          </ScrollReveal>

          {/* Right: Editorial Text */}
          <ScrollReveal delayMs={80}>
            <div>
              <div className="lp-eyebrow">
                <span className="lp-eyebrow-dot" />
                Sanskrit Speech Studio
              </div>
              <h2 id="studio-heading" className="lp-h2" style={{ marginBottom: "1rem" }}>
                Master the Sounds of Sanskrit.
              </h2>
              <p className="lp-lead">
                Understand how Sanskrit sounds are formed, compare similar phonemes and develop a clearer understanding of correct pronunciation.
              </p>

              <div className="lp-feature-stack">
                {CAPABILITIES.map((cap) => (
                  <div key={cap.title} className="lp-feature-line">
                    <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--lp-charcoal)", marginBottom: "0.2rem" }}>
                      {cap.title}
                    </h3>
                    <p style={{ fontSize: "0.92rem", color: "var(--lp-muted)", lineHeight: 1.55 }}>
                      {cap.desc}
                    </p>
                  </div>
                ))}
              </div>

              <Link href={user ? "/practice" : "/login?next=/practice"} className="lp-btn lp-btn-primary">
                Explore Speech Studio
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
