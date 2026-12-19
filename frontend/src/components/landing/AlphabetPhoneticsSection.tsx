"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { speakSanskritText } from "@/lib/speech";
import { useToast } from "@/context/ToastContext";
import ScrollReveal from "./ScrollReveal";

type SpecimenTab = "vowels" | "consonants" | "sibilants" | "sites";

interface SpecimenLetter {
  symbol: string;
  roman: string;
  site: string;
  detail: string;
  sutra: string;
  effort: string;
  cat: SpecimenTab;
}

const SPECIMENS: SpecimenLetter[] = [
  // Vowels
  { symbol: "अ", roman: "a", site: "Kanthya · Throat", detail: "Open neutral throat vowel held for one beat.", sutra: "अकुहविसर्जनीयानां कण्ठः", effort: "1 beat · Short", cat: "vowels" },
  { symbol: "आ", roman: "aa", site: "Kanthya · Throat", detail: "Sustained open throat vowel held for two beats.", sutra: "अकुहविसर्जनीयानां कण्ठः", effort: "2 beats · Long", cat: "vowels" },
  { symbol: "इ", roman: "i", site: "Talavya · Palate", detail: "Tongue blade rises lightly toward the hard palate.", sutra: "इचुयशानां तालु", effort: "1 beat · Short", cat: "vowels" },
  { symbol: "ई", roman: "ii", site: "Talavya · Palate", detail: "Clear front palatal vowel held for two counts.", sutra: "इचुयशानां तालु", effort: "2 beats · Long", cat: "vowels" },
  { symbol: "उ", roman: "u", site: "Oshthya · Lips", detail: "Lips round forward cleanly without dental contact.", sutra: "उपूपध्मानीयानामोष्ठौ", effort: "1 beat · Short", cat: "vowels" },
  { symbol: "ऊ", roman: "uu", site: "Oshthya · Lips", detail: "Rounded lip vowel sustained steadily.", sutra: "उपूपध्मानीयानामोष्ठौ", effort: "2 beats · Long", cat: "vowels" },
  { symbol: "ऋ", roman: "ri", site: "Murdhanya · Roof", detail: "Tongue tip curls gently toward the palate roof.", sutra: "ऋटुरषाणां मूर्धा", effort: "1 beat · Vocalic", cat: "vowels" },
  { symbol: "ए", roman: "e", site: "Throat & Palate", detail: "Compound vowel gliding smoothly from throat to palate.", sutra: "एदैतोः कण्ठतालु", effort: "2 beats · Compound", cat: "vowels" },
  { symbol: "ओ", roman: "o", site: "Throat & Lips", detail: "Open throat blended with rounded lips.", sutra: "ओदौतोः कण्ठोष्ठम्", effort: "2 beats · Compound", cat: "vowels" },
  { symbol: "औ", roman: "au", site: "Throat & Lips", detail: "Wide open throat gliding forward into rounded lips.", sutra: "ओदौतोः कण्ठोष्ठम्", effort: "2 beats · Compound", cat: "vowels" },

  // Consonants
  { symbol: "क", roman: "ka", site: "Kanthya · Throat", detail: "Crisp unaspirated stop at the soft palate.", sutra: "अकुहविसर्जनीयानां कण्ठः", effort: "Unaspirated", cat: "consonants" },
  { symbol: "ख", roman: "kha", site: "Kanthya · Throat", detail: "Same throat closure released with a warm puff of air.", sutra: "अकुहविसर्जनीयानां कण्ठः", effort: "Aspirated", cat: "consonants" },
  { symbol: "च", roman: "ca", site: "Talavya · Palate", detail: "Flat tongue blade presses cleanly against the hard palate.", sutra: "इचुयशानां तालु", effort: "Unaspirated", cat: "consonants" },
  { symbol: "छ", roman: "cha", site: "Talavya · Palate", detail: "Palatal stop followed immediately by clear aspiration.", sutra: "इचुयशानां तालु", effort: "Aspirated", cat: "consonants" },
  { symbol: "ट", roman: "ta", site: "Murdhanya · Roof", detail: "Tongue tip curls back sharply to touch the palate dome.", sutra: "ऋटुरषाणां मूर्धा", effort: "Retroflex stop", cat: "consonants" },
  { symbol: "ण", roman: "na", site: "Murdhanya · Roof", detail: "Nasal resonance with the tongue tip curled to the roof.", sutra: "ञमङणनमानां नासिका च", effort: "Nasal retroflex", cat: "consonants" },
  { symbol: "त", roman: "ta", site: "Dantya · Teeth", detail: "Flat tongue tip taps gently behind the upper front teeth.", sutra: "ऌतुलसानां दन्ताः", effort: "Dental stop", cat: "consonants" },
  { symbol: "न", roman: "na", site: "Dantya · Teeth", detail: "Dental nasal stop releasing resonance through the nose.", sutra: "ञमङणनमानां नासिका च", effort: "Nasal dental", cat: "consonants" },
  { symbol: "प", roman: "pa", site: "Oshthya · Lips", detail: "Both lips seal gently and open without breath burst.", sutra: "उपूपध्मानीयानामोष्ठौ", effort: "Unaspirated", cat: "consonants" },
  { symbol: "भ", roman: "bha", site: "Oshthya · Lips", detail: "Voiced lip closure released with warm, steady breath.", sutra: "उपूपध्मानीयानामोष्ठौ", effort: "Voiced aspirated", cat: "consonants" },

  // Sibilants & Conjuncts
  { symbol: "श", roman: "sha", site: "Talavya · Palate", detail: "Soft palatal hiss formed with mid-tongue raised.", sutra: "इचुयशानां तालु", effort: "Palatal sibilant", cat: "sibilants" },
  { symbol: "ष", roman: "sha", site: "Murdhanya · Roof", detail: "Hollow friction with tongue tip curled toward the roof.", sutra: "ऋटुरषाणां मूर्धा", effort: "Retroflex sibilant", cat: "sibilants" },
  { symbol: "स", roman: "sa", site: "Dantya · Teeth", detail: "Crisp dental hiss right behind the upper front teeth.", sutra: "ऌतुलसानां दन्ताः", effort: "Dental sibilant", cat: "sibilants" },
  { symbol: "ह", roman: "ha", site: "Kanthya · Throat", detail: "Deep voiced exhalation rising freely from the throat.", sutra: "अकुहविसर्जनीयानां कण्ठः", effort: "Glottal aspirate", cat: "sibilants" },
  { symbol: "क्ष", roman: "ksha", site: "Conjunct · क + ष", detail: "Smooth transition from throat stop क into retroflex ष.", sutra: "क् + ष् = क्ष", effort: "Conjunct", cat: "sibilants" },

  // 5 Traditional Sites
  { symbol: "क", roman: "Kanthya", site: "Throat · Guttural", detail: "Back of the tongue meets the soft palate near the throat.", sutra: "अकुहविसर्जनीयानां कण्ठः", effort: "Region 1", cat: "sites" },
  { symbol: "च", roman: "Talavya", site: "Palate · Palatal", detail: "Tongue blade arches upward against the hard palate.", sutra: "इचुयशानां तालु", effort: "Region 2", cat: "sites" },
  { symbol: "ट", roman: "Murdhanya", site: "Roof · Retroflex", detail: "Tongue tip curls back to contact the central dome.", sutra: "ऋटुरषाणां मूर्धा", effort: "Region 3", cat: "sites" },
  { symbol: "त", roman: "Dantya", site: "Teeth · Dental", detail: "Tongue tip touches the inner edge of the upper front teeth.", sutra: "ऌतुलसानां दन्ताः", effort: "Region 4", cat: "sites" },
  { symbol: "प", roman: "Oshthya", site: "Lips · Labial", detail: "Upper and lower lips round or close cleanly together.", sutra: "उपूपध्मानीयानामोष्ठौ", effort: "Region 5", cat: "sites" },
];

const TABS: Array<{ id: SpecimenTab; label: string }> = [
  { id: "vowels", label: "Vowels" },
  { id: "consonants", label: "Consonants" },
  { id: "sibilants", label: "Sibilants" },
  { id: "sites", label: "5 Vocal Sites" },
];

export default function AlphabetPhoneticsSection() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<SpecimenTab>("consonants");
  const [activeIdx, setActiveIdx] = useState(4); // ট retroflex default
  const [speaking, setSpeaking] = useState(false);

  const list = useMemo(() => SPECIMENS.filter((s) => s.cat === tab), [tab]);
  const current = list[activeIdx] || list[0];

  function handleListen(sym: string) {
    setSpeaking(true);
    speakSanskritText(sym, {
      onNoVoice: () => showToast("Using your device voice for audio preview.", "info"),
      onEnd: () => setSpeaking(false),
    });
    setTimeout(() => setSpeaking(false), 950);
  }

  return (
    <section id="alphabet" className="v-chapter v-chapter-rule" aria-labelledby="alphabet-heading">
      <div className="v-wrap">
        <ScrollReveal>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "2rem" }}>
            <div style={{ maxWidth: "660px" }}>
              <div className="v-kicker">Alphabet &amp; Phonetics</div>
              <h2 id="alphabet-heading" className="v-h2">
                Every Letter. Every Place in the Mouth.
              </h2>
            </div>

            <div className="v-seg" role="tablist" aria-label="Filter Sanskrit alphabet specimen">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  className={`v-seg-btn ${tab === t.id ? "active" : ""}`}
                  onClick={() => {
                    setTab(t.id);
                    setActiveIdx(0);
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Open Foundry Type Specimen Wall (Zero Card Boxes) */}
        <div className="v-specimen-layout">
          <div className="v-specimen-hero">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
              <div>
                <div style={{ fontSize: "0.78rem", color: "var(--v-terracotta)", fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  {current.effort}
                </div>
                <div style={{ fontSize: "1.12rem", fontWeight: 600, color: "var(--v-charcoal)", marginTop: "0.25rem" }}>
                  {current.site}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleListen(current.symbol)}
                className="v-btn v-btn-line v-btn-sm"
              >
                {speaking ? "Playing..." : "Listen"}
              </button>
            </div>

            <div className="v-specimen-glyph">{current.symbol}</div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              <p className="v-lead" style={{ fontSize: "1.02rem", color: "var(--v-ink)" }}>
                {current.detail}
              </p>
              <div className="v-deva" style={{ fontSize: "0.95rem", color: "var(--v-muted)" }}>
                {current.sutra}
              </div>
            </div>
          </div>

          <div className="v-specimen-grid-wrap">
            <div className="v-specimen-cells">
              {list.map((item, i) => (
                <button
                  key={`${tab}-${item.symbol}-${i}`}
                  type="button"
                  onClick={() => {
                    setActiveIdx(i);
                    handleListen(item.symbol);
                  }}
                  className={`v-specimen-cell ${activeIdx === i ? "active" : ""}`}
                >
                  <span className="v-deva" style={{ fontSize: "2.15rem", lineHeight: 1.1 }}>
                    {item.symbol}
                  </span>
                  <span className="v-spec-sub">{item.roman}</span>
                </button>
              ))}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
              <span style={{ fontSize: "0.92rem", color: "var(--v-muted)" }}>
                Curated specimen preview. Full explorer contains all 46+ letters, the 5×5 class matrix, and 14 Shiva Sutras.
              </span>
              <Link href="/alphabet" className="v-arrow-link">
                Explore All Letters →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
