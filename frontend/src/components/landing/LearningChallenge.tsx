import React from "react";
import ScrollReveal from "./ScrollReveal";

const CHALLENGES = [
  "Similar Sanskrit sounds are difficult to distinguish.",
  "Correct tongue placement is difficult to understand.",
  "Learning resources are scattered across different platforms.",
  "Pronunciation practice often lacks structured guidance.",
  "Understanding Sanskrit requires more than memorizing letters.",
];

const JOURNEY_STEPS = [
  { step: "01", title: "Hear the Contrast", detail: "Compare dental, retroflex, and aspirated pairs clearly." },
  { step: "02", title: "See the Placement", detail: "Visual vocal tract mapping for every articulation site." },
  { step: "03", title: "Practice & Translate", detail: "Guided drills, verse recitation, and 4-language lookup." },
  { step: "04", title: "Explore Context", detail: "Connect sounds to the Study Hub, Panchang, and Scriptures." },
];

export default function LearningChallenge() {
  return (
    <section className="lp-section" aria-labelledby="challenge-heading">
      <div className="lp-container">
        <div className="lp-split-grid">
          {/* Left: Editorial Challenges */}
          <ScrollReveal>
            <div>
              <div className="lp-eyebrow">
                <span className="lp-eyebrow-dot" />
                Why Learners Struggle
              </div>
              <h2 id="challenge-heading" className="lp-h2">
                Learning Sanskrit Should Feel Clear, Not Complicated.
              </h2>

              <ul className="lp-challenge-list">
                {CHALLENGES.map((item, i) => (
                  <li key={item} className="lp-challenge-row">
                    <span className="lp-challenge-num">0{i + 1}</span>
                    <span style={{ fontSize: "1.02rem", color: "var(--lp-ink-soft)", lineHeight: 1.55 }}>
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>

          {/* Right: Structured VaaniAI Solution Visual */}
          <ScrollReveal delayMs={100}>
            <div className="lp-solution-panel">
              <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--lp-terracotta)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "0.65rem" }}>
                The VaaniAI Approach
              </div>
              <p className="lp-h3" style={{ fontSize: "1.4rem", marginBottom: "1.75rem" }}>
                VaaniAI brings pronunciation, phonetics, learning resources and Sanskrit knowledge together in one place.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {JOURNEY_STEPS.map((node, i) => (
                  <div key={node.step} className={`lp-flow-node ${i === 1 ? "highlight" : ""}`}>
                    <div>
                      <div style={{ fontSize: "0.94rem", fontWeight: 600, color: "var(--lp-charcoal)" }}>
                        {node.title}
                      </div>
                      <div style={{ fontSize: "0.84rem", color: "var(--lp-muted)", marginTop: "0.15rem" }}>
                        {node.detail}
                      </div>
                    </div>
                    <span style={{ fontFamily: "var(--font-display)", fontSize: "0.8rem", fontWeight: 600, color: i === 1 ? "var(--lp-terracotta)" : "var(--lp-sand)" }}>
                      {node.step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
