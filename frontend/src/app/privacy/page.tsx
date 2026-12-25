import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How VaaniAI protects learner accounts, audio processing, and practice data.",
};

export default function PrivacyPage() {
  return (
    <main className="v-page" style={{ padding: "5rem 0 6rem", minHeight: "75vh" }}>
      <div className="v-wrap" style={{ maxWidth: "760px" }}>
        <div className="v-kicker">Legal</div>
        <h1 className="v-h2" style={{ marginBottom: "1.25rem" }}>Privacy Policy</h1>
        <p className="v-lead" style={{ marginBottom: "2.5rem" }}>
          VaaniAI respects learner privacy. Only the information needed to sign you in and track your pronunciation practice is stored.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "2rem", color: "var(--v-ink)", lineHeight: 1.7 }}>
          <section>
            <h2 className="v-h3" style={{ fontSize: "1.25rem", marginBottom: "0.45rem" }}>Account Information</h2>
            <p className="v-body">Authentication is handled via Firebase Auth (email/password or Google sign-in). Your profile stores your display name, email, preferred level, and daily practice goal.</p>
          </section>
          <section>
            <h2 className="v-h3" style={{ fontSize: "1.25rem", marginBottom: "0.45rem" }}>Voice Recordings</h2>
            <p className="v-body">Audio submitted during Practice Mode or Free Mode is processed temporarily for phonetic feedback and removed from the server after analysis completes.</p>
          </section>
          <section>
            <h2 className="v-h3" style={{ fontSize: "1.25rem", marginBottom: "0.45rem" }}>Practice &amp; Translation History</h2>
            <p className="v-body">Authenticated learners can review or delete their saved pronunciation attempts and translation history at any time inside the workspace.</p>
          </section>
          <section>
            <h2 className="v-h3" style={{ fontSize: "1.25rem", marginBottom: "0.45rem" }}>Third-Party Scripture Embeds &amp; Copyright</h2>
            <p className="v-body">
              VaaniAI does not host or store third-party scripture PDFs on its servers. Embedded texts and download links are provided via Internet Archive for non-commercial educational study with credit to their respective publishers and authors. Rights holders may request immediate removal by emailing us below.
            </p>
          </section>
          <section>
            <h2 className="v-h3" style={{ fontSize: "1.25rem", marginBottom: "0.45rem" }}>Contact &amp; Account Requests</h2>
            <p className="v-body">
              For privacy questions, feedback, or data removal requests, email us at{" "}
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
