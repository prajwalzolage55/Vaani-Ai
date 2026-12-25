"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SHIVA_SUTRAS, SPARSHA_VARGAS, VARNAMALA_DATA, type VarnaItem } from "@/data/varnamala";
import { speakSanskritText } from "@/lib/speech";
import { useToast } from "@/context/ToastContext";

type CategoryTab = "all" | "svara" | "sparsha" | "antahastha" | "shiva";

const STHANA_FILTERS = [
  { id: "all", label: "All Sites" },
  { id: "kanthya", label: "Throat" },
  { id: "talavya", label: "Palate" },
  { id: "murdhanya", label: "Roof" },
  { id: "dantya", label: "Teeth" },
  { id: "oshthya", label: "Lips" },
];

export default function VarnamalaExplorer() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<CategoryTab>("all");
  const [activeSthana, setActiveSthana] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedChar, setSelectedChar] = useState<VarnaItem | null>(null);
  const [playingSymbol, setPlayingSymbol] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const sym = params.get("symbol");
      if (sym) {
        const match = VARNAMALA_DATA.find((x) => x.symbol === sym);
        if (match) {
          const timer = setTimeout(() => setSelectedChar(match), 200);
          return () => clearTimeout(timer);
        }
      }
    }
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedChar(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleSpeak(text: string, tag: string) {
    setPlayingSymbol(tag);
    speakSanskritText(text, {
      onNoVoice: () =>
        showToast("Using default device speech voice (no Sanskrit/Hindi voice found).", "info"),
      onEnd: () => setPlayingSymbol(null),
    });
    setTimeout(() => setPlayingSymbol((cur) => (cur === tag ? null : cur)), 950);
  }

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VARNAMALA_DATA.filter((item) => {
      if (activeTab === "svara" && item.type !== "vowel") return false;
      if (activeTab === "sparsha" && !item.varga.includes("varga") && item.type !== "consonant") return false;
      if (
        activeTab === "antahastha" &&
        item.varga !== "antahastha" &&
        item.varga !== "ushma" &&
        item.varga !== "samyukta"
      ) {
        return false;
      }
      if (activeSthana !== "all" && !item.sthana.includes(activeSthana)) return false;
      if (q) {
        const matchesSym = item.symbol.includes(q);
        const matchesRom = item.roman.toLowerCase().includes(q);
        const matchesSth = item.sthana_name.toLowerCase().includes(q);
        if (!matchesSym && !matchesRom && !matchesSth) return false;
      }
      return true;
    });
  }, [activeTab, activeSthana, searchQuery]);

  const showMatrix = activeTab === "sparsha" && activeSthana === "all" && !searchQuery.trim();

  return (
    <section id="varnamala" className="ui-card" style={{ padding: "2rem" }}>
      <div style={{ marginBottom: "1.5rem" }}>
        <h2 className="ui-title" style={{ fontSize: "1.55rem", marginBottom: "0.3rem" }}>
          Sanskrit Alphabet
        </h2>
        <p className="ui-subtitle" style={{ fontSize: "0.9rem" }}>
          Tap any letter to inspect its vocal placement and Panini sutra, or listen to how it sounds.
        </p>
      </div>

      {/* Controls */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.85rem" }}>
          <div className="ui-segmented">
            {(
              [
                { id: "all", label: "All (46)" },
                { id: "svara", label: "Vowels" },
                { id: "sparsha", label: "5×5 Matrix" },
                { id: "antahastha", label: "Sibilants" },
                { id: "shiva", label: "Shiva Sutras" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`ui-seg-btn ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            id="varnamala-search"
            className="ui-input"
            style={{ width: "260px", maxWidth: "100%", minHeight: "38px" }}
            placeholder="Search (e.g. ka, ट, throat)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {activeTab !== "shiva" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
            <span style={{ fontSize: "0.76rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Articulation Site
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center" }}>
              {STHANA_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`ui-btn ui-btn-sm ${activeSthana === f.id ? "ui-btn-dark" : "ui-btn-secondary"}`}
                  onClick={() => setActiveSthana(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div id="varna-dynamic-grid">
        {activeTab === "shiva" ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: "0.75rem" }}>
            {SHIVA_SUTRAS.map((s) => (
              <div
                key={s.num}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                  padding: "0.9rem 1rem",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-hairline)",
                  background: "var(--bg-subtle)",
                }}
              >
                <div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--accent)" }}>Sutra {s.num}</div>
                  <div className="deva-text" style={{ fontSize: "1.1rem", fontWeight: 500 }}>{s.sutra}</div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{s.desc}</div>
                </div>
                <button
                  type="button"
                  className={`varna-audio-btn ${playingSymbol === `sutra-${s.num}` ? "playing" : ""}`}
                  style={{ position: "static", flexShrink: 0, width: "30px", height: "30px", opacity: 1 }}
                  aria-label={`Pronounce sutra ${s.num}`}
                  onClick={() => handleSpeak(s.sutra.replace(/\s+/g, " "), `sutra-${s.num}`)}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        ) : showMatrix ? (
          <div className="varga-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  <th>Varga (Class)</th>
                  <th>Unaspirated</th>
                  <th>Aspirated</th>
                  <th>Voiced</th>
                  <th>Asp. Voiced</th>
                  <th>Nasal</th>
                </tr>
              </thead>
              <tbody>
                {SPARSHA_VARGAS.map((v) => (
                  <tr key={v.name}>
                    <td>
                      <strong>{v.name}</strong>
                      <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>{v.sthana}</div>
                    </td>
                    {v.items.map((sym) => {
                      const item = VARNAMALA_DATA.find((x) => x.symbol === sym);
                      if (!item) return <td key={sym}>{sym}</td>;
                      return (
                        <td key={sym} style={{ textAlign: "center" }}>
                          <button
                            type="button"
                            onClick={() => setSelectedChar(item)}
                            style={{
                              border: "1px solid var(--border-hairline)",
                              background: "var(--bg-subtle)",
                              borderRadius: "10px",
                              padding: "0.45rem 0.75rem",
                              cursor: "pointer",
                              minWidth: "56px",
                            }}
                          >
                            <div className="deva-text" style={{ fontSize: "1.42rem", fontWeight: 500, color: "var(--text-primary)" }}>
                              {item.symbol}
                            </div>
                            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{item.roman}</div>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : filteredItems.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2.5rem 1rem", color: "var(--text-muted)" }}>
            No matching letters found. Clear your search or switch filter tabs.
          </div>
        ) : (
          <div className="varna-grid">
            {filteredItems.map((item) => (
              <div
                key={item.symbol}
                className="varna-tile"
                data-sthana={item.sthana}
                onClick={() => setSelectedChar(item)}
              >
                <button
                  type="button"
                  className={`varna-audio-btn ${playingSymbol === item.symbol ? "playing" : ""}`}
                  title={`Pronounce ${item.symbol}`}
                  aria-label={`Listen to ${item.symbol}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSpeak(item.symbol, item.symbol);
                  }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  </svg>
                </button>
                <div className="varna-char deva-text">{item.symbol}</div>
                <div className="varna-roman">{item.roman}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Inspector Modal */}
      {selectedChar && (
        <div
          id="phonetic-modal-overlay"
          className="ui-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedChar(null);
          }}
        >
          <div className="ui-modal-card">
            <button
              type="button"
              id="modal-close-btn"
              className="ui-modal-close"
              aria-label="Close dialog"
              onClick={() => setSelectedChar(null)}
            >
              ×
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "1.1rem", marginBottom: "1.25rem" }}>
              <div
                id="modal-char-hero"
                className="deva-text"
                style={{
                  width: "72px",
                  height: "72px",
                  borderRadius: "16px",
                  background: "var(--accent-soft)",
                  color: "var(--accent)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "2.5rem",
                  fontWeight: 500,
                }}
              >
                {selectedChar.symbol}
              </div>
              <div>
                <h3 id="modal-char-title" className="ui-title" style={{ fontSize: "1.35rem" }}>
                  {selectedChar.symbol} · {selectedChar.roman}
                </h3>
                <div id="modal-char-roman" style={{ fontSize: "0.86rem", color: "var(--text-secondary)", marginTop: "0.15rem" }}>
                  {selectedChar.sthana_name}
                </div>
              </div>
            </div>

            <div className="sutra-banner">
              <div className="sutra-title">Panini Phonetic Sutra</div>
              <div id="modal-sutra-text" className="sutra-text deva-text">
                {selectedChar.sutra || "पाणिनि सूत्रम्"}
              </div>
            </div>

            <div style={{ fontSize: "0.86rem", color: "var(--text-secondary)", marginBottom: "0.65rem" }}>
              <strong style={{ color: "var(--text-primary)", fontWeight: 600 }}>Effort:</strong>{" "}
              {selectedChar.mahaprana ? "Mahaprana (Aspirated)" : "Alpaprana (Unaspirated)"} •{" "}
              {selectedChar.ghosha ? "Ghosha (Voiced)" : "Aghosha (Unvoiced)"}
            </div>

            <div style={{ fontSize: "0.88rem", color: "var(--text-secondary)", lineHeight: 1.55, marginBottom: "1.4rem" }}>
              <strong style={{ color: "var(--text-primary)", fontWeight: 600 }}>Placement:</strong> {selectedChar.tip}
            </div>

            <div style={{ display: "flex", gap: "0.7rem", flexWrap: "wrap" }}>
              <button
                type="button"
                id="modal-audio-btn"
                className="ui-btn ui-btn-secondary"
                style={{ flex: 1 }}
                onClick={() => handleSpeak(selectedChar.symbol, "modal")}
              >
                Listen Sound
              </button>
              <Link
                href={`/practice?symbol=${encodeURIComponent(selectedChar.symbol)}`}
                id="modal-practice-btn"
                className="ui-btn ui-btn-primary"
                style={{ flex: 1.4 }}
              >
                Practice This Sound →
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
