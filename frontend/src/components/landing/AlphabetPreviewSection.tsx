"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { speakSanskritText } from "@/lib/speech";
import { useToast } from "@/context/ToastContext";
import ScrollReveal from "./ScrollReveal";

type PreviewCat = "vowels" | "consonants" | "sibilants" | "sites";

interface CuratedLetter {
  symbol: string;
  roman: string;
  label: string;
  category: PreviewCat;
}

const CURATED_LETTERS: CuratedLetter[] = [
  // Vowels
  { symbol: "अ", roman: "a", label: "Throat · Short", category: "vowels" },
  { symbol: "आ", roman: "aa", label: "Throat · Long", category: "vowels" },
  { symbol: "इ", roman: "i", label: "Palate · Short", category: "vowels" },
  { symbol: "ई", roman: "ii", label: "Palate · Long", category: "vowels" },
  { symbol: "उ", roman: "u", label: "Lips · Short", category: "vowels" },
  { symbol: "ऋ", roman: "ri", label: "Roof · Vowel", category: "vowels" },
  { symbol: "ए", roman: "e", label: "Throat & Palate", category: "vowels" },
  { symbol: "ऐ", roman: "ai", label: "Throat & Palate", category: "vowels" },
  { symbol: "ओ", roman: "o", label: "Throat & Lips", category: "vowels" },
  { symbol: "औ", roman: "au", label: "Throat & Lips", category: "vowels" },

  // Consonants
  { symbol: "क", roman: "ka", label: "Throat · Stop", category: "consonants" },
  { symbol: "ख", roman: "kha", label: "Throat · Aspirated", category: "consonants" },
  { symbol: "च", roman: "ca", label: "Palate · Stop", category: "consonants" },
  { symbol: "छ", roman: "cha", label: "Palate · Aspirated", category: "consonants" },
  { symbol: "ट", roman: "ta", label: "Roof · Retroflex", category: "consonants" },
  { symbol: "ठ", roman: "tha", label: "Roof · Aspirated", category: "consonants" },
  { symbol: "त", roman: "ta", label: "Teeth · Dental", category: "consonants" },
  { symbol: "थ", roman: "tha", label: "Teeth · Aspirated", category: "consonants" },
  { symbol: "प", roman: "pa", label: "Lips · Stop", category: "consonants" },
  { symbol: "भ", roman: "bha", label: "Lips · Voiced Asp.", category: "consonants" },

  // Sibilants & Conjuncts
  { symbol: "श", roman: "sha", label: "Palatal hiss", category: "sibilants" },
  { symbol: "ष", roman: "sha", label: "Retroflex hiss", category: "sibilants" },
  { symbol: "स", roman: "sa", label: "Dental hiss", category: "sibilants" },
  { symbol: "ह", roman: "ha", label: "Glottal breath", category: "sibilants" },
  { symbol: "क्ष", roman: "ksha", label: "Conjunct · क + ष", category: "sibilants" },

  // Articulation Sites representatives
  { symbol: "क", roman: "Kanthya", label: "Throat origin", category: "sites" },
  { symbol: "च", roman: "Talavya", label: "Palate origin", category: "sites" },
  { symbol: "ट", roman: "Murdhanya", label: "Roof of palate", category: "sites" },
  { symbol: "त", roman: "Dantya", label: "Upper front teeth", category: "sites" },
  { symbol: "प", roman: "Oshthya", label: "Both lips", category: "sites" },
];

const TABS: Array<{ id: PreviewCat; label: string }> = [
  { id: "vowels", label: "Vowels" },
  { id: "consonants", label: "Consonants" },
  { id: "sibilants", label: "Sibilants" },
  { id: "sites", label: "Articulation Points" },
];

export default function AlphabetPreviewSection() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<PreviewCat>("vowels");
  const [playingSym, setPlayingSym] = useState<string | null>(null);

  const items = useMemo(
    () => CURATED_LETTERS.filter((l) => l.category === tab),
    [tab]
  );

  function handleSpeak(sym: string) {
    setPlayingSym(sym);
    speakSanskritText(sym, {
      onNoVoice: () => showToast("Using your browser voice for sound preview.", "info"),
      onEnd: () => setPlayingSym(null),
    });
    setTimeout(() => setPlayingSym((cur) => (cur === sym ? null : cur)), 950);
  }

  return (
    <section id="alphabet" className="lp-section" aria-labelledby="alphabet-heading">
      <div className="lp-container">
        <ScrollReveal>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "1.75rem" }}>
            <div style={{ maxWidth: "600px" }}>
              <div className="lp-eyebrow">
                <span className="lp-eyebrow-dot" />
                Sanskrit Alphabet
              </div>
              <h2 id="alphabet-heading" className="lp-h2" style={{ marginBottom: "0.9rem" }}>
                Explore the Beauty of the Sanskrit Alphabet.
              </h2>
              <p className="lp-lead">
                Understand every letter, its pronunciation, articulation point and phonetic characteristics. Tap any character to hear it spoken.
              </p>
            </div>

            <div className="lp-filter-tabs" role="tablist" aria-label="Filter alphabet preview">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  className={`lp-filter-tab ${tab === t.id ? "active" : ""}`}
                  onClick={() => setTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </ScrollReveal>

        <div className="lp-alpha-grid">
          {items.map((letter) => {
            const isPlaying = playingSym === letter.symbol;
            return (
              <button
                key={`${tab}-${letter.symbol}`}
                type="button"
                className={`lp-alpha-cell ${isPlaying ? "playing" : ""}`}
                onClick={() => handleSpeak(letter.symbol)}
                aria-label={`Listen to ${letter.symbol}, ${letter.roman}, ${letter.label}`}
              >
                <span className="lp-alpha-char">{letter.symbol}</span>
                <span style={{ fontSize: "0.92rem", fontWeight: 600, color: "var(--lp-charcoal)" }}>
                  {letter.roman}
                </span>
                <span style={{ fontSize: "0.76rem", color: "var(--lp-muted)" }}>
                  {letter.label}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: "2.5rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", borderTop: "1px solid var(--lp-border)", paddingTop: "1.5rem" }}>
          <span style={{ fontSize: "0.9rem", color: "var(--lp-muted)" }}>
            Showing a curated preview. The full explorer includes all vowels, the 5×5 consonant matrix, conjuncts, and 14 Shiva Sutras.
          </span>
          <Link href="/alphabet" className="lp-btn lp-btn-outline lp-btn-sm">
            Explore All Letters →
          </Link>
        </div>
      </div>
    </section>
  );
}
