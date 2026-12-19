import React from "react";
import Link from "next/link";
import VarnamalaExplorer from "@/components/VarnamalaExplorer";

export default function AlphabetPage() {
  return (
    <main className="v-page" style={{ minHeight: "80vh", padding: "3.5rem 0 5rem" }}>
      <div className="v-wrap">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "1.5rem", marginBottom: "2.5rem" }}>
          <div style={{ maxWidth: "680px" }}>
            <div className="v-kicker">Sanskrit Varnamala</div>
            <h1 className="v-h2" style={{ marginBottom: "0.75rem" }}>
              Explore the Complete Sanskrit Alphabet
            </h1>
            <p className="v-lead">
              Browse vowels, the five consonant classes, sibilants, conjuncts, and the 14 Shiva Sutras. Click any letter to inspect its articulation site and hear it spoken.
            </p>
          </div>
          <Link href="/login?next=/practice" className="v-btn v-btn-dark v-btn-sm">
            Practice Pronunciation →
          </Link>
        </div>

        <VarnamalaExplorer />
      </div>
    </main>
  );
}
