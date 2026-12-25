"use client";

import React, { useState } from "react";
import { PANCHANG_CITIES } from "@/lib/panchang";
import type { JanmaPanchangResult } from "@/lib/jyotish";

function format12Hour(time24: string): string {
  const m = /^(\d{2}):(\d{2})$/.exec(time24.trim());
  if (!m) return time24;
  const h24 = Number(m[1]);
  const mins = m[2];
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mins} ${period}`;
}

export default function JanmaPanchangCard() {
  const [name, setName] = useState("");
  const [gender, setGender] = useState<"" | "male" | "female" | "other">("");
  const [birthDate, setBirthDate] = useState("2000-01-01");
  const [birthHour12, setBirthHour12] = useState("9");
  const [birthMinute, setBirthMinute] = useState("30");
  const [birthPeriod, setBirthPeriod] = useState<"AM" | "PM">("AM");
  const [unknownTime, setUnknownTime] = useState(false);
  const [cityId, setCityId] = useState("mumbai");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<JanmaPanchangResult | null>(null);

  function to24HourTime(): string {
    const h12 = Math.max(1, Math.min(12, Number(birthHour12) || 12));
    const m = Math.max(0, Math.min(59, Number(birthMinute) || 0));
    let h24 = h12 % 12;
    if (birthPeriod === "PM") h24 += 12;
    return `${String(h24).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const params = new URLSearchParams({
        date: birthDate,
        time: unknownTime ? "12:00" : to24HourTime(),
        unknownTime: String(unknownTime),
        city: cityId,
      });
      if (name.trim()) params.set("name", name.trim());
      if (gender) params.set("gender", gender);

      const res = await fetch(`/api/janma?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Could not calculate Janma Panchang.");
      }
      setResult(json.data as JanmaPanchangResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Calculation failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="jp-stack">
      {/* Input Form Card */}
      <section className="ui-card jp-form-card">
        <div className="jp-form-head">
          <div>
            <div className="jp-eyebrow">Sidereal Astronomy · Lahiri Ayanamsa</div>
            <h2 className="ui-title" style={{ fontSize: "1.32rem", marginBottom: "0.28rem" }}>
              Birth Profile (Janma Panchang)
            </h2>
            <p className="ui-subtitle" style={{ fontSize: "0.87rem", maxWidth: "60ch" }}>
              Compute your exact <strong>Janma Rashi</strong>, <strong>Nakshatra</strong>,{" "}
              <strong>Pada</strong>, <strong>Gana</strong>, <strong>Nadi</strong>,{" "}
              <strong>Yoni</strong>, and classical Avakahada Chakra from planetary positions at birth.
            </p>
          </div>
          <span
            className="jp-pill-status"
            style={{
              background: "var(--accent-soft)",
              color: "var(--accent)",
              border: "1px solid var(--accent-border)",
            }}
          >
            100% Deterministic Math
          </span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="jp-form-grid">
            <div className="jp-field">
              <label htmlFor="janma-name" className="jp-field-label">
                Full or First Name <span className="jp-field-optional">(optional)</span>
              </label>
              <input
                id="janma-name"
                name="name"
                type="text"
                placeholder="e.g. Aarav or आरव"
                className="ui-input"
                value={name}
                maxLength={80}
                onChange={(e) => setName(e.target.value)}
              />
              <span className="jp-field-hint">
                Used only to compare your approximate Naam Rashi with your true birth sign.
              </span>
            </div>

            <div className="jp-field">
              <label htmlFor="janma-gender" className="jp-field-label">
                Gender <span className="jp-field-optional">(optional)</span>
              </label>
              <select
                id="janma-gender"
                name="gender"
                className="ui-select"
                value={gender}
                onChange={(e) => setGender(e.target.value as "" | "male" | "female" | "other")}
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <span className="jp-field-hint">
                Included in your birth profile summary.
              </span>
            </div>

            <div className="jp-field">
              <label htmlFor="janma-date" className="jp-field-label">
                Birth Date
              </label>
              <input
                id="janma-date"
                name="birthDate"
                type="date"
                required
                min="1900-01-01"
                max="2100-12-31"
                className="ui-input"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
              />
            </div>

            <div className="jp-field">
              <label htmlFor="janma-hour" className="jp-field-label">
                Birth Time (Local · AM / PM)
              </label>
              <div className="jp-time-row" style={{ opacity: unknownTime ? 0.5 : 1 }}>
                <select
                  id="janma-hour"
                  name="birthHour"
                  aria-label="Birth hour"
                  disabled={unknownTime}
                  className="ui-select"
                  value={birthHour12}
                  onChange={(e) => setBirthHour12(e.target.value)}
                >
                  {Array.from({ length: 12 }, (_, i) => String(i + 1)).map((h) => (
                    <option key={h} value={h}>
                      {h.padStart(2, "0")} hr
                    </option>
                  ))}
                </select>

                <select
                  id="janma-minute"
                  name="birthMinute"
                  aria-label="Birth minute"
                  disabled={unknownTime}
                  className="ui-select"
                  value={birthMinute}
                  onChange={(e) => setBirthMinute(e.target.value)}
                >
                  {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")).map((min) => (
                    <option key={min} value={min}>
                      {min} min
                    </option>
                  ))}
                </select>

                <div className="jp-ampm-group" role="group" aria-label="AM or PM">
                  <button
                    type="button"
                    id="btn-birth-am"
                    disabled={unknownTime}
                    className={`jp-ampm-btn ${birthPeriod === "AM" ? "active" : ""}`}
                    onClick={() => setBirthPeriod("AM")}
                  >
                    AM
                  </button>
                  <button
                    type="button"
                    id="btn-birth-pm"
                    disabled={unknownTime}
                    className={`jp-ampm-btn ${birthPeriod === "PM" ? "active" : ""}`}
                    onClick={() => setBirthPeriod("PM")}
                  >
                    PM
                  </button>
                </div>
              </div>
            </div>

            <div className="jp-field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="janma-city" className="jp-field-label">
                Birth City / Timezone
              </label>
              <select
                id="janma-city"
                name="cityId"
                className="ui-select"
                value={cityId}
                onChange={(e) => setCityId(e.target.value)}
              >
                {PANCHANG_CITIES.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name} ({city.tzLabel})
                  </option>
                ))}
              </select>
              <span className="jp-field-hint">
                Choose the nearest city to match your local birth timezone and coordinates.
              </span>
            </div>
          </div>

          <div className="jp-form-actions">
            <label htmlFor="janma-unknown-time" className="jp-checkbox-label">
              <input
                id="janma-unknown-time"
                name="unknownTime"
                type="checkbox"
                checked={unknownTime}
                onChange={(e) => setUnknownTime(e.target.checked)}
              />
              <span>I don&apos;t know my exact birth time</span>
            </label>

            <button
              type="submit"
              id="btn-calculate-janma"
              className="ui-btn ui-btn-primary jp-submit-btn"
              disabled={loading}
            >
              {loading ? "Calculating Chart…" : "Calculate Janma Panchang"}
            </button>
          </div>
        </form>

        {error && (
          <div className="ui-alert ui-alert-error" style={{ marginTop: "1rem" }}>
            {error}
          </div>
        )}
      </section>

      {/* Calm Empty-State Preview before first calculation */}
      {!result && (
        <div className="jp-preview-grid" aria-label="What this calculator provides">
          <div className="jp-preview-card">
            <div className="jp-preview-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 3a9 9 0 0 0 0 18 6 6 0 0 1 0-12 3 3 0 0 1 0-6Z" />
              </svg>
            </div>
            <div className="jp-preview-title">Exact Astronomical Positions</div>
            <div className="jp-preview-desc">
              Uses real sidereal planetary ephemeris (Lahiri Ayanamsa) to determine your Moon Sign,
              Sun Sign, Nakshatra, Pada, and Lagna.
            </div>
          </div>

          <div className="jp-preview-card">
            <div className="jp-preview-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="4" />
                <path d="M3 9h18M9 21V9" />
              </svg>
            </div>
            <div className="jp-preview-title">Classical Avakahada Chakra</div>
            <div className="jp-preview-desc">
              Displays traditional attributes — Gana, Nadi, Yoni, Varna, Vashya, Tatva, Rashi &amp;
              Nakshatra Lords, plus naming syllables (Aksharas).
            </div>
          </div>

          <div className="jp-preview-card">
            <div className="jp-preview-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </div>
            <div className="jp-preview-title">Honest Lineage Transparency</div>
            <div className="jp-preview-desc">
              We never guess family heritage. Kul (Kuldevi / Kuldevta) and Gotra come strictly from
              ancestral tradition and cannot be computed from a date.
            </div>
          </div>
        </div>
      )}

      {/* Results View */}
      {result && (
        <div className="jp-stack">
          {/* Exact-time warning banner */}
          {result.exactTimeNote && (
            <div className="jp-warning-banner" role="status">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                style={{ flexShrink: 0, marginTop: "0.1rem" }}
              >
                <path d="M12 9v4M12 17h.01" />
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
              </svg>
              <div>
                <strong>Estimated Noon Calculation:</strong> {result.exactTimeNote}
              </div>
            </div>
          )}

          {/* Deep Obsidian + Terracotta Hero Card */}
          <div className="mn-emerald-card jp-hero-card">
            <div className="jp-hero-top">
              <div>
                <div className="jp-hero-meta">
                  {result.input.name ? `${result.input.name} · ` : ""}
                  {result.input.gender ? `${result.input.gender} · ` : ""}
                  {result.input.date} ·{" "}
                  {result.input.hasExactTime ? format12Hour(result.input.time) : result.input.time} ·{" "}
                  {result.input.cityName} ({result.input.tzLabel})
                </div>
                <div className="deva-text jp-hero-heading">
                  {result.moonRashi.deva} राशि · {result.nakshatra.deva} (पाद {result.nakshatra.pada})
                </div>
                <div className="jp-hero-sub">
                  Janma Rashi: <strong>{result.moonRashi.sanskrit} ({result.moonRashi.english})</strong>
                  {" • "}
                  Nakshatra: <strong>{result.nakshatra.name} Pada {result.nakshatra.pada}</strong>
                </div>
              </div>

              <div className="jp-syllable-badge">
                <div className="jp-syllable-label">Naming Syllable</div>
                <div className="deva-text jp-syllable-val">
                  {result.nakshatra.recommendedSyllableDeva}
                </div>
                <div className="jp-syllable-sub">
                  &ldquo;{result.nakshatra.recommendedSyllable}&rdquo; · Pada {result.nakshatra.pada}
                </div>
              </div>
            </div>

            <div className="jp-hero-footer">
              <span className="jp-hero-chip">
                Sun Sign: <strong>{result.sunRashi.sanskrit} ({result.sunRashi.english})</strong>
              </span>
              {result.lagna ? (
                <span className="jp-hero-chip">
                  Lagna (Ascendant):{" "}
                  <strong>
                    {result.lagna.rashi.sanskrit} ({result.lagna.rashi.english}) {result.lagna.degrees}°
                  </strong>
                </span>
              ) : (
                <span className="jp-hero-chip">
                  Lagna: <strong>Requires exact birth time</strong>
                </span>
              )}
              <span className="jp-hero-chip">
                Ayanamsa: <strong>{result.panchang.ayanamsaDegrees}° (Lahiri)</strong>
              </span>
            </div>
          </div>

          {/* 4-Card Quick Attributes Strip */}
          <div className="jp-kpi-strip">
            <div className="jp-kpi-tile">
              <span className="jp-kpi-label">Gana</span>
              <span className="jp-kpi-value">{result.nakshatra.gana}</span>
              <span className="jp-kpi-sub">Temperament</span>
            </div>
            <div className="jp-kpi-tile">
              <span className="jp-kpi-label">Nadi</span>
              <span className="jp-kpi-value">{result.nakshatra.nadi}</span>
              <span className="jp-kpi-sub">Constitutional Type</span>
            </div>
            <div className="jp-kpi-tile">
              <span className="jp-kpi-label">Yoni</span>
              <span className="jp-kpi-value">{result.nakshatra.yoni}</span>
              <span className="jp-kpi-sub">Traditional Symbol</span>
            </div>
            <div className="jp-kpi-tile">
              <span className="jp-kpi-label">Rashi Lord</span>
              <span className="jp-kpi-value">{result.moonRashi.lord}</span>
              <span className="jp-kpi-sub">Ruler of {result.moonRashi.sanskrit}</span>
            </div>
          </div>

          {/* Two-Column Structured Details */}
          <div className="jp-detail-grid">
            {/* Avakahada Chakra Table */}
            <section className="ui-card" style={{ padding: "1.35rem" }}>
              <div style={{ marginBottom: "0.95rem" }}>
                <h3 className="ui-title" style={{ fontSize: "1.08rem" }}>
                  Avakahada Chakra
                </h3>
                <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.15rem" }}>
                  Classical attributes derived from your Janma Rashi &amp; Nakshatra
                </p>
              </div>

              <div className="jp-avakahada-list">
                {[
                  { key: "Varna", val: result.moonRashi.varna },
                  { key: "Vashya", val: result.moonRashi.vashya },
                  { key: "Tatva (Element)", val: result.moonRashi.tatva },
                  { key: "Rashi Symbol", val: result.moonRashi.symbol },
                  { key: "Nakshatra Lord", val: result.nakshatra.lord },
                  { key: "Nakshatra Deity", val: result.nakshatra.deity },
                  { key: "Nakshatra Symbol", val: result.nakshatra.symbol },
                  { key: "All 4 Pada Syllables", val: result.nakshatra.allPadas.join(" · ") },
                ].map((row) => (
                  <div key={row.key} className="jp-avakahada-row">
                    <span className="jp-avakahada-key">{row.key}</span>
                    <span className="jp-avakahada-val">{row.val}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Birth Panchang (5 Limbs) */}
            <section className="ui-card" style={{ padding: "1.35rem" }}>
              <div style={{ marginBottom: "0.95rem" }}>
                <h3 className="ui-title" style={{ fontSize: "1.08rem" }}>
                  Birth Panchang (5 Limbs)
                </h3>
                <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.15rem" }}>
                  Vikram Samvat {result.panchang.samvatVikram} • Saka {result.panchang.samvatShaka} ({result.panchang.samvatsara})
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.52rem" }}>
                {[
                  {
                    label: "Tithi",
                    deva: `${result.panchang.pakshaDeva} ${result.panchang.tithiDeva}`,
                    sub: `${result.panchang.paksha} ${result.panchang.tithi}`,
                  },
                  {
                    label: "Vara (Weekday)",
                    deva: result.panchang.varaDeva,
                    sub: result.panchang.varaRoman,
                  },
                  {
                    label: "Nakshatra",
                    deva: `${result.nakshatra.deva} (पाद ${result.nakshatra.pada})`,
                    sub: `${result.nakshatra.name} · Pada ${result.nakshatra.pada} of 4`,
                  },
                  {
                    label: "Yoga",
                    deva: result.panchang.yogaDeva,
                    sub: result.panchang.yoga,
                  },
                  {
                    label: "Karana",
                    deva: result.panchang.karanaDeva,
                    sub: result.panchang.karana,
                  },
                ].map((row) => (
                  <div key={row.label} className="pc-limb-row">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.03em" }}>
                        {row.label}
                      </div>
                      <div className="deva-text" style={{ fontSize: "0.98rem", color: "var(--text-primary)" }}>
                        {row.deva}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{row.sub}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="jp-panchang-footer">
                <span>
                  <strong>Masa:</strong> {result.panchang.masa} ({result.panchang.masaDeva})
                </span>
                <span>
                  <strong>Ritu:</strong> {result.panchang.ritu}
                </span>
                <span>
                  <strong>Ayana:</strong> {result.panchang.ayana}
                </span>
              </div>
            </section>
          </div>

          {/* Vimshottari Dasha Balance */}
          {result.vimshottariStart && (
            <section className="ui-card jp-dasha-bar">
              <div>
                <div className="jp-eyebrow" style={{ marginBottom: "0.18rem" }}>
                  Vimshottari Mahadasha at Birth
                </div>
                <div style={{ fontSize: "0.96rem", fontWeight: 600, color: "var(--text-primary)" }}>
                  Starting Lord: {result.vimshottariStart.planet}
                </div>
              </div>
              {result.vimshottariStart.balance && (
                <span
                  className="jp-pill-status"
                  style={{
                    background: "var(--bg-muted)",
                    color: "var(--text-primary)",
                  }}
                >
                  Balance: {result.vimshottariStart.balance}
                </span>
              )}
            </section>
          )}

          {/* Naam Rashi Comparison */}
          {result.naamRashi && (
            <section className="ui-card" style={{ padding: "1.2rem 1.35rem" }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                }}
              >
                <div>
                  <div className="jp-eyebrow" style={{ marginBottom: "0.18rem" }}>
                    Name-Based Sign (Naam Rashi · Fallback Only)
                  </div>
                  <div style={{ fontSize: "0.98rem", fontWeight: 600, color: "var(--text-primary)" }}>
                    Starting syllable &ldquo;{result.naamRashi.matchedSyllable}&rdquo; →{" "}
                    {result.naamRashi.rashi.sanskrit} ({result.naamRashi.rashi.english}){" "}
                    <span className="deva-text" style={{ fontWeight: 400, color: "var(--text-secondary)" }}>
                      {result.naamRashi.rashi.deva}
                    </span>
                  </div>
                </div>
                <span
                  className="jp-pill-status"
                  style={{
                    background: result.naamMatchesJanma ? "var(--success-bg)" : "var(--bg-muted)",
                    color: result.naamMatchesJanma ? "var(--success)" : "var(--text-secondary)",
                    border: result.naamMatchesJanma
                      ? "1px solid var(--success-border)"
                      : "1px solid var(--border-hairline)",
                  }}
                >
                  {result.naamMatchesJanma
                    ? "Matches Janma Rashi"
                    : "Differs from Janma Rashi"}
                </span>
              </div>
              <p style={{ fontSize: "0.79rem", color: "var(--text-muted)", marginTop: "0.5rem", lineHeight: 1.5 }}>
                Your actual birth sign (<strong>{result.moonRashi.sanskrit}</strong>) comes from the
                Moon&apos;s astronomical position at birth. Naam Rashi only matches if you were named
                using your birth Nakshatra syllable.
              </p>
            </section>
          )}

        </div>
      )}
    </div>
  );
}
