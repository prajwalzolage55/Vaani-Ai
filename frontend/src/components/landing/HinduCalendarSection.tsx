"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { DayPanchangDetail } from "@/lib/panchang";
import ScrollReveal from "./ScrollReveal";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function HinduCalendarSection() {
  const [days, setDays] = useState<DayPanchangDetail[]>([]);
  const [meta, setMeta] = useState<{ year: number; month: number; today: number; offset: number } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();
    const offset = new Date(y, m, 1).getDay();

    const raf = requestAnimationFrame(() => {
      setMeta({ year: y, month: m, today: d, offset });
      setSelected(d);
    });

    fetch(`/api/panchang?year=${y}&month=${m}&city=varanasi&type=purnimanta`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error("Failed");
        return json.days as DayPanchangDetail[];
      })
      .then((list) => setDays(list))
      .catch(() => setLoadFailed(true));

    return () => cancelAnimationFrame(raf);
  }, []);

  const activeDay = days.find((d) => d.day === selected) || days[0] || null;
  const visibleWeek = (() => {
    if (!meta || days.length === 0) return [];
    const target = selected || meta.today;
    const idx = Math.max(0, days.findIndex((d) => d.day === target));
    const start = Math.max(0, Math.min(days.length - 14, idx - 6));
    return days.slice(start, start + 14);
  })();

  return (
    <section className="lp-section" aria-labelledby="calendar-heading">
      <div className="lp-container">
        <div className="lp-split-grid">
          {/* Left: Editorial Text */}
          <ScrollReveal>
            <div>
              <div className="lp-eyebrow">
                <span className="lp-eyebrow-dot" />
                Hindu Calendar
              </div>
              <h2 id="calendar-heading" className="lp-h2" style={{ marginBottom: "1rem" }}>
                Stay Connected With Time and Tradition.
              </h2>
              <p className="lp-lead" style={{ marginBottom: "1.75rem" }}>
                Explore the Hindu calendar and discover daily Panchang information through a modern digital experience — with both Purnimanta and Amanta lunar systems.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "2.25rem", color: "var(--lp-ink-soft)", fontSize: "0.95rem" }}>
                <div style={{ display: "flex", gap: "0.65rem", alignItems: "center" }}>
                  <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--lp-terracotta)" }} />
                  <span>Daily Tithi, Nakshatra, Yoga, and Karana timings</span>
                </div>
                <div style={{ display: "flex", gap: "0.65rem", alignItems: "center" }}>
                  <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--lp-terracotta)" }} />
                  <span>City-based Sunrise, Sunset, Moonrise, and Muhurta windows</span>
                </div>
                <div style={{ display: "flex", gap: "0.65rem", alignItems: "center" }}>
                  <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--lp-terracotta)" }} />
                  <span>Monthly festivals, Purnima, Amavasya, and Ekadashi markers</span>
                </div>
              </div>

              <Link href="/panchang" className="lp-btn lp-btn-primary">
                Explore Hindu Calendar
              </Link>
            </div>
          </ScrollReveal>

          {/* Right: Live Calendar Preview */}
          <ScrollReveal delayMs={90}>
            <div className="lp-cal-mock" aria-label="Live Hindu Calendar Panchang Preview">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "1rem", marginBottom: "1rem", borderBottom: "1px solid var(--lp-border)" }}>
                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: "1.18rem", fontWeight: 600, color: "var(--lp-charcoal)" }}>
                    {meta ? `${MONTHS[meta.month]} ${meta.year}` : "Daily Panchang"}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--lp-muted)" }}>
                    Varanasi · Purnimanta
                  </div>
                </div>
                <span className="lp-deva" style={{ fontSize: "0.9rem", color: "var(--lp-terracotta)" }}>
                  {activeDay ? activeDay.masaDeva : "पञ्चाङ्गम्"}
                </span>
              </div>

              {loadFailed ? (
                <div style={{ padding: "2rem 1rem", textAlign: "center", fontSize: "0.9rem", color: "var(--lp-muted)" }}>
                  Open the full Hindu Calendar page to browse live daily Panchang details.
                </div>
              ) : days.length === 0 ? (
                <div style={{ padding: "2.5rem 1rem", textAlign: "center", fontSize: "0.9rem", color: "var(--lp-muted)" }}>
                  Loading today&apos;s Panchang details...
                </div>
              ) : (
                <>
                  <div className="lp-cal-mini-grid" style={{ marginBottom: "0.45rem" }}>
                    {WEEKDAYS.map((w, i) => (
                      <div key={`${w}-${i}`} style={{ textAlign: "center", fontSize: "0.7rem", fontWeight: 600, color: "var(--lp-subtle)" }}>
                        {w}
                      </div>
                    ))}
                  </div>

                  <div className="lp-cal-mini-grid">
                    {visibleWeek.map((d) => {
                      const isSel = d.day === selected;
                      return (
                        <button
                          key={d.dateKey}
                          type="button"
                          onClick={() => setSelected(d.day)}
                          className={`lp-cal-mini-cell ${isSel ? "active" : ""}`}
                          style={{ cursor: "pointer", fontFamily: "inherit" }}
                          aria-pressed={isSel}
                        >
                          <span style={{ fontSize: "0.86rem", fontWeight: 600 }}>{d.day}</span>
                          {d.isEkadashi && (
                            <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: isSel ? "#FFFFFF" : "#D96B32" }} />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {activeDay && (
                    <div style={{ marginTop: "1.25rem", padding: "1.15rem", borderRadius: "var(--lp-radius-md)", background: "var(--lp-ivory)", border: "1px solid var(--lp-border)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "0.75rem", marginBottom: "0.75rem" }}>
                        <span className="lp-deva" style={{ fontSize: "1.2rem", color: "var(--lp-charcoal)" }}>
                          {activeDay.pakshaDeva} {activeDay.tithiDeva}
                        </span>
                        <span style={{ fontSize: "0.76rem", color: "var(--lp-muted)" }}>
                          {activeDay.paksha} {activeDay.tithiName}
                        </span>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "0.6rem", fontSize: "0.82rem" }}>
                        <div style={{ background: "var(--lp-white)", border: "1px solid var(--lp-border)", borderRadius: "9px", padding: "0.55rem 0.7rem" }}>
                          <div style={{ color: "var(--lp-subtle)", fontSize: "0.7rem" }}>Nakshatra</div>
                          <div style={{ color: "var(--lp-charcoal)", fontWeight: 500 }}>{activeDay.nakshatraName}</div>
                        </div>
                        <div style={{ background: "var(--lp-white)", border: "1px solid var(--lp-border)", borderRadius: "9px", padding: "0.55rem 0.7rem" }}>
                          <div style={{ color: "var(--lp-subtle)", fontSize: "0.7rem" }}>Sunrise</div>
                          <div style={{ color: "var(--lp-charcoal)", fontWeight: 500 }}>{activeDay.sunrise}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
