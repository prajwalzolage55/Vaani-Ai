import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of use for VaaniAI's free Sanskrit learning studio.",
};

export default function TermsPage() {
  return (
    <main className="v-page" style={{ padding: "5rem 0 6rem", minHeight: "75vh" }}>
      <div className="v-wrap" style={{ maxWidth: "760px" }}>
        <div className="v-kicker">Legal</div>
        <h1 className="v-h2" style={{ marginBottom: "1.25rem" }}>Terms of Service</h1>
        <p className="v-lead" style={{ marginBottom: "2.5rem" }}>
          VaaniAI is provided as an open, free educational studio for exploring Sanskrit pronunciation, phonetics, scriptures, and calendar traditions.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "2rem", color: "var(--v-ink)", lineHeight: 1.7 }}>
          <section>
            <h2 className="v-h3" style={{ fontSize: "1.25rem", marginBottom: "0.45rem" }}>Educational Use</h2>
            <p className="v-body">Phonetic tips, translation outputs, and scripture summaries are designed to support self-study alongside traditional teachers and authentic source texts.</p>
          </section>
          <section>
            <h2 className="v-h3" style={{ fontSize: "1.25rem", marginBottom: "0.45rem" }}>Fair Usage</h2>
            <p className="v-body">To keep VaaniAI free and responsive for all learners, automated scraping and excessive API requests to speech or translation endpoints are rate-limited.</p>
          </section>
          <section>
            <h2 className="v-h3" style={{ fontSize: "1.25rem", marginBottom: "0.45rem" }}>Copyright &amp; Takedown Notice</h2>
            <p className="v-body">
              Original ancient Sanskrit scriptures are in the public domain. Translations, commentaries, and scanned editions linked from Internet Archive remain the property of their respective publishers and authors (such as Gita Press, Gorakhpur, Bhaktivedanta Book Trust, BORI, and classical scholars). VaaniAI does not host these PDFs and links them strictly for non-commercial educational study. If you are a rights holder and wish to have any link or embed removed, please email{" "}
              <a href="mailto:prajwalzolage55@gmail.com" style={{ color: "var(--v-terracotta)", fontWeight: 600 }}>
                prajwalzolage55@gmail.com
              </a>{" "}
              and we will remove it promptly.
            </p>
          </section>
          <section>
            <h2 className="v-h3" style={{ fontSize: "1.25rem", marginBottom: "0.45rem" }}>Support &amp; Feedback</h2>
            <p className="v-body">
              Questions or suggestions? Reach out at{" "}
              <a href="mailto:prajwalzolage55@gmail.com" style={{ color: "var(--v-terracotta)", fontWeight: 600 }}>
                prajwalzolage55@gmail.com
              </a>
              .
            </p>
          </section>
        </div>

        <div style={{ marginTop: "3rem" }}>
          <Link href="/" className="v-arrow-link">← Back to Home</Link>
        </div>
      </div>
    </main>
  );
}
