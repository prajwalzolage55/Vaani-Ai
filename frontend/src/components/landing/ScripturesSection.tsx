import React from "react";
import Link from "next/link";
import ScrollReveal from "./ScrollReveal";

const FEATURED_SCRIPTURES = [
  {
    title: "4 Vedas",
    sanskrit: "चतुर्वेदाः",
    branch: "Shruti",
    desc: "Rig, Yajur, Sama, and Atharva — foundational hymns, formulas, and chants.",
  },
  {
    title: "108 Upanishads",
    sanskrit: "उपनिषदः",
    branch: "Shruti",
    desc: "Core teacher-student dialogues exploring consciousness, self, and truth.",
  },
  {
    title: "Epics & Bhagavad Gita",
    sanskrit: "इतिहासः",
    branch: "Smriti",
    desc: "Ramayana, Mahabharata, and the 700-verse guide for daily living.",
  },
  {
    title: "18 Mahapuranas",
    sanskrit: "महापुराणानि",
    branch: "Smriti",
    desc: "Encyclopedic narratives of devotion, heritage, rivers, and festivals.",
  },
];

export default function ScripturesSection() {
  return (
    <section className="lp-section lp-section-alt" aria-labelledby="scriptures-heading">
      <div className="lp-container">
        <ScrollReveal>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "1.5rem", marginBottom: "3rem" }}>
            <div style={{ maxWidth: "620px" }}>
              <div className="lp-eyebrow">
                <span className="lp-eyebrow-dot" />
                Sacred Texts
              </div>
              <h2 id="scriptures-heading" className="lp-h2" style={{ marginBottom: "0.9rem" }}>
                Explore the Wisdom of Ancient Scriptures.
              </h2>
              <p className="lp-lead">
                Discover Sanskrit scriptures mapped into a clean visual tree so even first-time explorers know where to begin.
              </p>
            </div>
            <Link href="/scriptures" className="lp-btn lp-btn-primary">
              Explore Scriptures
            </Link>
          </div>
        </ScrollReveal>

        <div className="lp-books-grid">
          {FEATURED_SCRIPTURES.map((book, idx) => (
            <ScrollReveal key={book.title} delayMs={idx * 60}>
              <Link href="/scriptures" className="lp-book-folio" style={{ height: "100%" }}>
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--lp-sand)", marginBottom: "0.85rem" }}>
                    {book.branch}
                  </div>
                  <div className="lp-deva" style={{ fontSize: "1.18rem", color: "var(--lp-terracotta)", marginBottom: "0.45rem" }}>
                    {book.sanskrit}
                  </div>
                  <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem", fontWeight: 600, color: "var(--lp-charcoal)", marginBottom: "0.55rem" }}>
                    {book.title}
                  </h3>
                  <p style={{ fontSize: "0.88rem", lineHeight: 1.55, color: "var(--lp-muted)" }}>
                    {book.desc}
                  </p>
                </div>

                <div style={{ paddingTop: "1rem", marginTop: "1rem", borderTop: "1px solid var(--lp-border)", fontSize: "0.82rem", fontWeight: 500, color: "var(--lp-charcoal)" }}>
                  View in tree →
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>

        <p style={{ marginTop: "1.75rem", fontSize: "0.86rem", color: "var(--lp-muted)" }}>
          Also mapped in the interactive tree: 4 Upavedas, 6 Vedangas, 18 Upapuranas, 6 Darshanas, Dharma &amp; Niti Texts, and Agamas &amp; Stotras.
        </p>
      </div>
    </section>
  );
}
