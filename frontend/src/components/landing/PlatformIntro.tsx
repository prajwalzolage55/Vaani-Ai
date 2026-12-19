import React from "react";
import ScrollReveal from "./ScrollReveal";

const PILLARS = [
  {
    title: "Language",
    desc: "Learn Sanskrit letters, pronunciation and phonetic structure.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="23" />
      </svg>
    ),
  },
  {
    title: "Learning",
    desc: "Practice, explore and strengthen your understanding.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
        <path d="M8 7h8" />
        <path d="M8 11h6" />
      </svg>
    ),
  },
  {
    title: "Knowledge",
    desc: "Discover scriptures, translations and the Hindu calendar.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3a14.5 14.5 0 0 0 0 18 14.5 14.5 0 0 0 0-18" />
        <path d="M3 12h18" />
      </svg>
    ),
  },
];

export default function PlatformIntro() {
  return (
    <section id="platform-intro" className="lp-section lp-section-white" aria-labelledby="intro-heading">
      <div className="lp-container">
        <ScrollReveal>
          <div style={{ maxWidth: "700px", marginBottom: "3.25rem" }}>
            <div className="lp-eyebrow">
              <span className="lp-eyebrow-dot" />
              A Complete Ecosystem
            </div>
            <h2 id="intro-heading" className="lp-h2" style={{ marginBottom: "1rem" }}>
              More Than a Sanskrit Learning Tool.
            </h2>
            <p className="lp-lead">
              A connected learning experience designed to help you understand Sanskrit from its sounds and structure to its literature and traditions.
            </p>
          </div>
        </ScrollReveal>

        <div className="lp-pillars-row">
          {PILLARS.map((pillar, i) => (
            <ScrollReveal key={pillar.title} delayMs={i * 70}>
              <div className="lp-pillar-item">
                <div className="lp-pillar-icon">{pillar.icon}</div>
                <h3 className="lp-h3" style={{ fontSize: "1.35rem" }}>
                  {pillar.title}
                </h3>
                <p className="lp-body">{pillar.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
