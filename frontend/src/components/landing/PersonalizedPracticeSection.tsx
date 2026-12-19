"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import ScrollReveal from "./ScrollReveal";

const OPTIONS = [
  { id: "ta", sym: "त", name: "Dental · Teeth", correct: false, note: "Flat tongue tip touches behind the upper front teeth." },
  { id: "tta", sym: "ट", name: "Retroflex · Roof", correct: true, note: "Correct. The tongue tip curls back cleanly to tap the palate dome." },
  { id: "pa", sym: "प", name: "Labial · Lips", correct: false, note: "Both lips seal gently and release cleanly." },
];

export default function PersonalizedPracticeSection() {
  const { user } = useAuth();
  const [picked, setPicked] = useState<string | null>(null);
  const chosen = OPTIONS.find((o) => o.id === picked) || null;

  return (
    <section className="v-chapter v-chapter-rule" aria-labelledby="practice-heading">
      <div className="v-wrap">
        <ScrollReveal>
          <div style={{ maxWidth: "680px" }}>
            <div className="v-kicker">Guided Practice Experience</div>
            <h2 id="practice-heading" className="v-h2">
              Practice at Your Own Pace.
            </h2>
          </div>
        </ScrollReveal>

        <div className="v-practice-split">
          {/* Left: Open 3-Step Flow */}
          <div className="v-practice-col">
            <h3 className="v-h3" style={{ marginBottom: "1rem" }}>
              Focused Pronunciation Workflow
            </h3>
            <p className="v-body" style={{ marginBottom: "2rem", maxWidth: "460px" }}>
              Move comfortably from minimal pairs to complete words and verses inside your personal studio workspace.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "1.4rem", marginBottom: "2.25rem" }}>
              {[
                { num: "01", title: "Choose your focus", desc: "Filter between Minimal Pairs, Words, and Shlokas — or chant freely in Free Mode." },
                { num: "02", title: "Record or use sample audio", desc: "Practice with your microphone or explore instantly using built-in sample audio." },
                { num: "03", title: "Inspect every sound", desc: "See character breakdowns, vocal placement diagrams, and progress inside your Dashboard." },
              ].map((s) => (
                <div key={s.num} style={{ display: "grid", gridTemplateColumns: "38px 1fr", gap: "0.75rem", alignItems: "baseline" }}>
                  <span style={{ fontSize: "0.82rem", color: "var(--v-terracotta)", fontWeight: 500 }}>{s.num}</span>
                  <div>
                    <div style={{ fontSize: "1rem", fontWeight: 600, color: "var(--v-charcoal)", marginBottom: "0.15rem" }}>{s.title}</div>
                    <div style={{ fontSize: "0.92rem", color: "var(--v-muted)", lineHeight: 1.55 }}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <Link href={user ? "/practice" : "/login?next=/practice"} className="v-btn v-btn-dark">
              Start Practicing
            </Link>
          </div>

          {/* Right: Open Hairline Quick Phonetic Check */}
          <div className="v-practice-col">
            <h3 className="v-h3" style={{ marginBottom: "0.75rem" }}>
              Quick Phonetic Check
            </h3>
            <p className="v-body" style={{ marginBottom: "1.5rem", maxWidth: "460px" }}>
              Which letter curls the tongue tip backward to strike the roof of the palate?
            </p>

            <div style={{ borderTop: "1px solid var(--v-line)" }}>
              {OPTIONS.map((opt) => {
                const isSelected = picked === opt.id;
                const tone = chosen && opt.correct
                  ? "#15803D"
                  : chosen && isSelected && !opt.correct
                  ? "#B91C1C"
                  : "var(--v-charcoal)";

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(chosen)}
                    onClick={() => setPicked(opt.id)}
                    className="v-quiz-option"
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "1.25rem" }}>
                      <span className="v-deva" style={{ fontSize: "2.35rem", color: tone, lineHeight: 1 }}>
                        {opt.sym}
                      </span>
                      <span style={{ fontSize: "0.96rem", fontWeight: 500, color: tone }}>
                        {opt.name}
                      </span>
                    </span>
                    <span style={{ fontSize: "0.84rem", color: "var(--v-quiet)" }}>
                      {chosen && opt.correct ? "Correct" : chosen && isSelected ? "Try again" : "Select"}
                    </span>
                  </button>
                );
              })}
            </div>

            <div style={{ marginTop: "1.35rem", minHeight: "46px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
              {chosen ? (
                <>
                  <span style={{ fontSize: "0.92rem", color: chosen.correct ? "#15803D" : "#B91C1C", lineHeight: 1.5, maxWidth: "380px" }}>
                    {chosen.note}
                  </span>
                  <button type="button" className="v-btn v-btn-line v-btn-sm" onClick={() => setPicked(null)}>
                    Reset
                  </button>
                </>
              ) : (
                <span style={{ fontSize: "0.88rem", color: "var(--v-quiet)" }}>
                  Tap any character above to check immediately.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
