"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import ScrollReveal from "./ScrollReveal";

export default function FinalCtaSection() {
  const { user } = useAuth();

  return (
    <section className="lp-section" aria-labelledby="final-cta-heading">
      <div className="lp-container">
        <ScrollReveal>
          <div className="lp-final-cta">
            <span className="lp-cta-watermark" aria-hidden="true">वाणी</span>
            <div style={{ position: "relative", zIndex: 1, maxWidth: "680px", margin: "0 auto" }}>
              <div className="lp-eyebrow">
                <span className="lp-eyebrow-dot" />
                Explore Sanskrit. Learn Without Limits.
              </div>

              <h2 id="final-cta-heading" className="lp-h2" style={{ fontSize: "clamp(2.2rem, 4.4vw, 3.6rem)", marginBottom: "1.1rem" }}>
                Begin Your Journey Into Sanskrit.
              </h2>

              <p className="lp-lead" style={{ marginBottom: "2.2rem" }}>
                Explore the sounds, structure and timeless knowledge of Sanskrit with VaaniAI.
              </p>

              <div style={{ display: "flex", justifyContent: "center", gap: "0.9rem", flexWrap: "wrap" }}>
                <Link href={user ? "/dashboard" : "/login"} className="lp-btn lp-btn-primary">
                  {user ? "Open Studio" : "Start Learning Free"}
                </Link>
                <a href="#ecosystem" className="lp-btn lp-btn-outline" style={{ background: "var(--lp-white)" }}>
                  Explore VaaniAI
                </a>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
