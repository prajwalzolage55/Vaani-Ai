"use client";

import React, { useState } from "react";
import ScrollReveal from "./ScrollReveal";

const FAQS = [
  {
    q: "What is VaaniAI?",
    a: "VaaniAI is a digital Sanskrit Learning Studio combining pronunciation practice, visual phonetics, an interactive alphabet explorer, a Study Hub, a multilingual translator, a Hindu calendar (Panchang), and a visual map of Sanskrit scriptures.",
  },
  {
    q: "Who can use VaaniAI?",
    a: "Anyone interested in Sanskrit — from complete beginners learning their first Devanagari letters to students, language enthusiasts, and researchers exploring scriptures and traditional calendar timings.",
  },
  {
    q: "Is VaaniAI completely free to use?",
    a: "Yes! VaaniAI is currently completely free to use. Explore its Sanskrit learning tools and educational resources without a subscription.",
  },
  {
    q: "How can I learn Sanskrit pronunciation?",
    a: "Start by comparing similar sounds in the alphabet and vocal tract guide, then sign in to open Guided Practice for minimal pairs, words, and shlokas, or Free Mode to chant verses freely.",
  },
  {
    q: "What is the Sanskrit Speech Studio?",
    a: "The Speech Studio includes Guided Practice and Free Mode inside your workspace, pairing audio playback, microphone or sample-audio testing, character breakdowns, and articulation-site guidance.",
  },
  {
    q: "How does the Vocal Tract Guide work?",
    a: "It highlights traditional Sanskrit articulation regions — Kanthya (throat), Talavya (palate), Murdhanya (roof of palate), Dantya (teeth), and Oshthya (lips) — along with tongue position and example letters.",
  },
  {
    q: "Can I explore the complete Sanskrit alphabet?",
    a: "Yes. Open the dedicated Sanskrit Alphabet page to browse all vowels, the 5×5 consonant matrix, sibilants, conjuncts, and the 14 Shiva Sutras with audio previews and search filters.",
  },
  {
    q: "What features are available in the Study Hub?",
    a: "The Study Hub brings together a Vedic Heritage manuscript gallery and 6 structured study modules: Learning Roadmap, Sandhi Rules, Noun Cases (Vibhakti), Verb Tenses (Lakara), Common Pitfalls, and Shiva Sutras.",
  },
  {
    q: "Does VaaniAI provide a Hindu calendar?",
    a: "Yes. The Hindu Calendar page calculates daily Panchang details — Tithi, Weekday, Nakshatra, Yoga, Karana, Sunrise/Sunset, Muhurta windows, and monthly observances — supporting both Purnimanta and Amanta systems.",
  },
  {
    q: "Which scriptures are available?",
    a: "The interactive Scripture Tree maps both Shruti (4 Vedas and 108 Upanishads) and Smriti (2 Epics & Bhagavad Gita, 4 Upavedas, 6 Vedangas, 18 Mahapuranas, 18 Upapuranas, 6 Darshanas, Dharma & Niti Texts, and Agamas & Stotras).",
  },
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="v-chapter v-chapter-rule" aria-labelledby="faq-heading">
      <div className="v-wrap">
        <div className="v-faq-layout">
          <ScrollReveal>
            <div className="v-faq-sticky">
              <div className="v-kicker">FAQ</div>
              <h2 id="faq-heading" className="v-h2" style={{ marginBottom: "1rem" }}>
                Frequently Asked Questions.
              </h2>
              <p className="v-body" style={{ maxWidth: "340px" }}>
                VaaniAI is completely free to use today — no subscription or payment required.
              </p>
            </div>
          </ScrollReveal>

          <div className="v-faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q} className={`v-faq-item ${isOpen ? "open" : ""}`}>
                  <button
                    type="button"
                    className="v-faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${idx}`}
                    id={`faq-trigger-${idx}`}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                  >
                    <span>{item.q}</span>
                    <span className="v-faq-plus" aria-hidden="true">+</span>
                  </button>
                  {isOpen && (
                    <div
                      id={`faq-panel-${idx}`}
                      role="region"
                      aria-labelledby={`faq-trigger-${idx}`}
                      className="v-faq-body"
                    >
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
