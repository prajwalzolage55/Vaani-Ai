import React from "react";
import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="lp-root" style={{ padding: "5rem 0 6rem", minHeight: "75vh" }}>
      <div className="lp-container" style={{ maxWidth: "760px" }}>
        <div className="lp-eyebrow">
          <span className="lp-eyebrow-dot" />
          Legal
        </div>
        <h1 className="lp-h2" style={{ marginBottom: "1.25rem" }}>Terms of Service</h1>
        <p className="lp-lead" style={{ marginBottom: "2.25rem" }}>
          VaaniAI is provided as an open, free educational studio for exploring Sanskrit pronunciation, phonetics, scriptures, and calendar traditions.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem", color: "var(--lp-ink-soft)", lineHeight: 1.7 }}>
          <section>
            <h2 className="lp-h3" style={{ fontSize: "1.2rem", marginBottom: "0.45rem" }}>Educational Use</h2>
            <p>Phonetic tips, translation outputs, and scripture summaries are designed to support self-study alongside traditional teachers and authentic source texts.</p>
          </section>
          <section>
            <h2 className="lp-h3" style={{ fontSize: "1.2rem", marginBottom: "0.45rem" }}>Fair Usage</h2>
            <p>To keep VaaniAI free and responsive for all learners, automated scraping and excessive API requests to speech or translation endpoints are rate-limited.</p>
          </section>
        </div>

        <div style={{ marginTop: "3rem" }}>
          <Link href="/" className="lp-inline-link">← Back to Home</Link>
        </div>
      </div>
    </main>
  );
}
