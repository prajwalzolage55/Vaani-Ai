import React from "react";
import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="lp-root" style={{ padding: "5rem 0 6rem", minHeight: "75vh" }}>
      <div className="lp-container" style={{ maxWidth: "760px" }}>
        <div className="lp-eyebrow">
          <span className="lp-eyebrow-dot" />
          Legal
        </div>
        <h1 className="lp-h2" style={{ marginBottom: "1.25rem" }}>Privacy Policy</h1>
        <p className="lp-lead" style={{ marginBottom: "2.25rem" }}>
          VaaniAI respects learner privacy. Only the information needed to sign you in and track your pronunciation practice is stored.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem", color: "var(--lp-ink-soft)", lineHeight: 1.7 }}>
          <section>
            <h2 className="lp-h3" style={{ fontSize: "1.2rem", marginBottom: "0.45rem" }}>Account Information</h2>
            <p>Authentication is handled via Firebase Auth (email/password or Google sign-in). Your profile stores your display name, email, preferred level, and daily practice goal.</p>
          </section>
          <section>
            <h2 className="lp-h3" style={{ fontSize: "1.2rem", marginBottom: "0.45rem" }}>Voice Recordings</h2>
            <p>Audio submitted during Practice Mode or Free Mode is processed temporarily for phonetic feedback and removed from the server after analysis completes.</p>
          </section>
          <section>
            <h2 className="lp-h3" style={{ fontSize: "1.2rem", marginBottom: "0.45rem" }}>Practice &amp; Translation History</h2>
            <p>Authenticated learners can review or delete their saved pronunciation attempts and translation history at any time inside the workspace.</p>
          </section>
        </div>

        <div style={{ marginTop: "3rem" }}>
          <Link href="/" className="lp-inline-link">← Back to Home</Link>
        </div>
      </div>
    </main>
  );
}
