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
    title: "संस्कृतम् • Minimalist Typography",
    desc: "Modern aesthetic Sanskrit wordmark emphasizing the distinctive horizontal shirorekha and sacred geometric lotus emblem, blending Scandinavian minimalism with Vedic precision.",
    tagLeft: "Aesthetic Typography",
    tagRight: "Wordmark Design",
    tagRightColor: "var(--brand-primary)",
  },
  {
    badge: "Rigveda Folio",
    goldBadge: false,
    cover: true,
    img: "/images/rigveda_manuscript.jpg",
    alt: "Historical Rigveda Sanskrit Devanagari Manuscript",
    title: "ऋग्वेद पाण्डुलिपि • Vedic Manuscript",
    desc: "High-resolution photograph of an authentic preserved Sanskrit Rigveda folio in classical Devanagari, featuring sacred musical accents (उदात्त, अनुदात्त, स्वरित) required for canonical Vedic recitation.",
    tagLeft: "Historical Archive",
    tagRight: "Lalchand Library",
    tagRightColor: "var(--accent-gold-dark)",
  },
  {
    badge: "British Museum",
    goldBadge: true,
    cover: true,
    img: "/images/nataraja_shiva.jpg",
    alt: "Lord Shiva Nataraja Bronze Sculpture at British Museum",
    title: "नटराज • The Damaru of Shiva",
    desc: "Famous 1100 CE Chola bronze sculpture of Lord Shiva Nataraja at the British Museum. His upper right hand holds the sacred Damaru whose 14 acoustic beats revealed the 14 Shiva Sūtras.",
    tagLeft: "1100 CE Chola Bronze",
    tagRight: "14 Shiva Sūtras",
    tagRightColor: "var(--brand-primary)",
  },
  {
    badge: "Palm-Leaf MS",
    goldBadge: false,
    cover: true,
    img: "/images/vedic_palmleaf_manuscript.jpg",
    alt: "Ancient Sanskrit Palm Leaf Manuscript MS 2097",
    title: "तालपत्र पाण्डुलिपि • Rigveda MS 2097",
    desc: "Historical long-strip palm-leaf folio preserving ancient Sanskrit verses with commentary, reflecting millennia of rigorous oral and scribal transmission across Indian universities.",
    tagLeft: "Vedic University Heritage",
    tagRight: "Palm-Leaf Archive",
    tagRightColor: "var(--status-clean)",
  },
  {
    badge: "IKS Science",
    goldBadge: true,
    cover: false,
    img: "/images/sthana_sacred_geometry.svg",
    alt: "Articulatory Sthana Sacred Geometry",
    title: "स्थान विन्यास • The 5 Vocal Sites",
    desc: "Minimalist graphic mapping the 5 canonical anatomical sound gates: Kaṇṭha (throat), Tālu (hard palate), Mūrdhā (palate roof), Danta (teeth), and Oṣṭha (lips).",
    tagLeft: "Pāṇinīya Śikṣā",
    tagRight: "Anatomical Nodes",
    tagRightColor: "var(--accent-gold-dark)",
  },
  {
    badge: "Acoustic Origin",
    goldBadge: false,
    cover: false,
    img: "/images/shiva_damaru_sound.svg",
    alt: "Shiva Damaru Sound Frequencies Graphic",
    title: "नादब्रह्म • Sound Frequency Matrix",
    desc: "Acoustic waveform model illustrating how the Damaru's percussion generated the 14 Maheshwara Sutras, forming the world's first algorithmic phonetic classification table.",
    tagLeft: "Nāda Brahma",
    tagRight: "Pāṇinian Grammar",
    tagRightColor: "var(--brand-primary)",
  },
];

const SANDHI_RULES = [
  {
    sutra: "अकः सवर्णे दीर्घः",
    title: "१. सवर्णदीर्घ सन्धि (Dīrgha Sandhi)",
    desc: "When two similar vowels meet, they merge into their corresponding long vowel.",
    formula: "अ / आ + अ / आ = आ • इ + इ = ई",
    examples: "विद्या + आलयः = विद्यालयः • हिम + आलयः = हिमालयः • गिरि + ईशः = गिरीशः",
  },
  {
    sutra: "आद्गुणः",
    title: "२. गुण सन्धि (Guṇa Sandhi)",
    desc: "When 'अ' or 'आ' is followed by 'इ', 'उ', or 'ऋ', they turn into 'ए', 'ओ', and 'अर्'.",
    formula: "अ + इ = ए • अ + उ = ओ • अ + ऋ = अर्",
    examples: "महा + ईशः = महेशः • सूर्य + उदयः = सूर्योदयः • महा + ऋषिः = महर्षिः",
  },
  {
    sutra: "वृद्धिरेचि",
    title: "३. वृद्धि सन्धि (Vṛddhi Sandhi)",
    desc: "When 'अ' or 'आ' is followed by 'ए' / 'ऐ' or 'ओ' / 'औ', they turn into 'ऐ' and 'औ'.",
    formula: "अ + ए = ऐ • अ + ओ = औ",
    examples: "सदा + एव = सदैव • महा + औषधिः = महौषधिः • एक + एकम् = एकैकम्",
  },
  {
    sutra: "इको यणचि",
    title: "४. यण् सन्धि (Yaṇ Sandhi)",
    desc: "When 'इ', 'उ', or 'ऋ' are followed by a dissimilar vowel, they become 'य्', 'व्', or 'र्'.",
    formula: "इ + स्वर = य् • उ + स्वर = व्",
    examples: "यदि + अपि = यद्यपि • सु + आगतम् = स्वागतम् • इति + आदि = इत्यादि",
  },
  {
    sutra: "एचोऽयवायावः",
    title: "५. अयादि सन्धि (Ayādi Sandhi)",
    desc: "When 'ए', 'ऐ', 'ओ', or 'औ' are followed by any vowel, they transform into अय्, आय्, अव्, आव्.",
    formula: "ए = अय् • ओ = अव् • ऐ = आय् • औ = आव्",
    examples: "ने + अनम् = नयनम् • पो + अनः = पवनः • गै + अकः = गायकः • पौ + अकः = पावकः",
  },
  {
    sutra: "विसर्जनीयस्य सः",
    title: "६. विसर्ग सन्धि (Visarga Sandhi)",
    desc: "Visarga transforms into 'स्', 'श्', 'ष्' or drops depending on the following consonant.",
    formula: "ः + त = स्त • ः + च = श्च",
    examples: "नमः + ते = नमस्ते • कः + अपि = कोऽपि • रामः + च = रामश्च",
  },
];

const VIBHAKTI_ROWS = [
  { tag: "१. प्रथमा", role: "कर्ता (Subject)", analogy: "Who does it? (Rāma)", s: "रामः", d: "रामौ", p: "रामाः", ex: "रामः गच्छति (Rāma goes)" },
  { tag: "२. द्वितीया", role: "कर्म (Direct Object)", analogy: "To whom? (to Rāma)", s: "रामम्", d: "रामौ", p: "रामान्", ex: "अहं रामं पश्यामि (I see Rāma)" },
  { tag: "३. तृतीया", role: "करण (Instrument)", analogy: "By/With whom? (with Rāma)", s: "रामेण", d: "रामाभ्याम्", p: "रामैः", ex: "रामेण सह सीता गता (Sītā went with Rāma)" },
  { tag: "४. चतुर्थी", role: "सम्प्रदान (Recipient)", analogy: "For whom? (for Rāma)", s: "रामाय", d: "रामाभ्याम्", p: "रामेभ्यः", ex: "रामाय नमः (Salutations to Rāma)" },
  { tag: "५. पञ्चमी", role: "अपादान (Separation)", analogy: "From where? (from Rāma)", s: "रामात्", d: "रामाभ्याम्", p: "रामेभ्यः", ex: "रामात् ऋते न मुक्तिः (No liberation without Rāma)" },
  { tag: "६. षष्ठी", role: "सम्बन्ध (Genitive / 's)", analogy: "Whose? (Rāma's)", s: "रामस्य", d: "रामयोः", p: "रामाणाम्", ex: "अयोध्या रामस्य नगरी (Ayodhyā is Rāma's city)" },
  { tag: "७. सप्तमी", role: "अधिकरण (Locative)", analogy: "In/On where? (in Rāma)", s: "रामे", d: "रामयोः", p: "रामेषु", ex: "रामे मम भक्तिरस्ति (My devotion is in Rāma)" },
  { tag: "८. सम्बोधन", role: "सम्बोधन (Vocative)", analogy: "Addressing (O Rāma!)", s: "हे राम!", d: "हे रामौ!", p: "हे रामाः!", ex: "हे राम! मां त्राहि (O Rāma! Protect me)" },
];

export default function LearnPage() {
  const [activeNote, setActiveNote] = useState<NoteTab>("roadmap");

  return (
    <main className="main-wrapper">
      <div className="section-head-wrap" style={{ marginTop: "0.5rem", marginBottom: "2rem" }}>
        <div className="section-tagline">Study Hub &amp; Heritage</div>
        <h1 className="hero-epic-title" style={{ fontSize: "clamp(1.9rem, 4vw, 2.7rem)", marginBottom: "0.5rem" }}>
          Sanskrit <span className="gradient-text">Study Hub</span> &amp; Vedic Gallery
        </h1>
        <p className="section-desc">
          Explore classical Sandhi rules, noun declensions, verb conjugations, pronunciation pitfalls, and historical manuscripts.
        </p>
      </div>

      {/* VEDIC GALLERY */}
      <section id="vedic-gallery" className="vedic-gallery-section">
        <div className="section-head-wrap" style={{ marginBottom: "1.5rem" }}>
          <div className="pitch-pill gold" style={{ marginBottom: "0.5rem" }}>
            <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Vedic Aesthetics &amp; Historical Manuscripts
            </span>
          </div>
          <h1 className="ui-display" style={{ fontSize: "clamp(1.85rem, 3.2vw, 2.55rem)", marginBottom: "0.55rem" }}>
            The Art &amp; Heritage of Sanskrit
          </h1>
          <p className="ui-subtitle" style={{ maxWidth: "700px" }}>
            From modern Devanagari typography to thousand-year-old preserved palm-leaf folios, explore the visual and acoustic heritage of the <em>Śikṣā Vedāṅga</em>.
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
                  <span style={{ color: card.tagRightColor, fontWeight: 700 }}>{card.tagRight}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6-TAB SANSKRIT MASTER STUDY NOTES */}
      <section id="sanskrit-notes" className="notes-container">
        <div className="section-head-wrap" style={{ marginBottom: "1.5rem" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.45rem" }}>
            शिक्षा ज्ञानकोश • Reference Encyclopedia
          </div>
          <h2 className="ui-title" style={{ fontSize: "1.65rem", marginBottom: "0.4rem" }}>
            How to Learn Sanskrit: Master Study Notes
          </h2>
          <p className="ui-subtitle">
            A complete pedagogical blueprint from phonetic mastery to Vedic śloka recitation. Select any study module below.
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
            <span>4-Step Learning Roadmap</span>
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
            <span>सन्धि (Sandhi Rules Simplified)</span>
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
            <span>विभक्ति (8 Noun Cases - राम शब्द)</span>
          </button>

          <button
            type="button"
            className={`note-tab-btn ${activeNote === "dhatu" ? "active" : ""}`}
            onClick={() => setActiveNote("dhatu")}
          >
            <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            <span>धातुरूप (Verb Tenses - पठ् धातु)</span>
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
            <span>Core Pronunciation Pitfalls</span>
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
            <span>माहेश्वर सूत्रम् (Cosmic Alphabet Code)</span>
          </button>
        </div>

        {/* Active Pane Content */}
        <div className="notes-panes-wrap">
          {activeNote === "roadmap" && (
            <div className="note-pane active">
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 className="classical-heading" style={{ fontSize: "1.35rem", marginBottom: "0.4rem" }}>
                  शुरुआत से श्लोक तक: The 4-Stage Sanskrit Mastery Path
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                  Unlike European languages, Sanskrit is <strong>100% phonetic</strong> (यथा लिखितं तथा पठितम् - What is written is what is spoken). Follow this systematic sequence used for millennia in canonical Gurukulas.
                </p>
              </div>
              <div className="roadmap-timeline">
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">Stage 1 • चरणम् १</span>
                  <h4>वर्णज्ञान व स्थान (Phonetics)</h4>
                  <p>Master the exact anatomical origin (Sthāna) of each sound before learning spelling.</p>
                  <ul>
                    <li>Isolate Kaṇṭha (throat) from Oṣṭha (lips)</li>
                    <li>Master Dental &apos;त&apos; vs Retroflex &apos;ट&apos;</li>
                    <li>Understand 1-Mātrā vs 2-Mātrā timing</li>
                    <li>Eliminate mother-tongue phonetic bias</li>
                  </ul>
                </div>
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">Stage 2 • चरणम् २</span>
                  <h4>सन्धि विज्ञान (Sound Junctions)</h4>
                  <p>Learn how adjacent sounds merge organically to preserve poetic metre and ease of speech.</p>
                  <ul>
                    <li>Svara Sandhi (Dīrgha, Guṇa, Vṛddhi)</li>
                    <li>Yaṇ Sandhi (इ + अ = य्)</li>
                    <li>Visarga Sandhi (नमः + ते = नमस्ते)</li>
                    <li>Avagraha ( ऽ ) elision rules</li>
                  </ul>
                </div>
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">Stage 3 • चरणम् ३</span>
                  <h4>पद परिचय (Nouns &amp; Verbs)</h4>
                  <p>Learn the 8 Vibhaktis (noun case endings) and verb roots across the primary Lakāras.</p>
                  <ul>
                    <li>अकारान्त पुंल्लिङ्ग (राम शब्द)</li>
                    <li>आकारान्त स्त्रीलिङ्ग (रमा शब्द)</li>
                    <li>लट् लकार (Present: पठति, पठतः, पठन्ति)</li>
                    <li>लृट् लकार (Future: पठिष्यति)</li>
                  </ul>
                </div>
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">Stage 4 • चरणम् ४</span>
                  <h4>अन्वय व श्लोकपाठ (Metre &amp; Chhandas)</h4>
                  <p>Synthesize sentence order (अन्वय) and recite sacred verses in classical metres.</p>
                  <ul>
                    <li>Anuṣṭubh Metre (8+8+8+8 = 32 syllables)</li>
                    <li>Correct pause at Yati (यति विराम)</li>
                    <li>Gāyatrī and Triṣṭubh recitation</li>
                    <li>Bhagavad Gītā chanting fluency</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeNote === "sandhi" && (
            <div className="note-pane active">
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 className="classical-heading" style={{ fontSize: "1.35rem", marginBottom: "0.4rem" }}>
                  सन्धि नियम (Sandhi Rules Simplified)
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                  Sandhi (euphonic combination) is the biological flow of vocal organs when two phonemes meet without pause.
                </p>
              </div>
              <div className="sandhi-grid">
                {SANDHI_RULES.map((rule) => (
                  <div key={rule.title} className="sandhi-card">
                    <span className="pitch-pill" style={{ fontSize: "0.72rem", marginBottom: "0.4rem" }}>
                      {rule.sutra}
                    </span>
                    <h4 style={{ fontSize: "1.1rem", color: "var(--text-primary)", fontWeight: 800 }}>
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
                <h3 className="classical-heading" style={{ fontSize: "1.35rem", marginBottom: "0.4rem" }}>
                  कारक व विभक्ति चक्र (The 8 Noun Cases - राम शब्द)
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                  In Sanskrit, prepositions like &quot;in&quot;, &quot;by&quot;, &quot;for&quot;, and &quot;of&quot; are coded directly as case endings (विभक्ति).
                </p>
              </div>
              <div className="vibhakti-table-wrap">
                <table className="vibhakti-table">
                  <thead>
                    <tr>
                      <th>विभक्ति (Case)</th>
                      <th>कारक (Semantic Role)</th>
                      <th>English Analogy</th>
                      <th>एकवचन (Singular)</th>
                      <th>द्विवचन (Dual)</th>
                      <th>बहुवचन (Plural)</th>
                      <th>Sentence Example</th>
                    </tr>
                  </thead>
                  <tbody>
                    {VIBHAKTI_ROWS.map((row) => (
                      <tr key={row.tag}>
                        <td><span className="vibhakti-case-tag">{row.tag}</span></td>
                        <td><strong>{row.role}</strong></td>
                        <td>{row.analogy}</td>
                        <td><strong className="deva-text" style={{ fontSize: "1.05rem" }}>{row.s}</strong></td>
                        <td>{row.d}</td>
                        <td>{row.p}</td>
                        <td><em>{row.ex}</em></td>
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
                <h3 className="classical-heading" style={{ fontSize: "1.35rem", marginBottom: "0.4rem" }}>
                  क्रियापद व धातुरूप (Verb Conjugation Matrix - पठ् धातु)
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                  Sanskrit verbs do not rely on auxiliary words like &quot;is/was/will&quot;. Every person, number, and tense is coded directly into the suffix.
                </p>
              </div>

              <div className="vibhakti-table-wrap" style={{ marginBottom: "1.5rem" }}>
                <div style={{ background: "var(--surface-sub)", padding: "0.75rem 1rem", borderBottom: "1px solid var(--border-subtle)", fontWeight: 700 }}>
                  लट् लकार (Present Tense - वर्तमान काल) of{" "}
                  <span className="deva-text" style={{ color: "var(--brand-primary)", fontSize: "1.1rem" }}>पठ्</span> (To Read / Study)
                </div>
                <table className="vibhakti-table">
                  <thead>
                    <tr>
                      <th>पुरुष (Person)</th>
                      <th>एकवचन (Singular)</th>
                      <th>द्विवचन (Dual)</th>
                      <th>बहुवचन (Plural)</th>
                      <th>Meaning</th>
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
                  <span className="roadmap-step-badge">१. लट् लकार</span>
                  <h4>Present Tense (वर्तमान)</h4>
                  <p>Indicates current ongoing action.</p>
                  <div className="deva-text" style={{ fontWeight: 700, color: "var(--brand-primary)" }}>पठति • गच्छति • वदति</div>
                </div>
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">२. लङ् लकार</span>
                  <h4>Past Tense (अनद्यतन भूत)</h4>
                  <p>Indicates past completed action with prefix &apos;अ-&apos;.</p>
                  <div className="deva-text" style={{ fontWeight: 700, color: "var(--brand-primary)" }}>अपठत् • अगच्छत् • अवदत्</div>
                </div>
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">३. लृट् लकार</span>
                  <h4>Future Tense (भविष्यत्)</h4>
                  <p>Indicates future intention with &apos;-ष्य-&apos;.</p>
                  <div className="deva-text" style={{ fontWeight: 700, color: "var(--brand-primary)" }}>पठिष्यति • गमिष्यति • वदिष्यति</div>
                </div>
                <div className="roadmap-card">
                  <span className="roadmap-step-badge">४. लोट् लकार</span>
                  <h4>Imperative / Request (आज्ञा)</h4>
                  <p>Used for blessings, orders, and polite requests.</p>
                  <div className="deva-text" style={{ fontWeight: 700, color: "var(--brand-primary)" }}>पठतु • गच्छतु • वदतु</div>
                </div>
              </div>
            </div>
          )}

          {activeNote === "pitfalls" && (
            <div className="note-pane active">
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 className="classical-heading" style={{ fontSize: "1.35rem", marginBottom: "0.4rem" }}>
                  Core Pronunciation Pitfalls (Why VaaniAI Exists!)
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                  These phonetic distinctions are routinely blurred by non-native speakers, shifting word meaning cleanly unless tongue placement is exact.
                </p>
              </div>
              <div className="pitfall-cards-grid">
                <div className="pitfall-card">
                  <div className="pitfall-header">
                    <span className="pitfall-title">१. Dental vs Retroflex (त vs ट)</span>
                    <span className="pitch-pill" style={{ fontSize: "0.7rem", color: "#DC2626", borderColor: "#FECACA", background: "#FEF2F2" }}>#1 Error</span>
                  </div>
                  <div className="pitfall-compare">
                    <div className="pitfall-col">
                      <div className="pitfall-symbol" style={{ color: "var(--status-clean)" }}>त</div>
                      <div className="pitfall-tag" style={{ color: "var(--status-clean)" }}>दन्त्य (Dental)</div>
                      <small>Tongue tip touches upper front teeth</small>
                    </div>
                    <div className="pitfall-col">
                      <div className="pitfall-symbol" style={{ color: "#DC2626" }}>ट</div>
                      <div className="pitfall-tag" style={{ color: "#DC2626" }}>मूर्धन्य (Retroflex)</div>
                      <small>Tongue tip curled back to palate dome</small>
                    </div>
                  </div>
                  <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: "0.5rem" }}>
                    English speakers pronounce English &apos;T&apos; on the alveolar ridge (halfway), corrupting both Sanskrit &apos;त&apos; and &apos;ट&apos;!
                  </p>
                </div>

                <div className="pitfall-card">
                  <div className="pitfall-header">
                    <span className="pitfall-title">२. Unaspirated vs Aspirated (ग vs घ)</span>
                    <span className="pitch-pill" style={{ fontSize: "0.7rem", color: "var(--accent-gold-dark)", borderColor: "#FDE68A", background: "#FFFBEB" }}>Effort Delta</span>
                  </div>
                  <div className="pitfall-compare">
                    <div className="pitfall-col">
                      <div className="pitfall-symbol" style={{ color: "var(--brand-primary)" }}>ग</div>
                      <div className="pitfall-tag" style={{ color: "var(--brand-primary)" }}>अल्पप्राण</div>
                      <small>Minimal breath release (smooth)</small>
                    </div>
                    <div className="pitfall-col">
                      <div className="pitfall-symbol" style={{ color: "var(--accent-gold-dark)" }}>घ</div>
                      <div className="pitfall-tag" style={{ color: "var(--accent-gold-dark)" }}>महाप्राण</div>
                      <small>Energetic warm burst from throat</small>
                    </div>
                  </div>
                  <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: "0.5rem" }}>
                    Failing to release the aspirated breath converts <em>घटः</em> (pot) into <em>गटः</em> (meaningless)!
                  </p>
                </div>

                <div className="pitfall-card">
                  <div className="pitfall-header">
                    <span className="pitfall-title">३. The Three Sibilants (श, ष, स)</span>
                    <span className="pitch-pill" style={{ fontSize: "0.7rem", color: "#4338CA", borderColor: "#C7D2FE", background: "#EEF2FF" }}>Triple Distinction</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.4rem", background: "var(--surface-sub)", padding: "0.6rem", borderRadius: "var(--radius-sm)", textAlign: "center", margin: "0.5rem 0" }}>
                    <div>
                      <div className="pitfall-symbol" style={{ color: "#4338CA" }}>श</div>
                      <div className="pitfall-tag" style={{ color: "#4338CA", fontSize: "0.65rem" }}>तालव्य</div>
                      <small style={{ fontSize: "0.68rem" }}>Palatal soft hiss (शिव)</small>
                    </div>
                    <div>
                      <div className="pitfall-symbol" style={{ color: "#DC2626" }}>ष</div>
                      <div className="pitfall-tag" style={{ color: "#DC2626", fontSize: "0.65rem" }}>मूर्धन्य</div>
                      <small style={{ fontSize: "0.68rem" }}>Curled roof friction (विष्णु)</small>
                    </div>
                    <div>
                      <div className="pitfall-symbol" style={{ color: "#059669" }}>स</div>
                      <div className="pitfall-tag" style={{ color: "#059669", fontSize: "0.65rem" }}>दन्त्य</div>
                      <small style={{ fontSize: "0.68rem" }}>Crisp dental hiss (सत्य)</small>
                    </div>
                  </div>
                  <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                    Confusing <em>सकल</em> (entire universe) with <em>शकल</em> (a broken fragment) completely reverses the sentence meaning!
                  </p>
                </div>

                <div className="pitfall-card">
                  <div className="pitfall-header">
                    <span className="pitfall-title">४. Mātrā Duration (ह्रस्व vs दीर्घ)</span>
                    <span className="pitch-pill" style={{ fontSize: "0.7rem", color: "#9333EA", borderColor: "#E9D5FF", background: "#FAF5FF" }}>Acoustic Rhythm</span>
                  </div>
                  <div className="pitfall-compare">
                    <div className="pitfall-col">
                      <div className="pitfall-symbol" style={{ color: "#9333EA" }}>अ, इ, उ</div>
                      <div className="pitfall-tag" style={{ color: "#9333EA" }}>ह्रस्व (१ मात्रा)</div>
                      <small>Exact 1 unit duration (blink of an eye)</small>
                    </div>
                    <div className="pitfall-col">
                      <div className="pitfall-symbol" style={{ color: "#9333EA" }}>आ, ई, ऊ</div>
                      <div className="pitfall-tag" style={{ color: "#9333EA" }}>दीर्घ (२ मात्रा)</div>
                      <small>Exactly double duration (held for 2 beats)</small>
                    </div>
                  </div>
                  <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: "0.5rem" }}>
                    Rushing long vowels ruins the poetic Chhandas meter and causes grammar errors.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeNote === "shiva-code" && (
            <div className="note-pane active">
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 className="classical-heading" style={{ fontSize: "1.35rem", marginBottom: "0.4rem" }}>
                  माहेश्वर सूत्राणि: The 14 Primordial Code Blocks
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                  How Pāṇini compressed all human vocal acoustics into 14 mathematical sound arrays (Pratyāhāras) that serve as the world&apos;s first formal algorithmic alphabet:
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
