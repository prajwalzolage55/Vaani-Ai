import React from "react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="pub-footer">
      <div className="pub-footer-inner">
        <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
          <span className="mn-brand-badge" style={{ width: "26px", height: "26px", fontSize: "0.82rem", borderRadius: "7px" }}>
            वा
          </span>
          <span>
            <strong style={{ color: "var(--text-primary)", fontWeight: 600 }}>VaaniAI</strong> — Sanskrit Learning Studio
          </span>
        </div>

        <nav aria-label="Footer Navigation" style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap" }}>
          <Link href="/" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
            Home
          </Link>
          <Link href="/#varnamala" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
            Alphabet
          </Link>
          <Link href="/learn" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
            Study Hub
          </Link>
          <Link href="/panchang" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
            Hindu Calendar
          </Link>
          <Link href="/scriptures" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>
            Scriptures
          </Link>
          <Link href="/login" style={{ color: "var(--text-primary)", textDecoration: "none", fontWeight: 600 }}>
            Sign In
          </Link>
        </nav>
      </div>
    </footer>
  );
}
