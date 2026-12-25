"use client";

import React, { useState } from "react";
import { PANCHANG_CITIES } from "@/lib/panchang";
import type { JanmaPanchangResult } from "@/lib/jyotish";

export default function JanmaPanchangCard() {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("2000-01-01");
  const [birthTime, setBirthTime] = useState("09:30");
  const [unknownTime, setUnknownTime] = useState(false);
  const [cityId, setCityId] = useState("mumbai");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<JanmaPanchangResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const params = new URLSearchParams({
        date: birthDate,
        time: unknownTime ? "12:00" : birthTime,
        unknownTime: String(unknownTime),
        city: cityId,
      });
      if (name.trim()) params.set("name", name.trim());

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
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Input Form Card */}
      <section className="ui-card" style={{ padding: "1.4rem" }}>
        <div style={{ marginBottom: "1.1rem" }}>
          <div
            style={{
              fontSize: "0.72rem",
              fontWeight: 600,
              color: "var(--accent)",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: "0.2rem",
            }}
          >
            Sidereal Astronomy · Lahiri Ayanamsa
          </div>
          <h2 className="ui-title" style={{ fontSize: "1.3rem", marginBottom: "0.25rem" }}>
            Birth Profile (Janma Panchang)
          </h2>
          <p className="ui-subtitle" style={{ fontSize: "0.86rem", maxWidth: "62ch" }}>
            Enter your birth date, time, and nearest city to compute your exact{" "}
            <strong>Janma Rashi</strong>, <strong>Nakshatra</strong>, <strong>Pada</strong>,{" "}
            <strong>Gana</strong>, <strong>Nadi</strong>, <strong>Yoni</strong>, and classical
            Avakahada Chakra — computed deterministically from planetary positions.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "0.9rem",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
              <label
                htmlFor="janma-name"
                style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-secondary)" }}
              >
                Full or First Name <span style={{ fontWeight: 400, color: "var(--text-muted)" }}>(optional)</span>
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
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
              <label
                htmlFor="janma-date"
                style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-secondary)" }}
              >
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

            <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
              <label
                htmlFor="janma-time"
                style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-secondary)" }}
              >
                Birth Time (Local)
              </label>
              <input
                id="janma-time"
                name="birthTime"
                type="time"
                disabled={unknownTime}
                required={!unknownTime}
                className="ui-input"
                style={{ opacity: unknownTime ? 0.5 : 1 }}
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
              <label
                htmlFor="janma-city"
                style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text-secondary)" }}
              >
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
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.85rem",
              paddingTop: "0.25rem",
            }}
          >
            <label
              htmlFor="janma-unknown-time"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.84rem",
                color: "var(--text-secondary)",
                cursor: "pointer",
              }}
            >
              <input
                id="janma-unknown-time"
                name="unknownTime"
                type="checkbox"
                checked={unknownTime}
                onChange={(e) => setUnknownTime(e.target.checked)}
                style={{ width: "16px", height: "16px", accentColor: "var(--accent)" }}
              />
              I don&apos;t know my exact birth time
            </label>

            <button
              type="submit"
              id="btn-calculate-janma"
              className="ui-btn ui-btn-primary"
              disabled={loading}
              style={{ minWidth: "200px" }}
            >
              {loading ? "Calculating…" : "Calculate Janma Panchang"}
            </button>
          </div>
        </form>

        {error && (
          <div className="ui-alert ui-alert-error" style={{ marginTop: "1rem" }}>
            {error}
          </div>
        )}
      </section>

      {/* Results View */}
      {result && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.15rem" }}>
          {/* Exact-time warning banner if unknown */}
          {result.exactTimeNote && (
            <div
              className="ui-card"
              style={{
                padding: "0.85rem 1.1rem",
                background: "var(--warning-bg)",
                borderColor: "rgba(180, 83, 9, 0.25)",
                color: "var(--warning)",
                fontSize: "0.84rem",
                lineHeight: 1.5,
              }}
            >
              <strong>Note on Birth Time:</strong> {result.exactTimeNote}
            </div>
          )}

          {/* Hero Summary Card */}
          <div className="ui-hero-dark" style={{ padding: "1.45rem" }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "1rem",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "0.72rem",
                    fontWeight: 600,
                    color: "rgba(255,255,255,0.68)",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    marginBottom: "0.3rem",
                  }}
                >
                  {result.input.name ? `${result.input.name} · ` : ""}
                  {result.input.date} · {result.input.time} · {result.input.cityName}
                </div>
                <div
                  className="deva-text"
                  style={{
                    fontSize: "clamp(1.65rem, 3.2vw, 2.25rem)",
                    fontWeight: 500,
                    color: "#ffffff",
                    lineHeight: 1.2,
                  }}
                >
                  {result.moonRashi.deva} राशि · {result.nakshatra.deva} (पाद {result.nakshatra.pada})
                </div>
                <div style={{ fontSize: "0.94rem", color: "rgba(255,255,255,0.82)", marginTop: "0.3rem" }}>
                  Janma Rashi: <strong>{result.moonRashi.sanskrit} ({result.moonRashi.english})</strong>
                  {" • "}
                  Nakshatra: <strong>{result.nakshatra.name} Pada {result.nakshatra.pada}</strong>
                </div>
              </div>

              <div
                style={{
                  padding: "0.7rem 1rem",
                  borderRadius: "14px",
                  background: "rgba(255,255,255,0.09)",
                  border: "1px solid rgba(255,255,255,0.14)",
                  textAlign: "center",
                  minWidth: "130px",
                }}
              >
                <div style={{ fontSize: "0.68rem", color: "rgba(255,255,255,0.66)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Naming Syllable
                </div>
                <div className="deva-text" style={{ fontSize: "1.45rem", fontWeight: 600, color: "#fdba74", marginTop: "0.1rem" }}>
                  {result.nakshatra.recommendedSyllableDeva} ({result.nakshatra.recommendedSyllable})
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "1.25rem",
                marginTop: "1.1rem",
                paddingTop: "0.85rem",
                borderTop: "1px solid rgba(255,255,255,0.12)",
                fontSize: "0.8rem",
                color: "rgba(255,255,255,0.78)",
              }}
            >
              <span>Sun Sign: <strong>{result.sunRashi.sanskrit} ({result.sunRashi.english})</strong></span>
              {result.lagna ? (
                <span>
                  Lagna (Ascendant): <strong>{result.lagna.rashi.sanskrit} ({result.lagna.rashi.english}) {result.lagna.degrees}°</strong>
                </span>
              ) : (
                <span>Lagna: <strong>Requires exact birth time</strong></span>
              )}
              <span>Ayanamsa: <strong>{result.panchang.ayanamsaDegrees}° (Lahiri)</strong></span>
            </div>
          </div>

          {/* Two-Column Details */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "1.15rem",
            }}
          >
            {/* Avakahada Chakra */}
            <section className="ui-card" style={{ padding: "1.25rem" }}>
              <h3 className="ui-title" style={{ fontSize: "1.08rem", marginBottom: "0.2rem" }}>
                Avakahada Chakra (Classical Attributes)
              </h3>
              <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "0.9rem" }}>
                Derived deterministically from your Janma Rashi &amp; Nakshatra
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  gap: "0.55rem",
                }}
              >
                {[
                  { label: "Gana (Temperament)", value: result.nakshatra.gana },
                  { label: "Nadi", value: result.nakshatra.nadi },
                  { label: "Yoni (Symbol)", value: result.nakshatra.yoni },
                  { label: "Varna", value: result.moonRashi.varna },
                  { label: "Vashya", value: result.moonRashi.vashya },
                  { label: "Tatva (Element)", value: result.moonRashi.tatva },
                  { label: "Rashi Lord", value: result.moonRashi.lord },
                  { label: "Nakshatra Lord", value: result.nakshatra.lord },
                  { label: "Nakshatra Deity", value: result.nakshatra.deity },
                  { label: "Nakshatra Symbol", value: result.nakshatra.symbol },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      padding: "0.65rem 0.78rem",
                      borderRadius: "12px",
                      background: "var(--bg-subtle)",
                    }}
                  >
                    <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 500 }}>
                      {item.label}
                    </div>
                    <div
                      style={{
                        fontSize: "0.88rem",
                        fontWeight: 600,
                        color: "var(--text-primary)",
                        marginTop: "0.12rem",
                      }}
                    >
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Birth Panchang (5 Limbs) */}
            <section className="ui-card" style={{ padding: "1.25rem" }}>
              <h3 className="ui-title" style={{ fontSize: "1.08rem", marginBottom: "0.2rem" }}>
                Birth Panchang (5 Limbs)
              </h3>
              <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "0.9rem" }}>
                Vikram Samvat {result.panchang.samvatVikram} • Saka {result.panchang.samvatShaka} ({result.panchang.samvatsara})
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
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
                    sub: `${result.nakshatra.name} · All Padas: ${result.nakshatra.allPadas.join(", ")}`,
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
                      <div style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--accent)" }}>
                        {row.label}
                      </div>
                      <div className="deva-text" style={{ fontSize: "0.96rem", color: "var(--text-primary)" }}>
                        {row.deva}
                      </div>
                      <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>{row.sub}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: "0.85rem",
                  paddingTop: "0.7rem",
                  borderTop: "1px solid var(--border-hairline)",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.75rem 1.25rem",
                  fontSize: "0.78rem",
                  color: "var(--text-secondary)",
                }}
              >
                <span><strong>Masa:</strong> {result.panchang.masa} ({result.panchang.masaDeva})</span>
                <span><strong>Ritu:</strong> {result.panchang.ritu}</span>
                <span><strong>Ayana:</strong> {result.panchang.ayana}</span>
              </div>
            </section>
          </div>

          {/* Naam Rashi Comparison (only when name provided) */}
          {result.naamRashi && (
            <section className="ui-card" style={{ padding: "1.15rem 1.25rem" }}>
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
                  <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    Name-Based Sign (Naam Rashi — Fallback Only)
                  </div>
                  <div style={{ fontSize: "0.96rem", fontWeight: 600, color: "var(--text-primary)", marginTop: "0.18rem" }}>
                    Starting syllable &ldquo;{result.naamRashi.matchedSyllable}&rdquo; →{" "}
                    {result.naamRashi.rashi.sanskrit} ({result.naamRashi.rashi.english}){" "}
                    <span className="deva-text" style={{ fontWeight: 400, color: "var(--text-secondary)" }}>
                      {result.naamRashi.rashi.deva}
                    </span>
                  </div>
                </div>
                <span
                  style={{
                    fontSize: "0.76rem",
                    fontWeight: 600,
                    padding: "0.3rem 0.7rem",
                    borderRadius: "999px",
                    background: result.naamMatchesJanma ? "var(--success-bg)" : "var(--bg-subtle)",
                    color: result.naamMatchesJanma ? "var(--success)" : "var(--text-secondary)",
                  }}
                >
                  {result.naamMatchesJanma
                    ? "Matches your Janma Rashi"
                    : "Differs from your Janma Rashi (traditional)"}
                </span>
              </div>
              <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.45rem", lineHeight: 1.45 }}>
                Your actual birth sign (<strong>{result.moonRashi.sanskrit}</strong>) is determined by the Moon&apos;s
                position at birth. Naam Rashi only matches if your parents named you using your birth Nakshatra syllable.
              </p>
            </section>
          )}

          {/* Honest Kul & Gotra Notice */}
          <section
            className="ui-card"
            style={{
              padding: "1.1rem 1.25rem",
              background: "var(--bg-subtle)",
              borderStyle: "dashed",
            }}
          >
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.25rem" }}>
              About Kul (Kuldevi / Kuldevta) &amp; Gotra
            </div>
            <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.55, margin: 0 }}>
              {result.kulGotraNote}
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
