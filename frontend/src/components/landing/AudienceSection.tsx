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
    desc: "Understand the structure and sounds of Sanskrit through clear visual guides.",
  },
  {
    num: "04",
    title: "Researchers and Knowledge Seekers",
    desc: "Explore Sanskrit resources, daily Panchang, and scriptures in one organized studio.",
  },
];

export default function AudienceSection() {
  return (
    <section className="v-chapter" aria-labelledby="audience-heading">
      <div className="v-wrap">
        <ScrollReveal>
          <div style={{ maxWidth: "680px", marginBottom: "3.25rem" }}>
            <div className="v-kicker">Who Is It For</div>
            <h2 id="audience-heading" className="v-h2">
              Designed for Every Sanskrit Explorer.
            </h2>
          </div>
        </ScrollReveal>

        <div style={{ borderTop: "1px solid var(--v-line)" }}>
          {AUDIENCES.map((item) => (
            <div key={item.title} className="v-audience-row">
              <span style={{ fontSize: "0.82rem", fontWeight: 500, color: "var(--v-terracotta)" }}>
                {item.num}
              </span>
              <h3 className="v-h3" style={{ fontSize: "clamp(1.25rem, 2vw, 1.55rem)" }}>
                {item.title}
              </h3>
              <p className="v-body">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

