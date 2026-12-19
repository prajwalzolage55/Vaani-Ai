import React from "react";
import ScrollReveal from "./ScrollReveal";

const PILLARS = [
  { num: "01", title: "Language", desc: "Learn Sanskrit letters, pronunciation and phonetic structure from the ground up." },
  { num: "02", title: "Learning", desc: "Practice deliberately with audio contrasts, visual guides and structured notes." },
  { num: "03", title: "Knowledge", desc: "Discover scriptures, multilingual translation and the daily Hindu calendar." },
];

const CHALLENGES = [
  {
    num: "01",
    problem: "Similar Sanskrit sounds blur together easily.",
    solution: "Side-by-side contrasts clarify dental, retroflex, and aspirated pairs immediately.",
  },
  {
    num: "02",
    problem: "Exact tongue placement is hard to picture from text alone.",
    solution: "Interactive vocal tract diagrams show where each sound begins.",
  },
  {
    num: "03",
    problem: "Resources are scattered across unrelated sites and books.",
    solution: "Alphabet, study notes, translator, calendar, and scriptures live together in one studio.",
  },
  {
    num: "04",
    problem: "Memorizing letters without hearing context slows progress.",
    solution: "Audio playback connects every character to classical grammar and real verses.",
  },
];

export default function ManifestoSection() {
  return (
    <section id="platform-intro" className="v-chapter v-chapter-rule" aria-labelledby="manifesto-heading">
      <div className="v-wrap">
        <ScrollReveal>
          <div className="v-kicker">More Than a Pronunciation Tool</div>
          <h2 id="manifesto-heading" className="v-manifesto-lead">
            A connected digital ecosystem designed to help you understand Sanskrit — from its earliest sounds and tongue placement to its literature, calendar, and scriptures.
          </h2>
        </ScrollReveal>

        <div className="v-pillars-open">
          {PILLARS.map((p, i) => (
            <ScrollReveal key={p.title} delayMs={i * 60}>
              <div>
                <div style={{ fontSize: "0.8rem", fontWeight: 500, color: "var(--v-terracotta)", marginBottom: "0.75rem" }}>
                  {p.num}
                </div>
                <h3 className="v-h3" style={{ marginBottom: "0.55rem" }}>{p.title}</h3>
                <p className="v-body">{p.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* Seamless Challenge → Solution Typographic Comparison (Zero Cards) */}
        <div className="v-contrast-table">
          <div style={{ padding: "1rem 0 0.75rem", display: "grid", gridTemplateColumns: "72px minmax(0, 1fr) minmax(0, 1fr)", gap: "2rem", fontSize: "0.76rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--v-quiet)" }}>
            <span />
            <span>Why Sanskrit Feels Hard</span>
            <span style={{ color: "var(--v-terracotta)" }}>How VaaniAI Helps</span>
          </div>

          {CHALLENGES.map((row) => (
            <div key={row.num} className="v-contrast-row">
              <span style={{ fontSize: "0.82rem", fontWeight: 500, color: "var(--v-quiet)" }}>
                {row.num}
              </span>
              <p style={{ fontSize: "1.02rem", color: "var(--v-ink)", lineHeight: 1.55 }}>
                {row.problem}
              </p>
              <p style={{ fontSize: "1.02rem", color: "var(--v-muted)", lineHeight: 1.55 }}>
                {row.solution}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
