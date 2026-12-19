"use client";

import React, { useState } from "react";
import { SHIVA_SUTRAS } from "@/data/varnamala";

type NoteTab = "roadmap" | "sandhi" | "vibhakti" | "dhatu" | "pitfalls" | "shiva-code";

const GALLERY_CARDS = [
  {
    badge: "Pinterest Aesthetic",
    goldBadge: true,
    cover: false,
    img: "/images/sanskrit_minimal_badge.jpg",
    alt: "Sanskrit Minimalist Lotus Typography",
    title: "Minimalist Devanagari Wordmark",
    desc: "Clean modern Devanagari wordmark highlighting the horizontal shirorekha and geometric lotus mark.",
    tagLeft: "Aesthetic Typography",
    tagRight: "Wordmark Design",
    tagRightColor: "var(--accent)",
  },
  {
    badge: "Rigveda Folio",
    goldBadge: false,
    cover: true,
    img: "/images/rigveda_manuscript.jpg",
    alt: "Historical Rigveda Sanskrit Devanagari Manuscript",
    title: "Rigveda Manuscript",
    desc: "Preserved Sanskrit Rigveda folio in classical Devanagari with sacred pitch accents required for Vedic recitation.",
    tagLeft: "Historical Archive",
    tagRight: "Lalchand Library",
    tagRightColor: "var(--accent)",
  },
  {
    badge: "British Museum",
    goldBadge: true,
    cover: true,
    img: "/images/nataraja_shiva.jpg",
    alt: "Lord Shiva Nataraja Bronze Sculpture at British Museum",
    title: "Nataraja · Damaru of Shiva",
    desc: "1100 CE Chola bronze sculpture whose upper right hand holds the Damaru tied to the 14 Shiva Sutras.",
    tagLeft: "1100 CE Chola Bronze",
    tagRight: "14 Shiva Sutras",
    tagRightColor: "var(--accent)",
  },
  {
    badge: "Palm-Leaf MS",
    goldBadge: false,
    cover: true,
    img: "/images/vedic_palmleaf_manuscript.jpg",
    alt: "Ancient Sanskrit Palm Leaf Manuscript MS 2097",
    title: "Palm-Leaf Rigveda MS 2097",
    desc: "Historical palm-leaf folio preserving Sanskrit verses and commentary through oral and scribal tradition.",
    tagLeft: "Vedic Heritage",
    tagRight: "Palm-Leaf Archive",
    tagRightColor: "var(--success)",
  },
  {
    badge: "IKS Science",
    goldBadge: true,
    cover: false,
    img: "/images/sthana_sacred_geometry.svg",
    alt: "Articulatory Sthana Sacred Geometry",
    title: "The 5 Vocal Sites",
    desc: "Clean visual map of the five vocal placement points: throat, palate, roof of mouth, teeth, and lips.",
    tagLeft: "Paniniya Shiksha",
    tagRight: "Vocal Geometry",
    tagRightColor: "var(--accent)",
  },
  {
    badge: "Acoustic Origin",
    goldBadge: false,
    cover: false,
    img: "/images/shiva_damaru_sound.svg",
    alt: "Shiva Damaru Sound Frequencies Graphic",
    title: "Sound Frequency Matrix",
    desc: "Acoustic waveform model showing how the 14 Shiva Sutras organize every Sanskrit phoneme logically.",
    tagLeft: "Nada Brahma",
    tagRight: "Paninian Grammar",
    tagRightColor: "var(--accent)",
  },
];

const SANDHI_RULES = [
  {
    sutra: "अकः सवर्णे दीर्घः",
    title: "1. Dirgha Sandhi",
    desc: "When two matching vowels meet, they merge into their long vowel.",
    formula: "अ + अ = आ  •  इ + इ = ई",
    examples: "विद्या + आलयः = विद्यालयः  •  हिम + आलयः = हिमालयः",
  },
  {
    sutra: "आद्गुणः",
    title: "2. Guna Sandhi",
    desc: "When अ or आ is followed by इ, उ, or ऋ, they blend into ए, ओ, and अर्.",
    formula: "अ + इ = ए  •  अ + उ = ओ  •  अ + ऋ = अर्",
    examples: "महा + ईशः = महेशः  •  सूर्य + उदयः = सूर्योदयः",
  },
  {
    sutra: "वृद्धिरेचि",
    title: "3. Vriddhi Sandhi",
    desc: "When अ or आ is followed by ए/ऐ or ओ/औ, they broaden into ऐ and औ.",
    formula: "अ + ए = ऐ  •  अ + ओ = औ",
    examples: "सदा + एव = सदैव  •  महा + औषधिः = महौषधिः",
  },
  {
    sutra: "इको यणचि",
    title: "4. Yan Sandhi",
    desc: "When इ, उ, or ऋ are followed by a different vowel, they turn into य्, व्, or र्.",
    formula: "इ + vowel = य्  •  उ + vowel = व्",
    examples: "यदि + अपि = यद्यपि  •  सु + आगतम् = स्वागतम्",
  },
  {
    sutra: "एचोऽयवायावः",
    title: "5. Ayadi Sandhi",
    desc: "When ए, ऐ, ओ, or औ meet any vowel, they glide into अय्, आय्, अव्, आव्.",
    formula: "ए = अय्  •  ओ = अव्  •  ऐ = आय्  •  औ = आव्",
    examples: "ने + अनम् = नयनम्  •  पो + अनः = पवनः",
  },
  {
    sutra: "विसर्जनीयस्य सः",
    title: "6. Visarga Sandhi",
    desc: "Visarga shifts into स्, श्, ष् or drops based on the following consonant.",
    formula: "ः + त = स्त  •  ः + च = श्च",
    examples: "नमः + ते = नमस्ते  •  रामः + च = रामश्च",
  },
];

const VIBHAKTI_ROWS = [
  { tag: "1. Prathama", role: "Subject", analogy: "Who acts (Rama)", s: "रामः", d: "रामौ", p: "रामाः", ex: "रामः गच्छति" },
  { tag: "2. Dvitiya", role: "Object", analogy: "Whom (to Rama)", s: "रामम्", d: "रामौ", p: "रामान्", ex: "अहं रामं पश्यामि" },
  { tag: "3. Tritiya", role: "Instrument", analogy: "By / with Rama", s: "रामेण", d: "रामाभ्याम्", p: "रामैः", ex: "रामेण सह सीता गता" },
  { tag: "4. Chaturthi", role: "Recipient", analogy: "For / to Rama", s: "रामाय", d: "रामाभ्याम्", p: "रामेभ्यः", ex: "रामाय नमः" },
  { tag: "5. Panchami", role: "Source", analogy: "From Rama", s: "रामात्", d: "रामाभ्याम्", p: "रामेभ्यः", ex: "रामात् ज्ञानम्" },
  { tag: "6. Shashthi", role: "Possessive", analogy: "Rama's", s: "रामस्य", d: "रामयोः", p: "रामाणाम्", ex: "अयोध्या रामस्य नगरी" },
  { tag: "7. Saptami", role: "Location", analogy: "In / on Rama", s: "रामे", d: "रामयोः", p: "रामेषु", ex: "रामे मम भक्तिः" },
  { tag: "8. Sambodhana", role: "Address", analogy: "O Rama!", s: "हे राम!", d: "हे रामौ!", p: "हे रामाः!", ex: "हे राम! मां त्राहि" },
];

export default function LearnPage() {
  const [activeNote, setActiveNote] = useState<NoteTab>("roadmap");

  return (
    <main className="main-wrapper">
      <div className="section-head-wrap" style={{ marginTop: "0.5rem", marginBottom: "2rem" }}>
        <div className="ui-pill" style={{ marginBottom: "0.6rem" }}>Study Hub &amp; Heritage</div>
        <h1 className="ui-display" style={{ fontSize: "clamp(1.85rem, 3.6vw, 2.5rem)", marginBottom: "0.5rem" }}>
          Sanskrit Study Hub &amp; Vedic Gallery
        </h1>
        <p className="ui-subtitle">
          Explore Sandhi rules, noun cases, verb tenses, common pronunciation pitfalls, and historical manuscripts.
        </p>
      </div>

      {/* VEDIC GALLERY */}
      <section id="vedic-gallery" className="vedic-gallery-section">
        <div className="section-head-wrap" style={{ marginBottom: "1.5rem" }}>
          <div style={{ fontSize: "0.76rem", fontWeight: 600, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.45rem" }}>
            Vedic Aesthetics &amp; Manuscripts
          </div>
          <h2 className="ui-title" style={{ fontSize: "clamp(1.45rem, 2.6vw, 1.9rem)", marginBottom: "0.4rem" }}>
            The Art &amp; Heritage of Sanskrit
          </h2>
          <p className="ui-subtitle" style={{ maxWidth: "680px" }}>
            From clean Devanagari typography to thousand-year-old palm-leaf folios, explore the visual history of Sanskrit phonetics.
          </p>
        </div>

        <div className="vedic-art-grid">
          {GALLERY_CARDS.map((card) => (
            <div key={card.title} className="vedic-art-card">
              <div className={`art-media-wrap ${card.cover ? "cover-mode" : ""}`}>
                <span className={`art-badge-tag ${card.goldBadge ? "gold" : ""}`}>{card.badge}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={card.img} alt={card.alt} loading="lazy" decoding="async" />
              </div>
              <div className="art-card-body">
                <h4 className="art-card-title">{card.title}</h4>
                <p className="art-card-desc">{card.desc}</p>
                <div className="art-card-meta">
                  <span>{card.tagLeft}</span>
                  <span style={{ color: card.tagRightColor, fontWeight: 600 }}>{card.tagRight}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6-TAB SANSKRIT MASTER STUDY NOTES */}
      <section id="sanskrit-notes" className="notes-container">
        <div className="section-head-wrap" style={{ marginBottom: "1.5rem" }}>
          <div style={{ fontSize: "0.76rem", fontWeight: 600, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.4rem" }}>
            Reference Encyclopedia
          </div>
          <h2 className="ui-title" style={{ fontSize: "1.6rem", marginBottom: "0.35rem" }}>
            Sanskrit Master Study Notes
          </h2>
          <p className="ui-subtitle">
            A structured learning guide from phonetic foundations to shloka recitation. Select any study module below.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="notes-nav-pills">
          <button
            type="button"
            className={`note-tab-btn ${activeNote === "roadmap" ? "active" : ""}`}
            onClick={() => setActiveNote("roadmap")}
          >
            <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
            </svg>
            <span>Learning Roadmap</span>
          </button>

          <button
            type="button"
            className={`note-tab-btn ${activeNote === "sandhi" ? "active" : ""}`}
            onClick={() => setActiveNote("sandhi")}
          >
            <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="16 3 21 3 21 8" />
              <line x1="4" y1="20" x2="21" y2="3" />
              <polyline points="21 16 21 21 16 21" />
              <line x1="15" y1="15" x2="21" y2="21" />
            </svg>
            <span>Sandhi Rules</span>
          </button>

          <button
            type="button"
            className={`note-tab-btn ${activeNote === "vibhakti" ? "active" : ""}`}
            onClick={() => setActiveNote("vibhakti")}
          >
            <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <line x1="3" y1="9" x2="21" y2="9" />
              <line x1="9" y1="21" x2="9" y2="9" />
            </svg>
            <span>Noun Cases</span>
          </button>

          <button
            type="button"
            className={`note-tab-btn ${activeNote === "dhatu" ? "active" : ""}`}
            onClick={() => setActiveNote("dhatu")}
          >
            <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            <span>Verb Tenses</span>
          </button>

          <button
            type="button"
            className={`note-tab-btn ${activeNote === "pitfalls" ? "active" : ""}`}
            onClick={() => setActiveNote("pitfalls")}
          >
            <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>Common Pitfalls</span>
          </button>

          <button
            type="button"
            className={`note-tab-btn ${activeNote === "shiva-code" ? "active" : ""}`}
            onClick={() => setActiveNote("shiva-code")}
          >
            <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <span>Shiva Sutras</span>
          </button>
        </div>

        {/* Active Pane Content */}
        <div className="notes-panes-wrap">
          {activeNote === "roadmap" && (
            <div className="note-pane active">
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 className="ui-title" style={{ fontSize: "1.3rem", marginBottom: "0.35rem" }}>
                  The 4-Stage Sanskrit Learning Path
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                  Sanskrit is completely phonetic — every letter sounds exactly as written. Follow these four steps from sounds to verses.
                </p>
              </div>
              <div className="roadmap-timeline">
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">Stage 1</span>
                  <h4>Sounds &amp; Placement</h4>
                  <p>Learn where each sound starts in the mouth before reading long words.</p>
                  <ul>
                    <li>Separate Throat from Lips</li>
                    <li>Separate Dental त from Retroflex ट</li>
                    <li>Practice 1-beat vs 2-beat vowels</li>
                    <li>Keep breath effort clear</li>
                  </ul>
                </div>
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">Stage 2</span>
                  <h4>Sandhi Combinations</h4>
                  <p>See how neighboring sounds blend naturally when words meet.</p>
                  <ul>
                    <li>Vowel Sandhi (Dirgha, Guna, Vriddhi)</li>
                    <li>Glide rules (Yan Sandhi)</li>
                    <li>Visarga shifts (नमस्ते)</li>
                    <li>Avagraha elision marker (ऽ)</li>
                  </ul>
                </div>
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">Stage 3</span>
                  <h4>Nouns &amp; Verbs</h4>
                  <p>Build sentences using the 8 noun cases and core verb tenses.</p>
                  <ul>
                    <li>Masculine endings (राम)</li>
                    <li>Feminine endings (रमा)</li>
                    <li>Present tense (पठति)</li>
                    <li>Future tense (पठिष्यति)</li>
                  </ul>
                </div>
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">Stage 4</span>
                  <h4>Verse &amp; Meter</h4>
                  <p>Follow word order and recite classic meters smoothly.</p>
                  <ul>
                    <li>Anushtubh meter (32 syllables)</li>
                    <li>Natural verse pauses</li>
                    <li>Gayatri &amp; Trishtubh cadence</li>
                    <li>Bhagavad Gita recitation</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeNote === "sandhi" && (
            <div className="note-pane active">
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 className="ui-title" style={{ fontSize: "1.3rem", marginBottom: "0.35rem" }}>
                  Sandhi Rules Simplified
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                  Sandhi describes how adjacent sounds blend smoothly together when spoken aloud.
                </p>
              </div>
              <div className="sandhi-grid">
                {SANDHI_RULES.map((rule) => (
                  <div key={rule.title} className="sandhi-card">
                    <span className="ui-pill" style={{ fontSize: "0.72rem", marginBottom: "0.45rem" }}>
                      {rule.sutra}
                    </span>
                    <h4 style={{ fontSize: "1.02rem", color: "var(--text-primary)", fontWeight: 600 }}>
                      {rule.title}
                    </h4>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: "0.35rem 0" }}>
                      {rule.desc}
                    </p>
                    <div className="sandhi-formula">{rule.formula}</div>
                    <div className="sandhi-example">
                      <strong>उदा.</strong> {rule.examples}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeNote === "vibhakti" && (
            <div className="note-pane active">
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 className="ui-title" style={{ fontSize: "1.3rem", marginBottom: "0.35rem" }}>
                  The 8 Noun Cases (Vibhakti)
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                  In Sanskrit, prepositions like &quot;in&quot;, &quot;by&quot;, &quot;for&quot;, and &quot;of&quot; are encoded directly as noun endings.
                </p>
              </div>
              <div className="vibhakti-table-wrap">
                <table className="vibhakti-table">
                  <thead>
                    <tr>
                      <th>Case</th>
                      <th>Role</th>
                      <th>Meaning</th>
                      <th>Singular</th>
                      <th>Dual</th>
                      <th>Plural</th>
                      <th>Example</th>
                    </tr>
                  </thead>
                  <tbody>
                    {VIBHAKTI_ROWS.map((row) => (
                      <tr key={row.tag}>
                        <td><span className="vibhakti-case-tag">{row.tag}</span></td>
                        <td><strong style={{ fontWeight: 600 }}>{row.role}</strong></td>
                        <td>{row.analogy}</td>
                        <td><span className="deva-text" style={{ fontSize: "1.02rem" }}>{row.s}</span></td>
                        <td className="deva-text">{row.d}</td>
                        <td className="deva-text">{row.p}</td>
                        <td className="deva-text" style={{ fontSize: "0.9rem" }}>{row.ex}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeNote === "dhatu" && (
            <div className="note-pane active">
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 className="ui-title" style={{ fontSize: "1.3rem", marginBottom: "0.35rem" }}>
                  Verb Conjugation Matrix
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                  Sanskrit verbs encode person, number, and tense directly into the ending of the verb root.
                </p>
              </div>

              <div className="vibhakti-table-wrap" style={{ marginBottom: "1.5rem" }}>
                <div style={{ background: "var(--bg-subtle)", padding: "0.75rem 1rem", borderBottom: "1px solid var(--border-hairline)", fontWeight: 600 }}>
                  Present Tense of{" "}
                  <span className="deva-text" style={{ color: "var(--accent)", fontSize: "1.08rem" }}>पठ्</span> (To Read / Study)
                </div>
                <table className="vibhakti-table">
                  <thead>
                    <tr>
                      <th>Person</th>
                      <th>Singular</th>
                      <th>Dual</th>
                      <th>Plural</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>प्रथम पुरुष (3rd Person)</strong><br /><small style={{ color: "var(--text-muted)" }}>He / She / It</small></td>
                      <td><strong className="deva-text">पठति</strong><br /><small>सः पठति (He reads)</small></td>
                      <td><strong className="deva-text">पठतः</strong><br /><small>तौ पठतः (Two read)</small></td>
                      <td><strong className="deva-text">पठन्ति</strong><br /><small>ते पठन्ति (They read)</small></td>
                      <td>Action performed by third party</td>
                    </tr>
                    <tr>
                      <td><strong>मध्यम पुरुष (2nd Person)</strong><br /><small style={{ color: "var(--text-muted)" }}>You</small></td>
                      <td><strong className="deva-text">पठसि</strong><br /><small>त्वं पठसि (You read)</small></td>
                      <td><strong className="deva-text">पठथः</strong><br /><small>युवां पठथः (You two read)</small></td>
                      <td><strong className="deva-text">पठथ</strong><br /><small>यूयं पठथ (You all read)</small></td>
                      <td>Action addressed to listener</td>
                    </tr>
                    <tr>
                      <td><strong>उत्तम पुरुष (1st Person)</strong><br /><small style={{ color: "var(--text-muted)" }}>I / We</small></td>
                      <td><strong className="deva-text">पठामि</strong><br /><small>अहं पठामि (I read)</small></td>
                      <td><strong className="deva-text">पठावः</strong><br /><small>आवां पठावः (We two read)</small></td>
                      <td><strong className="deva-text">पठामः</strong><br /><small>वयं पठामः (We all read)</small></td>
                      <td>Action performed by speaker</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="roadmap-timeline">
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">1. Present Tense</span>
                  <h4>Lat Lakara</h4>
                  <p>Indicates current ongoing action.</p>
                  <div className="deva-text" style={{ fontWeight: 500, color: "var(--accent)" }}>पठति • गच्छति • वदति</div>
                </div>
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">2. Past Tense</span>
                  <h4>Lang Lakara</h4>
                  <p>Indicates past completed action with prefix &apos;अ-&apos;.</p>
                  <div className="deva-text" style={{ fontWeight: 500, color: "var(--accent)" }}>अपठत् • अगच्छत् • अवदत्</div>
                </div>
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">3. Future Tense</span>
                  <h4>Lrit Lakara</h4>
                  <p>Indicates future action with &apos;-ष्य-&apos;.</p>
                  <div className="deva-text" style={{ fontWeight: 500, color: "var(--accent)" }}>पठिष्यति • गमिष्यति • वदिष्यति</div>
                </div>
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">4. Imperative</span>
                  <h4>Lot Lakara</h4>
                  <p>Used for blessings, instructions, and requests.</p>
                  <div className="deva-text" style={{ fontWeight: 500, color: "var(--accent)" }}>पठतु • गच्छतु • वदतु</div>
                </div>
              </div>
            </div>
          )}

          {activeNote === "pitfalls" && (
            <div className="note-pane active">
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 className="ui-title" style={{ fontSize: "1.3rem", marginBottom: "0.35rem" }}>
                  Core Pronunciation Pitfalls
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                  These sound pairs are often blurred by beginners, changing word meaning unless tongue placement is exact.
                </p>
              </div>
              <div className="pitfall-cards-grid">
                <div className="pitfall-card">
                  <div className="pitfall-header">
                    <span className="pitfall-title">1. Dental vs Retroflex (त vs ट)</span>
                    <span className="ui-pill" style={{ fontSize: "0.7rem", color: "#DC2626", borderColor: "#FECACA", background: "#FEF2F2" }}>Top Mistake</span>
                  </div>
                  <div className="pitfall-compare">
                    <div className="pitfall-col">
                      <div className="pitfall-symbol" style={{ color: "var(--success)" }}>त</div>
                      <div className="pitfall-tag" style={{ color: "var(--success)" }}>Dantya · Dental</div>
                      <small>Tongue tip touches upper front teeth</small>
                    </div>
                    <div className="pitfall-col">
                      <div className="pitfall-symbol" style={{ color: "#DC2626" }}>ट</div>
                      <div className="pitfall-tag" style={{ color: "#DC2626" }}>Murdhanya · Roof</div>
                      <small>Tongue tip curled back to palate dome</small>
                    </div>
                  </div>
                  <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: "0.5rem" }}>
                    English &apos;T&apos; sits halfway on the gum ridge, blurring both Sanskrit त and ट.
                  </p>
                </div>

                <div className="pitfall-card">
                  <div className="pitfall-header">
                    <span className="pitfall-title">2. Breath Effort (ग vs घ)</span>
                    <span className="ui-pill" style={{ fontSize: "0.7rem" }}>Aspiration</span>
                  </div>
                  <div className="pitfall-compare">
                    <div className="pitfall-col">
                      <div className="pitfall-symbol" style={{ color: "var(--accent)" }}>ग</div>
                      <div className="pitfall-tag" style={{ color: "var(--accent)" }}>Alpaprana</div>
                      <small>Smooth release with minimal breath</small>
                    </div>
                    <div className="pitfall-col">
                      <div className="pitfall-symbol" style={{ color: "#b45309" }}>घ</div>
                      <div className="pitfall-tag" style={{ color: "#b45309" }}>Mahaprana</div>
                      <small>Warm, audible breath burst from throat</small>
                    </div>
                  </div>
                  <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: "0.5rem" }}>
                    Dropping aspiration changes घटः (pot) into an unintended word.
                  </p>
                </div>

                <div className="pitfall-card">
                  <div className="pitfall-header">
                    <span className="pitfall-title">3. Three Sibilants (श, ष, स)</span>
                    <span className="ui-pill" style={{ fontSize: "0.7rem" }}>3 Sites</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.4rem", background: "var(--bg-surface)", padding: "0.6rem", borderRadius: "var(--radius-sm)", textAlign: "center", margin: "0.5rem 0" }}>
                    <div>
                      <div className="pitfall-symbol" style={{ color: "#4338CA" }}>श</div>
                      <div className="pitfall-tag" style={{ color: "#4338CA", fontSize: "0.68rem" }}>Palate</div>
                      <small style={{ fontSize: "0.7rem" }}>Soft hiss (शिव)</small>
                    </div>
                    <div>
                      <div className="pitfall-symbol" style={{ color: "#DC2626" }}>ष</div>
                      <div className="pitfall-tag" style={{ color: "#DC2626", fontSize: "0.68rem" }}>Roof</div>
                      <small style={{ fontSize: "0.7rem" }}>Curled roof (विष्णु)</small>
                    </div>
                    <div>
                      <div className="pitfall-symbol" style={{ color: "var(--success)" }}>स</div>
                      <div className="pitfall-tag" style={{ color: "var(--success)", fontSize: "0.68rem" }}>Teeth</div>
                      <small style={{ fontSize: "0.7rem" }}>Dental hiss (सत्य)</small>
                    </div>
                  </div>
                  <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                    Mixing up सकल (entire) and शकल (fragment) completely changes sentence meaning.
                  </p>
                </div>

                <div className="pitfall-card">
                  <div className="pitfall-header">
                    <span className="pitfall-title">4. Vowel Length (Short vs Long)</span>
                    <span className="ui-pill" style={{ fontSize: "0.7rem" }}>Timing</span>
                  </div>
                  <div className="pitfall-compare">
                    <div className="pitfall-col">
                      <div className="pitfall-symbol" style={{ color: "#9333EA" }}>अ, इ, उ</div>
                      <div className="pitfall-tag" style={{ color: "#9333EA" }}>1 Beat</div>
                      <small>Short, crisp 1-beat vowel</small>
                    </div>
                    <div className="pitfall-col">
                      <div className="pitfall-symbol" style={{ color: "#9333EA" }}>आ, ई, ऊ</div>
                      <div className="pitfall-tag" style={{ color: "#9333EA" }}>2 Beats</div>
                      <small>Held cleanly for double length</small>
                    </div>
                  </div>
                  <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: "0.5rem" }}>
                    Rushing long vowels breaks poetic rhythm and alters word endings.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeNote === "shiva-code" && (
            <div className="note-pane active">
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 className="ui-title" style={{ fontSize: "1.3rem", marginBottom: "0.35rem" }}>
                  The 14 Maheshwara Sutras
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                  How Panini compressed Sanskrit phonetics into 14 compact sound groups:
                </p>
              </div>
              <div className="shiva-sutras-grid">
                {SHIVA_SUTRAS.map((s) => (
                  <div key={s.num} className="shiva-sutra-card">
                    <div className="sutra-index">{s.num}</div>
                    <div>
                      <div className="sutra-deva deva-text">{s.sutra}</div>
                      <div className="sutra-desc">{s.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
