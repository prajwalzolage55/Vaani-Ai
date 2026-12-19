import React from "react";
import ScrollReveal from "./ScrollReveal";

const AUDIENCES = [
  {
    num: "01",
    title: "Students",
    desc: "Build a stronger understanding of Sanskrit pronunciation and language fundamentals.",
  },
  {
    num: "02",
    title: "Sanskrit Learners",
    desc: "Explore letters, phonetics and structured practice at your own pace.",
  },
  {
    num: "03",
    title: "Language Enthusiasts",
    desc: "Understand the structure and sounds of Sanskrit with clear visual guides.",
  },
  {
    num: "04",
    title: "Researchers and Knowledge Seekers",
    desc: "Explore Sanskrit resources, calendar traditions, and scriptures in one organized space.",
  },
];

export default function AudienceSection() {
  return (
    <section className="lp-section" aria-labelledby="audience-heading">
      <div className="lp-container">
        <ScrollReveal>
          <div className="lp-section-head">
            <div className="lp-eyebrow">
              <span className="lp-eyebrow-dot" />
              Who It&apos;s For
            </div>
            <h2 id="audience-heading" className="lp-h2">
              Designed for Every Sanskrit Explorer.
            </h2>
          </div>
        </ScrollReveal>

        <div className="lp-audience-grid">
          {AUDIENCES.map((item, i) => (
            <ScrollReveal key={item.title} delayMs={i * 60}>
              <div className="lp-audience-col">
                <span style={{ fontFamily: "var(--font-display)", fontSize: "0.8rem", fontWeight: 600, color: "var(--lp-terracotta)" }}>
                  {item.num}
                </span>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.22rem", fontWeight: 600, color: "var(--lp-charcoal)" }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: "0.94rem", lineHeight: 1.6, color: "var(--lp-muted)" }}>
                  {item.desc}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
