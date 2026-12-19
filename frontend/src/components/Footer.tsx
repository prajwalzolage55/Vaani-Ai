import React from "react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="lp-footer">
      <div className="lp-container">
        <div className="lp-footer-grid">
          {/* Column 1 — Brand */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <Link href="/" className="lp-brand">
              <span className="lp-brand-mark" aria-hidden="true">वा</span>
              <span>VaaniAI</span>
            </Link>
            <p style={{ fontSize: "0.9rem", lineHeight: 1.65, color: "var(--lp-muted)", maxWidth: "280px" }}>
              A modern digital space to learn Sanskrit, understand its sounds and explore its knowledge.
            </p>
          </div>

          {/* Column 2 — Learn */}
          <div>
            <div className="lp-footer-col-title">Learn</div>
            <ul className="lp-footer-links">
              <li><Link href="/alphabet">Sanskrit Alphabet</Link></li>
              <li><Link href="/#speech-studio">Speech Studio</Link></li>
              <li><Link href="/learn">Study Hub</Link></li>
            </ul>
          </div>

          {/* Column 3 — Explore */}
          <div>
            <div className="lp-footer-col-title">Explore</div>
            <ul className="lp-footer-links">
              <li><Link href="/panchang">Hindu Calendar</Link></li>
              <li><Link href="/scriptures">Scriptures</Link></li>
              <li><Link href="/#translator">Translator</Link></li>
            </ul>
          </div>

          {/* Column 4 — Platform */}
          <div>
            <div className="lp-footer-col-title">Company</div>
            <ul className="lp-footer-links">
              <li><Link href="/#platform-intro">About</Link></li>
              <li><Link href="/#faq">Support</Link></li>
              <li><Link href="/#faq">Contact</Link></li>
            </ul>
          </div>

          {/* Column 5 — Legal */}
          <div>
            <div className="lp-footer-col-title">Legal</div>
            <ul className="lp-footer-links">
              <li><Link href="/privacy">Privacy Policy</Link></li>
              <li><Link href="/terms">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="lp-footer-bottom">
          <span>© 2026 VaaniAI. Free Sanskrit Learning Studio.</span>
          <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap" }}>
            <Link href="/privacy" style={{ color: "var(--lp-muted)", textDecoration: "none" }}>
              Privacy Policy
            </Link>
            <Link href="/terms" style={{ color: "var(--lp-muted)", textDecoration: "none" }}>
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
