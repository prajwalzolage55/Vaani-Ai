"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import type { DayPanchangDetail } from "@/lib/panchang";
import ScrollReveal from "./ScrollReveal";

const SCRIPTURE_LEDGER = [
  { title: "4 Vedas", sanskrit: "चतुर्वेदाः", meta: "Shruti · Rig, Yajur, Sama, Atharva — foundational hymns and chants." },
  { title: "108 Upanishads", sanskrit: "उपनिषदः", meta: "Shruti · Dialogues on mind, consciousness, and self-inquiry." },
  { title: "2 Epics & Bhagavad Gita", sanskrit: "इतिहासः", meta: "Smriti · Ramayana, Mahabharata, and the 700-verse guide to living." },
  { title: "18 Mahapuranas", sanskrit: "महापुराणानि", meta: "Smriti · Stories, rivers, heritage, and sacred festivals." },
  { title: "6 Vedangas & 6 Darshanas", sanskrit: "वेदाङ्गानि", meta: "Smriti · Phonetics, grammar, astronomy, logic, and Yoga philosophy." },
];

const TR_SAMPLES = [
  { id: "en", from: "English", to: "Sanskrit", src: "Knowledge is the highest wealth.", out: "विद्या परमं धनम्।", roman: "vidya paramam dhanam" },
  { id: "hi", from: "Hindi", to: "Sanskrit", src: "सत्य हमेशा विजयी होता है।", out: "सत्यमेव जयते।", roman: "satyameva jayate" },
  { id: "mr", from: "Marathi", to: "Sanskrit", src: "आपले स्वागत आहे.", out: "स्वागतं भवतु।", roman: "svagatam bhavatu" },
  { id: "sa", from: "Sanskrit", to: "English", src: "योगः कर्मसु कौशलम्।", out: "Yoga is excellence in action.", roman: "yogah karmasu kaushalam" },
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function KnowledgeSpreads() {
  const { user } = useAuth();
  const [trIdx, setTrIdx] = useState(0);
  const [days, setDays] = useState<DayPanchangDetail[]>([]);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [monthLabel, setMonthLabel] = useState("Daily Panchang");

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();

    const raf = requestAnimationFrame(() => {
      setMonthLabel(`${MONTHS[m]} ${y}`);
      setSelectedDay(d);
    });

    fetch(`/api/panchang?year=${y}&month=${m}&city=varanasi&type=purnimanta`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) return [];
        return json.days as DayPanchangDetail[];
      })
      .then((list) => setDays(list))
      .catch(() => setDays([]));

    return () => cancelAnimationFrame(raf);
  }, []);

  const tr = TR_SAMPLES[trIdx];
  const activeDay = days.find((d) => d.day === selectedDay) || days[0] || null;
  const miniWeek = (() => {
    if (days.length === 0) return [];
    const idx = Math.max(0, days.findIndex((d) => d.day === (selectedDay || 1)));
    const start = Math.max(0, Math.min(days.length - 14, idx - 6));
    return days.slice(start, start + 14);
  })();

  return (
    <section id="explore" className="v-chapter v-chapter-beige" aria-labelledby="explore-heading">
      <div className="v-wrap">
        <ScrollReveal>
          <div style={{ maxWidth: "700px", marginBottom: "1rem" }}>
            <div className="v-kicker">Explore Beyond Pronunciation</div>
            <h2 id="explore-heading" className="v-h2">
              Study Hub, Calendar, Scriptures &amp; Translator.
            </h2>
          </div>
        </ScrollReveal>

        {/* SPREAD A — Study Hub + Real Heritage Manuscript Photography */}
        <div className="v-spread" style={{ borderTop: "none", paddingTop: "3.5rem" }}>
          <div className="v-spread-grid-7-5">
            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "1rem" }}>
              <div className="v-media-frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/rigveda_manuscript.jpg"
                  alt="Preserved Rigveda Sanskrit Devanagari manuscript"
                  loading="lazy"
                  style={{ width: "100%", height: "320px", objectFit: "cover", display: "block" }}
                />
              </div>
              <div className="v-media-frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/vedic_palmleaf_manuscript.jpg"
                  alt="Historical Sanskrit palm-leaf manuscript"
                  loading="lazy"
                  style={{ width: "100%", height: "320px", objectFit: "cover", display: "block" }}
                />
              </div>
            </div>

            <div>
              <div className="v-kicker">Study Hub</div>
              <h3 className="v-h3" style={{ marginBottom: "0.85rem" }}>
                Your Sanskrit Learning Space.
              </h3>
              <p className="v-body" style={{ marginBottom: "1.5rem" }}>
                Six structured study modules covering the Learning Roadmap, Sandhi Rules, Noun Cases, Verb Tenses, Common Pitfalls, and Shiva Sutras — alongside historical manuscripts.
              </p>
              <Link href="/learn" className="v-arrow-link">
                Explore Study Hub →
              </Link>
            </div>
          </div>
        </div>

        {/* SPREAD B — Live Hindu Calendar (Panchang) */}
        <div className="v-spread">
          <div className="v-spread-grid-5-7">
            <div>
              <div className="v-kicker">Hindu Calendar</div>
              <h3 className="v-h3" style={{ marginBottom: "0.85rem" }}>
                Stay Connected With Time and Tradition.
              </h3>
              <p className="v-body" style={{ marginBottom: "1.5rem" }}>
                Real daily Panchang calculations for Varanasi and major cities across both Purnimanta and Amanta lunar systems — Tithi, Nakshatra, Muhurta, and monthly observances.
              </p>
              <Link href="/panchang" className="v-arrow-link">
                Explore Hindu Calendar →
              </Link>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingBottom: "0.9rem", borderBottom: "1px solid var(--v-line-strong)" }}>
                <span style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem", fontWeight: 600 }}>
                  {monthLabel}
                </span>
                <span className="v-deva" style={{ fontSize: "0.96rem", color: "var(--v-terracotta)" }}>
                  {activeDay ? `${activeDay.pakshaDeva} ${activeDay.tithiDeva}` : "पञ्चाङ्गम्"}
                </span>
              </div>

              {miniWeek.length > 0 ? (
                <>
                  <div className="v-cal-strip">
                    {miniWeek.map((d) => (
                      <button
                        key={d.dateKey}
                        type="button"
                        onClick={() => setSelectedDay(d.day)}
                        className={`v-cal-day ${d.day === selectedDay ? "active" : ""}`}
                        aria-pressed={d.day === selectedDay}
                      >
                        <span>{d.day}</span>
                      </button>
                    ))}
                  </div>
                  {activeDay && (
                    <div style={{ marginTop: "1.15rem", display: "flex", flexWrap: "wrap", gap: "2rem", fontSize: "0.9rem", color: "var(--v-muted)" }}>
                      <span><strong style={{ color: "var(--v-charcoal)", fontWeight: 500 }}>Nakshatra:</strong> {activeDay.nakshatraName}</span>
                      <span><strong style={{ color: "var(--v-charcoal)", fontWeight: 500 }}>Sunrise:</strong> {activeDay.sunrise}</span>
                      <span><strong style={{ color: "var(--v-charcoal)", fontWeight: 500 }}>Sunset:</strong> {activeDay.sunset}</span>
                    </div>
                  )}
                </>
              ) : (
                <div style={{ padding: "2rem 0", fontSize: "0.92rem", color: "var(--v-muted)" }}>
                  Open the Hindu Calendar to explore live daily Tithi, Nakshatra, and Muhurta timings.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* SPREAD C — Scriptures Typographic Ledger */}
        <div className="v-spread">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1.5rem" }}>
            <div style={{ maxWidth: "620px" }}>
              <div className="v-kicker">Scriptures</div>
              <h3 className="v-h3" style={{ marginBottom: "0.6rem" }}>
                Explore the Wisdom of Ancient Scriptures.
              </h3>
              <p className="v-body">
                A clear Shruti and Smriti visual map designed so first-time readers know exactly where to begin.
              </p>
            </div>
            <Link href="/scriptures" className="v-arrow-link">
              Open Scripture Tree →
            </Link>
          </div>

          <div className="v-ledger">
            {SCRIPTURE_LEDGER.map((row) => (
              <Link key={row.title} href="/scriptures" className="v-ledger-row">
                <span style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 500, color: "var(--v-charcoal)" }}>
                  {row.title}
                </span>
                <span className="v-deva" style={{ fontSize: "1.05rem", color: "var(--v-terracotta)" }}>
                  {row.sanskrit}
                </span>
                <span style={{ fontSize: "0.92rem", color: "var(--v-muted)" }}>
                  {row.meta}
                </span>
                <span style={{ fontSize: "1rem", color: "var(--v-charcoal)" }}>→</span>
              </Link>
            ))}
          </div>
        </div>

        {/* SPREAD D — Translator Minimal Split Sheet */}
        <div className="v-spread" style={{ paddingBottom: "1rem" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1.5rem" }}>
            <div>
              <div className="v-kicker">Translator</div>
              <h3 className="v-h3" style={{ marginBottom: "0.5rem" }}>
                Understand Across Four Languages.
              </h3>
              <p className="v-body">
                Sample preview across English, Hindi, Marathi, and Sanskrit.
              </p>
            </div>

            <div className="v-seg" role="tablist" aria-label="Sample translation pairs">
              {TR_SAMPLES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={trIdx === i}
                  className={`v-seg-btn ${trIdx === i ? "active" : ""}`}
                  onClick={() => setTrIdx(i)}
                >
                  {s.from} → {s.to}
                </button>
              ))}
            </div>
          </div>

          <div className="v-tr-sheet">
            <div className="v-tr-side">
              <span style={{ fontSize: "0.78rem", color: "var(--v-quiet)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                {tr.from}
              </span>
              <div className={tr.id === "en" ? "" : "v-deva"} style={{ fontSize: "clamp(1.45rem, 2.4vw, 2rem)", color: "var(--v-charcoal)" }}>
                {tr.src}
              </div>
            </div>

            <div className="v-tr-side">
              <span style={{ fontSize: "0.78rem", color: "var(--v-terracotta)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                {tr.to}
              </span>
              <div>
                <div className={tr.to === "English" ? "" : "v-deva"} style={{ fontSize: "clamp(1.55rem, 2.5vw, 2.15rem)", color: "var(--v-charcoal)" }}>
                  {tr.out}
                </div>
                <div style={{ fontSize: "0.92rem", color: "var(--v-muted)", fontStyle: "italic", marginTop: "0.35rem" }}>
                  {tr.roman}
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: "1.5rem" }}>
            <Link href={user ? "/translator" : "/login?next=/translator"} className="v-arrow-link">
              Explore Translator →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
