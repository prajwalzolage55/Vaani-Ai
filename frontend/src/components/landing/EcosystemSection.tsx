import React from "react";
import Link from "next/link";
import ScrollReveal from "./ScrollReveal";

export default function EcosystemSection() {
  return (
    <section id="ecosystem" className="lp-section lp-section-alt" aria-labelledby="ecosystem-heading">
      <div className="lp-container">
        <ScrollReveal>
          <div className="lp-section-head">
            <div className="lp-eyebrow">
              <span className="lp-eyebrow-dot" />
              Connected Platform
            </div>
            <h2 id="ecosystem-heading" className="lp-h2" style={{ marginBottom: "1rem" }}>
              Everything You Need to Explore Sanskrit.
            </h2>
            <p className="lp-lead">
              From learning your first Sanskrit letter to exploring ancient scriptures, experience a connected Sanskrit learning ecosystem.
            </p>
          </div>
        </ScrollReveal>

        {/* Top Asymmetrical Row: 1 Large Featured + 2 Medium Stacked */}
        <div className="lp-eco-top">
          <ScrollReveal>
            <Link href="/#speech-studio" className="lp-eco-panel featured" style={{ height: "100%" }}>
              <div>
                <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--lp-terracotta)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "0.65rem" }}>
                  Featured Experience
                </div>
                <h3 className="lp-h3" style={{ fontSize: "1.75rem", marginBottom: "0.6rem" }}>
                  Sanskrit Speech Studio
                </h3>
                <p className="lp-body" style={{ maxWidth: "480px" }}>
                  Learn pronunciation through phonetic comparisons, vocal tract guidance and structured practice.
                </p>
              </div>

              <div className="lp-eco-preview" style={{ padding: "1.35rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "0.75rem", marginBottom: "1rem" }}>
                  {[
                    { sym: "त", label: "Dental" },
                    { sym: "ट", label: "Retroflex" },
                    { sym: "ण", label: "Nasal Roof" },
                  ].map((item, idx) => (
                    <div
                      key={item.sym}
                      style={{
                        background: idx === 1 ? "var(--lp-terracotta-tint)" : "var(--lp-white)",
                        border: `1px solid ${idx === 1 ? "var(--lp-terracotta-border)" : "var(--lp-border)"}`,
                        borderRadius: "12px",
                        padding: "1.1rem 0.65rem",
                        textAlign: "center",
                      }}
                    >
                      <div className="lp-deva" style={{ fontSize: "2.25rem", color: idx === 1 ? "var(--lp-terracotta-dark)" : "var(--lp-charcoal)" }}>
                        {item.sym}
                      </div>
                      <div style={{ fontSize: "0.76rem", color: "var(--lp-muted)", marginTop: "0.2rem" }}>
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: "var(--lp-muted)", borderTop: "1px solid var(--lp-border)", paddingTop: "0.75rem" }}>
                  <span>Guided drills &amp; free verse recitation</span>
                  <span style={{ color: "var(--lp-terracotta)", fontWeight: 500 }}>Open preview →</span>
                </div>
              </div>
            </Link>
          </ScrollReveal>

          <div className="lp-eco-med-stack">
            <ScrollReveal delayMs={60}>
              <Link href="/alphabet" className="lp-eco-panel" style={{ height: "100%" }}>
                <div>
                  <h3 className="lp-h3" style={{ fontSize: "1.35rem", marginBottom: "0.45rem" }}>
                    Sanskrit Alphabet
                  </h3>
                  <p className="lp-body" style={{ fontSize: "0.92rem" }}>
                    Explore Sanskrit vowels, consonants, articulation points and pronunciation.
                  </p>
                </div>
                <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
                  {["अ", "आ", "क", "च", "ट", "त", "श", "ष"].map((ch) => (
                    <span
                      key={ch}
                      className="lp-deva"
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "10px",
                        background: "var(--lp-beige)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.2rem",
                        color: "var(--lp-charcoal)",
                      }}
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </Link>
            </ScrollReveal>

            <ScrollReveal delayMs={120}>
              <Link href="/panchang" className="lp-eco-panel tinted" style={{ height: "100%" }}>
                <div>
                  <h3 className="lp-h3" style={{ fontSize: "1.35rem", marginBottom: "0.45rem" }}>
                    Hindu Calendar
                  </h3>
                  <p className="lp-body" style={{ fontSize: "0.92rem" }}>
                    Explore Hindu calendar information and daily Panchang.
                  </p>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--lp-border-strong)", paddingTop: "0.85rem", fontSize: "0.84rem" }}>
                  <span style={{ color: "var(--lp-ink-soft)" }}>Tithi · Nakshatra · Muhurta</span>
                  <span style={{ color: "var(--lp-terracotta)", fontWeight: 500 }}>Open →</span>
                </div>
              </Link>
            </ScrollReveal>
          </div>
        </div>

        {/* Bottom Supporting Trio */}
        <div className="lp-eco-bottom">
          <ScrollReveal delayMs={40}>
            <Link href="/learn" className="lp-eco-panel" style={{ height: "100%" }}>
              <div>
                <h3 className="lp-h3" style={{ fontSize: "1.22rem", marginBottom: "0.4rem" }}>
                  Study Hub
                </h3>
                <p className="lp-body" style={{ fontSize: "0.9rem" }}>
                  Access educational resources and structured study experiences.
                </p>
              </div>
              <span className="lp-inline-link">Browse notes →</span>
            </Link>
          </ScrollReveal>

          <ScrollReveal delayMs={90}>
            <Link href="/scriptures" className="lp-eco-panel" style={{ height: "100%" }}>
              <div>
                <h3 className="lp-h3" style={{ fontSize: "1.22rem", marginBottom: "0.4rem" }}>
                  Scriptures
                </h3>
                <p className="lp-body" style={{ fontSize: "0.9rem" }}>
                  Discover Sanskrit scriptures and explore their content.
                </p>
              </div>
              <span className="lp-inline-link">Explore tree →</span>
            </Link>
          </ScrollReveal>

          <ScrollReveal delayMs={140}>
            <Link href="/#translator" className="lp-eco-panel" style={{ height: "100%" }}>
              <div>
                <h3 className="lp-h3" style={{ fontSize: "1.22rem", marginBottom: "0.4rem" }}>
                  Translator
                </h3>
                <p className="lp-body" style={{ fontSize: "0.9rem" }}>
                  Explore multilingual translation capabilities.
                </p>
              </div>
              <span className="lp-inline-link">See languages →</span>
            </Link>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
