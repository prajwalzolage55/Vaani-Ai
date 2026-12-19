import React from "react";
import Link from "next/link";
import VarnamalaExplorer from "@/components/VarnamalaExplorer";

export default function AlphabetPage() {
  return (
    <main className="lp-root" style={{ minHeight: "80vh", padding: "3.5rem 0 5rem" }}>
      <div className="lp-container">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "1.25rem", marginBottom: "2.25rem" }}>
          <div style={{ maxWidth: "680px" }}>
            <div className="lp-eyebrow">
              <span className="lp-eyebrow-dot" />
              Sanskrit Varnamala
            </div>
            <h1 className="lp-h2" style={{ marginBottom: "0.75rem" }}>
              Explore the Complete Sanskrit Alphabet
            </h1>
            <p className="lp-lead">
              Browse vowels, the five consonant classes, sibilants, conjuncts, and the 14 Shiva Sutras. Click any letter to inspect its articulation site and hear it spoken.
            </p>
          </div>
          <Link href="/login?next=/practice" className="lp-btn lp-btn-primary lp-btn-sm">
            Practice Pronunciation →
          </Link>
        </div>

        <VarnamalaExplorer />
      </div>
    </main>
  );
}
