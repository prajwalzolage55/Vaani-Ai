"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  PANCHANG_CITIES,
  type CalendarSystemType,
  type DayPanchangDetail,
} from "@/lib/panchang";
import { speakSanskritText } from "@/lib/speech";
import { useToast } from "@/context/ToastContext";
import JanmaPanchangCard from "@/components/JanmaPanchangCard";

const WEEKDAY_HEADERS = [
  { deva: "रवि", en: "Sun" },
  { deva: "सोम", en: "Mon" },
  { deva: "मङ्गल", en: "Tue" },
  { deva: "बुध", en: "Wed" },
  { deva: "गुरु", en: "Thu" },
  { deva: "शुक्र", en: "Fri" },
  { deva: "शनि", en: "Sat" },
];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function isMajorFestivalCategory(cat: string): boolean {
  return cat === "major" || cat === "ekadashi" || cat === "jayanti" || cat === "solar";
}

export default function PanchangPage() {
  const { showToast } = useToast();
  const monthCacheRef = useRef<Map<string, DayPanchangDetail[]>>(new Map());

  const [todayRef, setTodayRef] = useState<{ year: number; month: number; day: number }>({
    year: 2026,
    month: 11,
    day: 15,
  });
  const [viewYear, setViewYear] = useState<number>(2026);
  const [viewMonth, setViewMonth] = useState<number>(11);
  const [selectedDay, setSelectedDay] = useState<number>(15);

  const [cityId, setCityId] = useState<string>("varanasi");
  const [calendarType, setCalendarType] = useState<CalendarSystemType>("purnimanta");
  const [activeMode, setActiveMode] = useState<"calendar" | "janma">("calendar");
  const [festFilter, setFestFilter] = useState<"all" | "major" | "ekadashi">("all");
  const [playingTag, setPlayingTag] = useState<string | null>(null);

  const [monthDays, setMonthDays] = useState<DayPanchangDetail[]>([]);
  const [loadingMonth, setLoadingMonth] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const now = new Date();
      const y = now.getFullYear();
      const m = now.getMonth();
      const d = now.getDate();
      setTodayRef({ year: y, month: m, day: d });
      setViewYear(y);
      setViewMonth(m);
      setSelectedDay(d);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const cacheKey = `${viewYear}-${viewMonth}-${cityId}-${calendarType}`;
    const cached = monthCacheRef.current.get(cacheKey);
    let active = true;

    if (cached) {
      Promise.resolve().then(() => {
        if (!active) return;
        setMonthDays(cached);
        setFetchError(null);
        setLoadingMonth(false);
      });
      return () => {
        active = false;
      };
    }

    fetch(
      `/api/panchang?year=${viewYear}&month=${viewMonth}&city=${encodeURIComponent(cityId)}&type=${calendarType}`
    )
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Could not load Hindu Calendar data.");
        }
        return json.days as DayPanchangDetail[];
      })
      .then((days) => {
        if (!active) return;
        monthCacheRef.current.set(cacheKey, days);
        setMonthDays(days);
        setFetchError(null);
      })
      .catch((err) => {
        if (!active) return;
        setFetchError(err instanceof Error ? err.message : "Failed to load calendar.");
      })
      .finally(() => {
        if (active) setLoadingMonth(false);
      });

    return () => {
      active = false;
    };
  }, [viewYear, viewMonth, cityId, calendarType]);

  const selectedCity = useMemo(
    () => PANCHANG_CITIES.find((c) => c.id === cityId) || PANCHANG_CITIES[0],
    [cityId]
  );

  const safeSelectedDay = monthDays.length > 0 ? Math.min(selectedDay, monthDays.length) : selectedDay;

  const dayDetail = useMemo(
    () => monthDays.find((d) => d.day === safeSelectedDay) || monthDays[0] || null,
    [monthDays, safeSelectedDay]
  );

  const firstWeekdayOffset = useMemo(
    () => new Date(viewYear, viewMonth, 1).getDay(),
    [viewYear, viewMonth]
  );

  const monthMasasLabel = useMemo(() => {
    if (monthDays.length === 0) return "";
    const first = monthDays[0].masaDeva;
    const last = monthDays[monthDays.length - 1].masaDeva;
    return first === last ? first : `${first} – ${last}`;
  }, [monthDays]);

  const monthObservances = useMemo(() => {
    const items: Array<{ day: number; title: string; subtitle: string; category: string }> = [];
    for (const d of monthDays) {
      for (const f of d.festivals) {
        if (festFilter === "ekadashi" && f.category !== "ekadashi") continue;
        if (festFilter === "major" && !isMajorFestivalCategory(f.category)) continue;
        items.push({
          day: d.day,
          title: f.name,
          subtitle: `${d.masaDeva} ${d.paksha === "Shukla" ? "शुक्ल" : "कृष्ण"} ${d.tithiDeva}`,
          category: f.category,
        });
      }
    }
    return items;
  }, [monthDays, festFilter]);

  function handlePrevMonth() {
    setLoadingMonth(true);
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
    setSelectedDay(1);
  }

  function handleNextMonth() {
    setLoadingMonth(true);
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
    setSelectedDay(1);
  }

  function handleJumpToday() {
    if (viewYear !== todayRef.year || viewMonth !== todayRef.month) {
      setLoadingMonth(true);
    }
    setViewYear(todayRef.year);
    setViewMonth(todayRef.month);
    setSelectedDay(todayRef.day);
  }

  function handleSpeak(text: string, tag: string) {
    setPlayingTag(tag);
    speakSanskritText(text, {
      onNoVoice: () =>
        showToast("Using browser voice for Sanskrit Panchang preview.", "info"),
      onEnd: () => setPlayingTag(null),
    });
    setTimeout(() => setPlayingTag((cur) => (cur === tag ? null : cur)), 1800);
  }

  const formattedGregorian = dayDetail
    ? `${WEEKDAY_HEADERS[dayDetail.weekday]?.en || ""}, ${MONTH_NAMES[viewMonth]} ${safeSelectedDay}, ${viewYear}`
    : `${MONTH_NAMES[viewMonth]} ${viewYear}`;

  return (
    <main className="pc-container">
      {/* Top Header & Controls */}
      <div className="pc-header">
        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.25rem" }}>
            Hindu Calendar
          </div>
          <h1 className="ui-display" style={{ fontSize: "clamp(1.7rem, 3vw, 2.2rem)", marginBottom: "0.25rem" }}>
            Panchang
          </h1>
          <p className="ui-subtitle" style={{ fontSize: "0.88rem" }}>
            {dayDetail ? (
              <>
                Vikram Samvat {dayDetail.samvatVikram} • Saka {dayDetail.samvatShaka} • {selectedCity.name}
              </>
            ) : (
              "Loading calendar details..."
            )}
          </p>
        </div>

        <div className="pc-controls">
          <div className="ui-segmented" role="group" aria-label="Panchang View Mode">
            <button
              type="button"
              id="btn-mode-calendar"
              className={`ui-seg-btn ${activeMode === "calendar" ? "active" : ""}`}
              onClick={() => setActiveMode("calendar")}
            >
              Monthly Calendar
            </button>
            <button
              type="button"
              id="btn-mode-janma"
              className={`ui-seg-btn ${activeMode === "janma" ? "active" : ""}`}
              onClick={() => setActiveMode("janma")}
            >
              Birth Profile
            </button>
          </div>

          {activeMode === "calendar" && (
            <>
              <div className="ui-segmented" role="group" aria-label="Lunar Month System">
                <button
                  type="button"
                  id="btn-cal-purnimanta"
                  className={`ui-seg-btn ${calendarType === "purnimanta" ? "active" : ""}`}
                  onClick={() => {
                    if (calendarType !== "purnimanta") {
                      setLoadingMonth(true);
                      setCalendarType("purnimanta");
                    }
                  }}
                >
                  Purnimanta
                </button>
                <button
                  type="button"
                  id="btn-cal-amanta"
                  className={`ui-seg-btn ${calendarType === "amanta" ? "active" : ""}`}
                  onClick={() => {
                    if (calendarType !== "amanta") {
                      setLoadingMonth(true);
                      setCalendarType("amanta");
                    }
                  }}
                >
                  Amanta
                </button>
              </div>

              <select
                id="panchang-city-select"
                aria-label="Select city for sunrise and Muhurta calculations"
                className="ui-select"
                style={{ width: "auto", minWidth: "175px", minHeight: "38px", padding: "0.35rem 0.75rem" }}
                value={cityId}
                onChange={(e) => {
                  setLoadingMonth(true);
                  setCityId(e.target.value);
                }}
              >
                {PANCHANG_CITIES.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name} ({city.tzLabel})
                  </option>
                ))}
              </select>

              <button type="button" id="btn-panchang-today" className="ui-btn ui-btn-primary ui-btn-sm" onClick={handleJumpToday}>
                Today
              </button>
            </>
          )}
        </div>
      </div>

      {activeMode === "janma" ? (
        <JanmaPanchangCard />
      ) : (
        <>
          {fetchError && (
            <div className="ui-alert ui-alert-error" style={{ marginBottom: "1rem" }}>
              {fetchError}
            </div>
          )}

      {/* Main Two-Column Calendar + Inspector Layout */}
      <div className="pc-layout">
        {/* LEFT COLUMN */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.15rem", minWidth: 0 }}>
          <section className="ui-card">
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", marginBottom: "1.1rem" }}>
              <div>
                <h2 className="ui-title" style={{ fontSize: "1.28rem" }}>
                  {MONTH_NAMES[viewMonth]} {viewYear}
                </h2>
                <div className="deva-text" style={{ fontSize: "0.82rem", color: "var(--accent)" }}>
                  {monthMasasLabel || "Loading..."}
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                <button type="button" id="btn-prev-month" aria-label="Previous month" className="ui-btn ui-btn-secondary ui-btn-sm" onClick={handlePrevMonth}>
                  ‹ Prev
                </button>
                <button type="button" id="btn-next-month" aria-label="Next month" className="ui-btn ui-btn-secondary ui-btn-sm" onClick={handleNextMonth}>
                  Next ›
                </button>
              </div>
            </div>

            <div className="pc-weekdays">
              {WEEKDAY_HEADERS.map((w) => (
                <div key={w.en} className="pc-weekday-head">
                  {w.en}
                </div>
              ))}
            </div>

            {loadingMonth && monthDays.length === 0 ? (
              <div style={{ padding: "3.5rem 1rem", textAlign: "center", color: "var(--text-muted)" }}>
                <div className="spinner" />
                <div>Loading calendar details...</div>
              </div>
            ) : (
              <div className="pc-days-grid" style={{ opacity: loadingMonth ? 0.6 : 1, transition: "opacity 150ms ease" }}>
                {Array.from({ length: firstWeekdayOffset }).map((_, idx) => (
                  <div key={`blank-${idx}`} aria-hidden="true" />
                ))}

                {monthDays.map((d) => {
                  const isToday =
                    viewYear === todayRef.year &&
                    viewMonth === todayRef.month &&
                    d.day === todayRef.day;
                  const isSelected = d.day === safeSelectedDay;
                  const moonClass = d.isPurnima
                    ? "purnima"
                    : d.isAmavasya
                    ? "amavasya"
                    : d.paksha === "Shukla"
                    ? "shukla"
                    : "krishna";
                  const topFestival = d.festivals[0];

                  return (
                    <button
                      key={d.dateKey}
                      type="button"
                      className={`pc-day ${isToday ? "today" : ""} ${isSelected ? "selected" : ""}`}
                      onClick={() => setSelectedDay(d.day)}
                      aria-label={`${MONTH_NAMES[viewMonth]} ${d.day}, ${d.paksha} ${d.tithiName}`}
                      aria-pressed={isSelected}
                    >
                      <div className="pc-day-top">
                        <span className="pc-day-num">{d.day}</span>
                        <span className={`pc-moon-dot ${moonClass}`} title={`${d.paksha} Paksha • ${d.tithiName}`} />
                      </div>

                      <div>
                        <div className="pc-day-tithi">
                          {d.isEkadashi ? "★ " : ""}
                          {d.tithiDeva}
                        </div>
                        {topFestival && (
                          <div className="pc-day-fest-tag" title={topFestival.name}>
                            {topFestival.name}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", marginTop: "1rem", paddingTop: "0.85rem", borderTop: "1px solid var(--border-hairline)", fontSize: "0.75rem", color: "var(--text-muted)" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <span className="pc-moon-dot shukla" /> Shukla Paksha
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <span className="pc-moon-dot krishna" /> Krishna Paksha
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <span className="pc-moon-dot purnima" /> Purnima
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <span className="pc-moon-dot amavasya" /> Amavasya
              </span>
              <span>★ Ekadashi</span>
            </div>
          </section>

          <section className="ui-card">
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
              <div>
                <h2 className="ui-title" style={{ fontSize: "1.06rem" }}>
                  Festivals &amp; Vrats — {MONTH_NAMES[viewMonth]}
                </h2>
                <p style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                  Select any date to view timings
                </p>
              </div>

              <div className="ui-segmented">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "major", label: "Major" },
                    { id: "ekadashi", label: "Ekadashi" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`ui-seg-btn ${festFilter === tab.id ? "active" : ""}`}
                    onClick={() => setFestFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {monthObservances.length === 0 ? (
              <div style={{ padding: "1.1rem", borderRadius: "var(--radius-sm)", background: "var(--bg-subtle)", textAlign: "center", fontSize: "0.85rem", color: "var(--text-muted)" }}>
                {loadingMonth ? "Loading observances..." : `No observances match this filter in ${MONTH_NAMES[viewMonth]}.`}
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(235px, 1fr))", gap: "0.6rem" }}>
                {monthObservances.map((obs, i) => (
                  <button
                    key={`${obs.day}-${obs.title}-${i}`}
                    type="button"
                    onClick={() => setSelectedDay(obs.day)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      padding: "0.68rem 0.85rem",
                      borderRadius: "var(--radius-md)",
                      border: obs.day === safeSelectedDay ? "1.5px solid var(--obsidian)" : "1px solid var(--border-hairline)",
                      background: obs.day === safeSelectedDay ? "var(--lime-soft)" : "var(--bg-subtle)",
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <span
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "10px",
                        background: obs.day === safeSelectedDay ? "var(--obsidian)" : "var(--bg-surface)",
                        color: obs.day === safeSelectedDay ? "#fb923c" : "var(--text-primary)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 600,
                        fontSize: "0.9rem",
                        flexShrink: 0,
                      }}
                    >
                      {obs.day}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {obs.title}
                      </div>
                      <div className="deva-text" style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
                        {obs.subtitle}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* RIGHT INSPECTOR COLUMN */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="mn-emerald-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
              <div>
                <div style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.68)", fontWeight: 600 }}>
                  {formattedGregorian}
                </div>
                <div className="deva-text" style={{ fontSize: "1.02rem", fontWeight: 500, color: "#fb923c", marginTop: "0.15rem" }}>
                  {dayDetail ? `${dayDetail.varaDeva} • ${dayDetail.masaDeva}` : "Loading..."}
                </div>
              </div>

              {dayDetail && (
                <button
                  type="button"
                  className="ui-btn ui-btn-primary ui-btn-sm"
                  onClick={() => handleSpeak(dayDetail.speakSummaryDeva, "day-summary")}
                  title="Listen to today's Sanskrit Panchang summary"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                  <span>{playingTag === "day-summary" ? "Speaking" : "Listen"}</span>
                </button>
              )}
            </div>

            <div style={{ margin: "1.1rem 0" }}>
              <div className="deva-text" style={{ fontSize: "1.75rem", fontWeight: 500, color: "#ffffff", lineHeight: 1.25 }}>
                {dayDetail ? `${dayDetail.pakshaDeva} ${dayDetail.tithiDeva}` : "पञ्चाङ्गम्"}
              </div>
              <div style={{ fontSize: "0.86rem", color: "rgba(255,255,255,0.74)", marginTop: "0.2rem" }}>
                {dayDetail ? `${dayDetail.paksha} ${dayDetail.tithiName} (until ${dayDetail.tithiEnd})` : "Calculating..."}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem", fontSize: "0.74rem", color: "rgba(255,255,255,0.72)", borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "0.7rem" }}>
              <span>Vikram {dayDetail?.samvatVikram ?? "--"}</span>
              <span>Saka {dayDetail?.samvatShaka ?? "--"}</span>
              <span>{selectedCity.name.split(" ")[0]}</span>
            </div>
          </div>

          {dayDetail && (
            <>
              <div className="ui-card" style={{ padding: "1.2rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
                  <h2 className="ui-title" style={{ fontSize: "1.02rem" }}>Panchang Details</h2>
                  <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>At Sunrise</span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {[
                    { key: "tithi", label: "Tithi", deva: `${dayDetail.pakshaDeva} ${dayDetail.tithiDeva}`, sub: `${dayDetail.paksha} ${dayDetail.tithiName} • Ends ${dayDetail.tithiEnd}` },
                    { key: "vara", label: "Weekday", deva: dayDetail.varaDeva, sub: dayDetail.varaRoman },
                    { key: "nakshatra", label: "Nakshatra", deva: dayDetail.nakshatraDeva, sub: `${dayDetail.nakshatraName} (Pada ${dayDetail.nakshatraPada}) • Ends ${dayDetail.nakshatraEnd}` },
                    { key: "yoga", label: "Yoga", deva: dayDetail.yogaDeva, sub: `${dayDetail.yogaName} • Ends ${dayDetail.yogaEnd}` },
                    { key: "karana", label: "Karana", deva: dayDetail.karanaDeva, sub: dayDetail.karanaName },
                  ].map((row) => (
                    <div key={row.key} className="pc-limb-row">
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--accent)" }}>{row.label}</div>
                        <div className="deva-text" style={{ fontSize: "0.98rem", color: "var(--text-primary)" }}>
                          {row.deva}
                        </div>
                        <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>{row.sub}</div>
                      </div>
                      <button
                        type="button"
                        className="varna-audio-btn"
                        style={{ position: "static", width: "30px", height: "30px", flexShrink: 0 }}
                        title={`Hear ${row.deva}`}
                        aria-label={`Listen to ${row.deva}`}
                        onClick={() => handleSpeak(row.deva, row.key)}
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ui-card" style={{ padding: "1.2rem" }}>
                <h2 className="ui-title" style={{ fontSize: "1.02rem", marginBottom: "0.85rem" }}>
                  Sun, Moon &amp; Muhurta
                </h2>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "0.85rem" }}>
                  {[
                    { label: "Sunrise", val: dayDetail.sunrise },
                    { label: "Sunset", val: dayDetail.sunset },
                    { label: "Moonrise", val: dayDetail.moonrise },
                    { label: "Moonset", val: dayDetail.moonset },
                  ].map((t) => (
                    <div key={t.label} style={{ padding: "0.6rem 0.75rem", borderRadius: "12px", background: "var(--bg-subtle)" }}>
                      <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 500 }}>{t.label}</div>
                      <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text-primary)", marginTop: "0.1rem" }}>{t.val}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", fontSize: "0.8rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "0.52rem 0.75rem", borderRadius: "10px", background: "var(--success-bg)", color: "var(--success)" }}>
                    <span style={{ fontWeight: 600 }}>Brahma Muhurta</span>
                    <span>{dayDetail.brahmaMuhurta}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "0.52rem 0.75rem", borderRadius: "10px", background: "var(--success-bg)", color: "var(--success)" }}>
                    <span style={{ fontWeight: 600 }}>Abhijit Muhurta</span>
                    <span>{dayDetail.abhijitMuhurta}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "0.52rem 0.75rem", borderRadius: "10px", background: "var(--danger-bg)", color: "var(--danger)" }}>
                    <span style={{ fontWeight: 600 }}>Rahu Kalam</span>
                    <span>{dayDetail.rahuKalam}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "0.52rem 0.75rem", borderRadius: "10px", background: "var(--warning-bg)", color: "var(--warning)" }}>
                    <span style={{ fontWeight: 600 }}>Yamaganda</span>
                    <span>{dayDetail.yamaganda}</span>
                  </div>
                </div>

                <div style={{ marginTop: "0.85rem", paddingTop: "0.75rem", borderTop: "1px solid var(--border-hairline)", fontSize: "0.78rem", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                  <div><strong style={{ fontWeight: 600 }}>Moon Sign:</strong> {dayDetail.moonRashiLabel}</div>
                  <div><strong style={{ fontWeight: 600 }}>Sun Sign:</strong> {dayDetail.sunRashiLabel}</div>
                  <div><strong style={{ fontWeight: 600 }}>Ayana:</strong> {dayDetail.ayanaDeva}</div>
                </div>
              </div>

              {dayDetail.festivals.length > 0 && (
                <div className="ui-card" style={{ padding: "1.2rem" }}>
                  <h2 className="ui-title" style={{ fontSize: "1.02rem", marginBottom: "0.7rem" }}>
                    Observances Today
                  </h2>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                    {dayDetail.festivals.map((f, idx) => (
                      <div key={`${f.name}-${idx}`} className="sutra-banner" style={{ marginBottom: 0 }}>
                        <div className="sutra-title" style={{ textTransform: "uppercase" }}>{f.category}</div>
                        <div className="sutra-text">{f.name}</div>
                        {f.description && (
                          <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginTop: "0.2rem" }}>
                            {f.description}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
        </>
      )}
    </main>
  );
}
