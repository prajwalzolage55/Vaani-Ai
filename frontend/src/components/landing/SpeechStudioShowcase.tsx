"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { speakSanskritText } from "@/lib/speech";
import SthanaDiagram from "@/components/SthanaDiagram";
import ScrollReveal from "./ScrollReveal";

const STUDIO_WORDS = [
  {
    word: "सत्यम्",
    roman: "satyam",
    meaning: "Truth",
    segments: [
      { ch: "स", site: "Dental", key: "dantya", note: "Flat tongue tip close to the upper front teeth for a crisp hiss." },
      { ch: "त्य", site: "Dental · Palate", key: "talavya", note: "Quick glide from dental त into soft palatal य." },
      { ch: "म्", site: "Lips · Nasal", key: "oshthya", note: "Seal both lips cleanly while voice resonates through the nose." },
    ],
  },
  {
    word: "विष्णुः",
    roman: "vishnuh",
    meaning: "All-pervading",
    segments: [
      { ch: "वि", site: "Teeth & Lips", key: "dantoshthya", note: "Upper teeth lightly graze the inner edge of the lower lip." },
      { ch: "ष्णु", site: "Retroflex Roof", key: "murdhanya", note: "Curl the tongue tip backward to the dome for both ष and ण." },
      { ch: "ः", site: "Throat Breath", key: "kanthya", note: "Soft breath echo repeating the timbre of the preceding vowel उ." },
    ],
  },
  {
    word: "शान्तिः",
    roman: "shantih",
    meaning: "Peace",
    segments: [
      { ch: "शा", site: "Palate", key: "talavya", note: "Soft palatal hiss followed by a full two-beat long vowel आ." },
      { ch: "न्ति", site: "Teeth", key: "dantya", note: "Keep both nasal न and stop त neatly behind the upper teeth." },
      { ch: "ः", site: "Throat Breath", key: "kanthya", note: "Light breath release echoing the final इ vowel." },
    ],
  },
];

export default function SpeechStudioShowcase() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [wordIdx, setWordIdx] = useState(1);
  const [segIdx, setSegIdx] = useState(1);
  const [playing, setPlaying] = useState(false);

  const entry = STUDIO_WORDS[wordIdx];
  const segment = entry.segments[segIdx] || entry.segments[0];

  function handleListen() {
    setPlaying(true);
    speakSanskritText(entry.word, {
      onNoVoice: () => showToast("Using your device voice for audio preview.", "info"),
      onEnd: () => setPlaying(false),
    });
    setTimeout(() => setPlaying(false), 1150);
  }

  return (
    <section id="speech-studio" className="v-chapter" aria-labelledby="studio-heading">
      <div className="v-wrap">
        <ScrollReveal>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "2rem" }}>
            <div style={{ maxWidth: "680px" }}>
              <div className="v-kicker">Sanskrit Speech Studio</div>
              <h2 id="studio-heading" className="v-h2">
                Master the Sounds of Sanskrit.
              </h2>
              <p className="v-lead" style={{ marginTop: "1rem" }}>
                Break any word into individual articulation sites, listen to clear examples, and inspect exact tongue posture before you speak aloud.
              </p>
            </div>
            <Link href={user ? "/practice" : "/login?next=/practice"} className="v-btn v-btn-dark">
              Explore Speech Studio
            </Link>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={80}>
          <div className="v-studio-frame">
            <div className="v-stage-chrome">
              <div className="v-chrome-left">
                <span>Syllable Breakdown &amp; Articulation Inspector</span>
              </div>
              <div className="v-seg" role="tablist" aria-label="Select word preview">
                {STUDIO_WORDS.map((w, i) => (
                  <button
                    key={w.word}
                    type="button"
                    role="tab"
                    aria-selected={wordIdx === i}
                    className={`v-seg-btn v-deva ${wordIdx === i ? "active" : ""}`}
                    onClick={() => {
                      setWordIdx(i);
                      setSegIdx(0);
                    }}
                  >
                    {w.word}
                  </button>
                ))}
              </div>
            </div>

            <div className="v-studio-grid">
              <div className="v-studio-left">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1.5rem", flexWrap: "wrap" }}>
                  <div>
                    <div className="v-deva-art" style={{ fontSize: "clamp(3.6rem, 6vw, 5.2rem)", color: "var(--v-charcoal)", lineHeight: 1.08 }}>
                      {entry.word}
                    </div>
                    <div style={{ fontSize: "1.05rem", color: "var(--v-muted)", marginTop: "0.35rem" }}>
                      {entry.roman} · {entry.meaning}
                    </div>
                  </div>
                  <button type="button" onClick={handleListen} className="v-btn v-btn-line v-btn-sm">
                    {playing ? "Playing..." : "Listen Word"}
                  </button>
                </div>

                <div>
                  <div style={{ fontSize: "0.78rem", color: "var(--v-quiet)", marginBottom: "0.75rem" }}>
                    Select a syllable to highlight its vocal placement
                  </div>
                  <div className="v-char-strip">
                    {entry.segments.map((s, i) => (
                      <button
                        key={`${entry.word}-${s.ch}-${i}`}
                        type="button"
                        onClick={() => setSegIdx(i)}
                        className={`v-char-chip ${segIdx === i ? "active" : ""}`}
                      >
                        <div className="v-deva" style={{ fontSize: "2rem", color: segIdx === i ? "var(--v-terracotta-deep)" : "var(--v-charcoal)" }}>
                          {s.ch}
                        </div>
                        <div style={{ fontSize: "0.78rem", color: "var(--v-muted)", marginTop: "0.2rem" }}>
                          {s.site}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ paddingTop: "1.25rem", borderTop: "1px solid var(--v-line)", fontSize: "1rem", color: "var(--v-ink)", lineHeight: 1.6 }}>
                  {segment.note}
                </div>
              </div>

              <div className="v-studio-right v-diagram-clean">
                <SthanaDiagram
                  expectedSthana={segment.key}
                  customLabel={`${segment.ch} · ${segment.site}`}
                />
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
