"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { speakSanskritText } from "@/lib/speech";
import VarnamalaExplorer from "@/components/VarnamalaExplorer";
import MiniQuiz from "@/components/MiniQuiz";

const CONTRASTS = {
  "t-vs-t": {
    label: "त vs ट",
    speakText: "त ट",
    hint: "Listening: Dental त vs Retroflex ट",
    left: { sym: "त", name: "Dantya (Dental)", rule: "Tongue tip touches upper front teeth" },
    right: { sym: "ट", name: "Mūrdhanya (Retroflex)", rule: "Tongue curls back to palate roof" },
  },
  "k-vs-kh": {
    label: "क vs ख",
    speakText: "क ख",
    hint: "Listening: Unaspirated क vs Aspirated ख",
    left: { sym: "क", name: "Alpaprāṇa", rule: "Soft stop without breath burst" },
    right: { sym: "ख", name: "Mahāprāṇa", rule: "Clear, warm breath burst from throat" },
  },
  sibilants: {
    label: "श • ष • स",
    speakText: "श ष स",
    hint: "Listening: Three Sanskrit sibilants श, ष, स",
    left: { sym: "श", name: "Tālavya (Palatal)", rule: "Soft hiss with mid-tongue raised" },
    right: { sym: "ष", name: "Mūrdhanya (Retroflex)", rule: "Curled tongue friction near roof" },
  },
} as const;

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [language, setLanguage] = useState("sanskrit");
  const [level, setLevel] = useState("beginner");
  const [studentName, setStudentName] = useState("");
  const [activeContrast, setActiveContrast] = useState<keyof typeof CONTRASTS>("t-vs-t");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const savedLang = localStorage.getItem("vaani_lang");
        const savedLevel = localStorage.getItem("vaani_level");
        const savedName = localStorage.getItem("vaani_student_name");
        if (savedLang) setLanguage(savedLang);
        if (savedLevel) setLevel(savedLevel);
        if (savedName) setStudentName(savedName);
      } catch {
        // Ignore storage errors
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  function handleContrastListen(mode: keyof typeof CONTRASTS) {
    setActiveContrast(mode);
    const entry = CONTRASTS[mode];
    speakSanskritText(entry.speakText, {
      onNoVoice: () => showToast("Using device speech synthesis for preview.", "info"),
    });
    showToast(entry.hint, "info");
  }

  function handleStartSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      localStorage.setItem("vaani_lang", language);
      localStorage.setItem("vaani_level", level);
      if (studentName.trim()) {
        localStorage.setItem("vaani_student_name", studentName.trim());
      }
    } catch {
      // Ignore storage errors
    }

    const target = `/practice?level=${encodeURIComponent(level)}`;
    router.push(user ? target : `/login?next=${encodeURIComponent(target)}`);
  }

  const demo = CONTRASTS[activeContrast];

  return (
    <main style={{ paddingBottom: "4.5rem" }}>
      {/* 1. Calm Centered Hero */}
      <section style={{ maxWidth: "780px", margin: "0 auto", padding: "4.5rem 1.5rem 2.75rem", textAlign: "center" }}>
        <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--accent)", letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: "0.9rem" }}>
          Pāṇinīya Śikṣā Speech Studio
        </div>

        <h1 className="ui-display" style={{ fontSize: "clamp(2.2rem, 5vw, 3.5rem)", marginBottom: "1.1rem" }}>
          Master Sanskrit pronunciation, one syllable at a time.
        </h1>

        <p className="ui-subtitle" style={{ maxWidth: "580px", margin: "0 auto 1.85rem", fontSize: "1.06rem" }}>
          Hear subtle phoneme contrasts, inspect exact tongue placement on an anatomical vocal tract diagram, and track your recitation clarity over time.
        </p>

        <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link href={user ? "/dashboard" : "/login"} className="ui-btn ui-btn-primary ui-btn-lg">
            {user ? "Open Studio" : "Start Practicing"}
          </Link>
          <a href="#varnamala" className="ui-btn ui-btn-secondary ui-btn-lg">
            Explore Alphabet
          </a>
        </div>
      </section>

      {/* 2. Focused Sound Contrast Preview */}
      <section style={{ maxWidth: "760px", margin: "0 auto 4rem", padding: "0 1.5rem" }}>
        <div className="ui-card" style={{ padding: "1.5rem" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", marginBottom: "1.25rem" }}>
            <div className="ui-segmented">
              {(Object.keys(CONTRASTS) as Array<keyof typeof CONTRASTS>).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`ui-seg-btn ${activeContrast === key ? "active" : ""}`}
                  onClick={() => handleContrastListen(key)}
                >
                  {CONTRASTS[key].label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="ui-btn ui-btn-secondary ui-btn-sm"
              onClick={() => handleContrastListen(activeContrast)}
            >
              <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
              <span>Listen Contrast</span>
            </button>
          </div>

          <div className="compare-grid" style={{ margin: 0 }}>
            <div style={{ padding: "1.25rem", borderRadius: "var(--radius-md)", background: "var(--bg-subtle)", border: "1px solid var(--border-hairline)", textAlign: "center" }}>
              <div className="deva-text" style={{ fontSize: "2.5rem", fontWeight: 700, lineHeight: 1.15 }}>
                {demo.left.sym}
              </div>
              <div style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--text-primary)", marginTop: "0.35rem" }}>
                {demo.left.name}
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
                {demo.left.rule}
              </div>
            </div>

            <div className="mn-emerald-card" style={{ minHeight: "auto", padding: "1.35rem", textAlign: "center" }}>
              <div className="deva-text" style={{ fontSize: "2.5rem", fontWeight: 700, color: "#fb923c", lineHeight: 1.15 }}>
                {demo.right.sym}
              </div>
              <div style={{ fontSize: "0.86rem", fontWeight: 600, color: "#ffffff", marginTop: "0.35rem" }}>
                {demo.right.name}
              </div>
              <div style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.72)", marginTop: "0.2rem" }}>
                {demo.right.rule}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Three Core Capabilities */}
      <section style={{ maxWidth: "1040px", margin: "0 auto 4rem", padding: "0 1.5rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.25rem" }}>
          <div className="ui-card">
            <h2 className="ui-title" style={{ fontSize: "1.05rem", marginBottom: "0.45rem" }}>
              Phoneme-Level AI Diagnostics
            </h2>
            <p className="ui-subtitle" style={{ fontSize: "0.88rem" }}>
              Identifies dental vs retroflex slips, aspiration drops, and vowel length mismatches against classical rules.
            </p>
          </div>
          <div className="ui-card">
            <h2 className="ui-title" style={{ fontSize: "1.05rem", marginBottom: "0.45rem" }}>
              Anatomical Vocal Tract Map
            </h2>
            <p className="ui-subtitle" style={{ fontSize: "0.88rem" }}>
              Visualize where the tongue meets palate, teeth, or lips across all traditional articulation zones.
            </p>
          </div>
          <div className="ui-card">
            <h2 className="ui-title" style={{ fontSize: "1.05rem", marginBottom: "0.45rem" }}>
              Free Recitation &amp; Translator
            </h2>
            <p className="ui-subtitle" style={{ fontSize: "0.88rem" }}>
              Chant any śloka freely for word-by-word feedback, or translate between Sanskrit, English, Hindi, and Marathi.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Varnamala Explorer */}
      <div style={{ maxWidth: "1040px", margin: "0 auto 4rem", padding: "0 1.5rem" }}>
        <VarnamalaExplorer />
      </div>

      {/* 5. Practice Calibration + Quick Quiz */}
      <section style={{ maxWidth: "1040px", margin: "0 auto", padding: "0 1.5rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: "1.25rem", alignItems: "start" }}>
        <div id="quick-start-console" className="ui-card">
          <h2 className="ui-title" style={{ fontSize: "1.25rem", marginBottom: "0.3rem" }}>
            Calibrate Practice Session
          </h2>
          <p className="ui-subtitle" style={{ fontSize: "0.86rem", marginBottom: "1.25rem" }}>
            Set your difficulty to jump straight into matching pronunciation drills.
          </p>

          <form id="preferences-form" onSubmit={handleStartSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
            <div>
              <label htmlFor="select-language" className="ui-label">Curriculum</label>
              <select id="select-language" className="ui-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="sanskrit">Sanskrit (संस्कृतम्)</option>
              </select>
            </div>

            <div>
              <label htmlFor="select-level" className="ui-label">Difficulty</label>
              <select id="select-level" className="ui-select" value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="beginner">Beginner (Minimal Pairs)</option>
                <option value="intermediate">Intermediate (Words &amp; Sandhi)</option>
                <option value="advanced">Advanced (Ślokas)</option>
              </select>
            </div>

            <div>
              <label htmlFor="student-name" className="ui-label">Your Name (Optional)</label>
              <input
                id="student-name"
                type="text"
                className="ui-input"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g., Prajwal"
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", marginTop: "0.25rem", flexWrap: "wrap" }}>
              <button type="submit" id="btn-start-practice" className="ui-btn ui-btn-dark">
                Launch Practice →
              </button>
              <Link href="/learn" style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--accent)", textDecoration: "none" }}>
                Open Study Hub
              </Link>
            </div>
          </form>
        </div>

        <MiniQuiz />
      </section>
    </main>
  );
}
