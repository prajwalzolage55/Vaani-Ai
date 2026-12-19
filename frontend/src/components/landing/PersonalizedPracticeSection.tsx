"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import ScrollReveal from "./ScrollReveal";

const QUIZ_CHOICES = [
  { id: "ta", sym: "त", roman: "ta", hint: "Dental · Teeth", correct: false, msg: "त is pronounced with the tongue tip gently against the upper front teeth." },
  { id: "tta", sym: "ट", roman: "ta", hint: "Retroflex · Roof", correct: true, msg: "Correct. For ट, the tongue tip curls back to touch the roof of the palate." },
  { id: "pa", sym: "प", roman: "pa", hint: "Labial · Lips", correct: false, msg: "प is formed cleanly by bringing both lips together and releasing." },
];

export default function PersonalizedPracticeSection() {
  const { user } = useAuth();
  const [picked, setPicked] = useState<string | null>(null);
  const chosen = QUIZ_CHOICES.find((c) => c.id === picked) || null;

  return (
    <section className="lp-section" aria-labelledby="practice-heading">
      <div className="lp-container">
        <ScrollReveal>
          <div className="lp-section-head">
            <div className="lp-eyebrow">
              <span className="lp-eyebrow-dot" />
              Guided Practice
            </div>
            <h2 id="practice-heading" className="lp-h2" style={{ marginBottom: "0.9rem" }}>
              Practice at Your Own Pace.
            </h2>
            <p className="lp-lead">
              Build your Sanskrit pronunciation understanding through structured practice and focused learning exercises.
            </p>
          </div>
        </ScrollReveal>

        <div className="lp-dual-showcase">
          {/* Left: Practice Sessions Preview */}
          <ScrollReveal>
            <div className="lp-showcase-box" style={{ height: "100%" }}>
              <div>
                <span style={{ fontSize: "0.74rem", fontWeight: 600, color: "var(--lp-terracotta)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  Practice Sessions
                </span>
                <h3 className="lp-h3" style={{ marginTop: "0.45rem", marginBottom: "0.5rem" }}>
                  Structured Pronunciation Workflow
                </h3>
                <p className="lp-body" style={{ fontSize: "0.94rem" }}>
                  Choose your curriculum and level, listen to examples, practice minimal pairs or verses, and track your clarity over time.
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                {[
                  { label: "Curriculum", val: "Sanskrit Classical" },
                  { label: "Difficulty Path", val: "Minimal Pairs → Words → Shlokas" },
                  { label: "Modes", val: "Guided Drills & Free Verse Recitation" },
                  { label: "Practice Without Mic", val: "Sample audio option included" },
                ].map((row) => (
                  <div
                    key={row.label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "1rem",
                      padding: "0.85rem 1rem",
                      borderRadius: "var(--lp-radius-sm)",
                      background: "var(--lp-ivory)",
                      border: "1px solid var(--lp-border)",
                      fontSize: "0.88rem",
                    }}
                  >
                    <span style={{ color: "var(--lp-muted)" }}>{row.label}</span>
                    <span style={{ color: "var(--lp-charcoal)", fontWeight: 500, textAlign: "right" }}>
                      {row.val}
                    </span>
                  </div>
                ))}
              </div>

              <div>
                <Link href={user ? "/practice" : "/login?next=/practice"} className="lp-btn lp-btn-primary">
                  Start Practicing
                </Link>
              </div>
            </div>
          </ScrollReveal>

          {/* Right: Interactive Quick Phonetic Check */}
          <ScrollReveal delayMs={80}>
            <div className="lp-showcase-box" style={{ height: "100%", background: "var(--lp-beige-soft)" }}>
              <div>
                <span style={{ fontSize: "0.74rem", fontWeight: 600, color: "var(--lp-terracotta)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  Quick Phonetic Check
                </span>
                <h3 className="lp-h3" style={{ marginTop: "0.45rem", marginBottom: "0.5rem" }}>
                  Test Your Ear
                </h3>
                <p className="lp-body" style={{ fontSize: "0.94rem" }}>
                  Which Sanskrit letter curls the tongue tip backward to strike the roof of the palate?
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                {QUIZ_CHOICES.map((opt) => {
                  const isPicked = picked === opt.id;
                  const showCorrect = chosen && opt.correct;
                  const showWrong = chosen && isPicked && !opt.correct;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(chosen)}
                      onClick={() => setPicked(opt.id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0.9rem 1.1rem",
                        borderRadius: "var(--lp-radius-sm)",
                        background: showCorrect
                          ? "#ECFDF5"
                          : showWrong
                          ? "#FEF2F2"
                          : "var(--lp-white)",
                        border: `1px solid ${
                          showCorrect
                            ? "#86EFAC"
                            : showWrong
                            ? "#FCA5A5"
                            : "var(--lp-border)"
                        }`,
                        cursor: chosen ? "default" : "pointer",
                        width: "100%",
                        textAlign: "left",
                        transition: "border-color 150ms ease",
                      }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.85rem" }}>
                        <span className="lp-deva" style={{ fontSize: "1.55rem", color: "var(--lp-charcoal)" }}>
                          {opt.sym}
                        </span>
                        <span style={{ fontSize: "0.9rem", fontWeight: 500, color: "var(--lp-ink-soft)" }}>
                          {opt.roman}
                        </span>
                      </span>
                      <span style={{ fontSize: "0.78rem", color: "var(--lp-muted)" }}>
                        {opt.hint}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div style={{ minHeight: "52px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
                {chosen ? (
                  <>
                    <span style={{ fontSize: "0.88rem", color: chosen.correct ? "#15803D" : "#B91C1C", lineHeight: 1.5, maxWidth: "360px" }}>
                      {chosen.msg}
                    </span>
                    <button
                      type="button"
                      className="lp-btn lp-btn-outline lp-btn-sm"
                      onClick={() => setPicked(null)}
                    >
                      Try Again
                    </button>
                  </>
                ) : (
                  <span style={{ fontSize: "0.84rem", color: "var(--lp-muted)" }}>
                    Select an option above to check your answer.
                  </span>
                )}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
