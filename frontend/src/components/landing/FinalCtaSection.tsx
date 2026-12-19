"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import ScrollReveal from "./ScrollReveal";

export default function FinalCtaSection() {
  const { user } = useAuth();

  return (
    <section className="v-final-cta" aria-labelledby="final-cta-heading">
      <div className="v-wrap">
        <ScrollReveal>
          <div className="v-final-grid">
            <div>
              <div className="v-kicker">Explore Sanskrit. Learn Without Limits.</div>
              <h2 id="final-cta-heading" className="v-display" style={{ fontSize: "clamp(2.4rem, 5vw, 4.2rem)", marginBottom: "1.25rem" }}>
                Begin Your Journey
                <br />
                Into Sanskrit.
              </h2>
              <p className="v-lead" style={{ maxWidth: "540px", marginBottom: "2.25rem" }}>
                Explore the sounds, structure and timeless knowledge of Sanskrit with VaaniAI — completely free.
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem" }}>
                <Link href={user ? "/dashboard" : "/login"} className="v-btn v-btn-dark">
                  {user ? "Open Studio" : "Start Learning Free"}
                </Link>
                <a href="#ecosystem" className="v-btn v-btn-line">
                  Explore VaaniAI
                </a>
              </div>
            </div>

            <div className="v-final-glyph" aria-hidden="true">
              वाणी
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
