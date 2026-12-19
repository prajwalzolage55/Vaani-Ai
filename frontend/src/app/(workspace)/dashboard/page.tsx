"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { VaaniApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import AccuracyChart from "@/components/AccuracyChart";
import type {
  AttemptRecord,
  GrowthSummary,
  PhoneticError,
  ProgressData,
  ProgressResponse,
  WeakVargaInfo,
} from "@/types/vaani";

const VARGA_LABELS: Record<string, string> = {
  svara: "Svara · Vowels",
  kanthya: "Kanthya · Throat",
  talavya: "Talavya · Palate",
  murdhanya: "Murdhanya · Roof",
  dantya: "Dantya · Teeth",
  oshthya: "Oshthya · Lips",
  antahastha: "Antahstha · Semi-vowels",
  ushma: "Ushman · Sibilants",
  visarga: "Visarga & Anusvara",
  samyukta: "Samyukta · Conjuncts",
};

const QUICK_SOUNDS = ["त", "ट", "क", "ख", "श", "ष"];

function formatAttemptDate(iso?: string): string {
  if (!iso) return "Just now";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

interface FlattenedWeakSound {
  symbol: string;
  varga: string;
  roman?: string;
  count: number;
}

export default function DashboardPage() {
  const { user, getIdToken } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ProgressData | null>(null);
  const [growth, setGrowth] = useState<GrowthSummary | null>(null);
  const [chartMode, setChartMode] = useState<"all" | "guided" | "free">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAttempt, setSelectedAttempt] = useState<AttemptRecord | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    attemptId: string | null;
    isClearAll: boolean;
  }>({
    open: false,
    title: "",
    message: "",
    attemptId: null,
    isClearAll: false,
  });

  const loadDashboard = useCallback(async () => {
    try {
      const token = await getIdToken();
      if (!token) return;
      const res: ProgressResponse = await VaaniApi.getProgress(token);
      const unwrapped: ProgressData = res?.progress || {
        attempts: res?.attempts || [],
        weak_sounds: res?.weak_sounds || {},
        total_attempts: res?.total_attempts,
      };
      setData(unwrapped);
      setGrowth(res?.growth || null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to load analytics.", "error");
    } finally {
      setLoading(false);
    }
  }, [getIdToken, showToast]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    getIdToken()
      .then((token) => (token ? (VaaniApi.getProgress(token) as Promise<ProgressResponse>) : null))
      .then((res) => {
        if (active && res) {
          const unwrapped: ProgressData = res.progress || {
            attempts: res.attempts || [],
            weak_sounds: res.weak_sounds || {},
            total_attempts: res.total_attempts,
          };
          setData(unwrapped);
          setGrowth(res.growth || null);
        }
      })
      .catch((err) => {
        if (active) showToast(err instanceof Error ? err.message : "Failed to load analytics.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, getIdToken, showToast]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedAttempt(null);
        setConfirmState((prev) => ({ ...prev, open: false }));
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  async function openDiagnosticModal(attemptId: string) {
    setModalLoading(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await VaaniApi.getAttempt(token, attemptId);
      setSelectedAttempt(res?.attempt || res);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not load attempt report.", "error");
    } finally {
      setModalLoading(false);
    }
  }

  function promptDeleteSingle(attemptId: string, label: string) {
    setConfirmState({
      open: true,
      title: "Delete Session Record",
      message: `Remove "${label}" from your pronunciation history?`,
      attemptId,
      isClearAll: false,
    });
  }

  function promptClearHistory() {
    setConfirmState({
      open: true,
      title: "Clear Entire Practice History",
      message: "Permanently remove all recorded utterances and reset your analytics?",
      attemptId: null,
      isClearAll: true,
    });
  }

  async function executeConfirmAction() {
    const { isClearAll, attemptId } = confirmState;
    setConfirmState((prev) => ({ ...prev, open: false }));
    try {
      const token = await getIdToken();
      if (!token) return;
      if (isClearAll) {
        await VaaniApi.clearProgress(token);
        showToast("History cleared.", "success");
      } else if (attemptId) {
        await VaaniApi.deleteAttempt(token, attemptId);
        showToast("Record deleted.", "success");
      }
      await loadDashboard();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed.", "error");
    }
  }

  const attempts: AttemptRecord[] = useMemo(() => data?.attempts || [], [data]);
  const weakSoundsMap: Record<string, WeakVargaInfo> = useMemo(() => data?.weak_sounds || {}, [data]);

  const flattenedWeakSounds: FlattenedWeakSound[] = useMemo(() => {
    const list: FlattenedWeakSound[] = [];
    for (const [varga, info] of Object.entries(weakSoundsMap)) {
      for (const [symbol, entry] of Object.entries(info?.sounds || {})) {
        list.push({ symbol, varga, roman: entry.roman, count: entry.count || 0 });
      }
    }
    return list.sort((a, b) => b.count - a.count);
  }, [weakSoundsMap]);

  const totalAttempts = growth?.total_attempts ?? data?.total_attempts ?? attempts.length;

  const avgScore = useMemo(() => {
    if (growth && totalAttempts > 0) return growth.average_score;
    if (attempts.length === 0) return 0;
    const sum = attempts.reduce((acc, a) => acc + Math.round(a.score || 0), 0);
    return Math.round(sum / attempts.length);
  }, [attempts, growth, totalAttempts]);

  const bestScore = useMemo(() => {
    if (growth && totalAttempts > 0) return growth.best_score;
    if (attempts.length === 0) return null;
    return Math.round(Math.max(...attempts.map((a) => a.score || 0)));
  }, [attempts, growth, totalAttempts]);

  const weakVargaDisplay = useMemo(() => {
    const entries = Object.entries(weakSoundsMap).filter(([, v]) => (v?.error_count || 0) > 0);
    if (entries.length === 0) return "Balanced";
    entries.sort((a, b) => (b[1].error_count || 0) - (a[1].error_count || 0));
    const topKey = entries[0][0];
    return (VARGA_LABELS[topKey] || topKey).split("(")[0].trim();
  }, [weakSoundsMap]);

  const chartAttempts = useMemo(() => {
    if (chartMode === "guided") return attempts.filter((a) => a.item_id !== "free_mode");
    if (chartMode === "free") return attempts.filter((a) => a.item_id === "free_mode");
    return attempts;
  }, [attempts, chartMode]);

  const filteredAttempts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const ordered = [...attempts].reverse();
    if (!q) return ordered;
    return ordered.filter((a) => {
      const lbl = (a.target_text || a.target_title || a.item_id || "").toLowerCase();
      return lbl.includes(q);
    });
  }, [attempts, searchQuery]);

  const displayName = user?.displayName || (user?.email ? user.email.split("@")[0] : "Learner");

  return (
    <div>
      {/* Greeting + Search Header (Monettra Style) */}
      <div className="mn-dash-head">
        <div>
          <h1 className="ui-display" style={{ fontSize: "clamp(1.6rem, 2.8vw, 2.05rem)", marginBottom: "0.25rem" }}>
            Welcome back, {displayName}
          </h1>
          <p className="ui-subtitle" style={{ fontSize: "0.86rem" }}>
            Stay on top of your Sanskrit pronunciation, monitor progress, and track fluency.
          </p>
        </div>

        <div className="mn-search-pill">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2.2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            placeholder="Filter session history..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Filter session history"
          />
        </div>
      </div>

      {/* Main Two-Column Monettra Bento Grid */}
      <div className="mn-dash-grid">
        {/* LEFT / CENTER COLUMN */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", minWidth: 0 }}>
          {/* Top Row: Practice Wallet Card + 2x2 Mini KPIs */}
          <div className="mn-top-bento">
            {/* Smart Practice Card (mirrors Smart Wallet) */}
            <div className="ui-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.5rem" }}>
                  <div>
                    <div className="ui-title" style={{ fontSize: "1rem" }}>Practice Studio</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Effortless daily drills</div>
                  </div>
                  <Link href="/practice" className="ui-btn ui-btn-primary ui-btn-sm">
                    Add Drill +
                  </Link>
                </div>

                <div style={{ marginTop: "1rem", display: "flex", alignItems: "baseline", gap: "0.45rem" }}>
                  <span id="stat-attempts" style={{ fontSize: "1.9rem", fontWeight: 600, letterSpacing: "-0.025em" }}>
                    {loading ? "--" : totalAttempts}
                  </span>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 500 }}>UTTERANCES</span>
                </div>
                <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Total recorded sessions</div>
              </div>

              <div className="mn-sub-tiles-3">
                <Link href="/practice" className="mn-sub-tile">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--obsidian)" strokeWidth="2">
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <span>Pairs</span>
                </Link>
                <Link href="/practice" className="mn-sub-tile">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--obsidian)" strokeWidth="2">
                    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
                  </svg>
                  <span>Words</span>
                </Link>
                <Link href="/free" className="mn-sub-tile">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--obsidian)" strokeWidth="2">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                  <span>Shlokas</span>
                </Link>
              </div>
            </div>

            {/* 2x2 Mini KPI Grid */}
            <div className="mn-mini-kpis">
              <div className="mn-kpi-card">
                <div className="mn-kpi-head">
                  <span className="mn-kpi-icon" style={{ background: "#fff2e6", color: "#ea580c" }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                    </svg>
                  </span>
                  <span>Avg Accuracy</span>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "0.35rem" }}>
                  <span id="stat-avg-score" className="mn-kpi-val">
                    {loading ? "--" : totalAttempts > 0 ? `${avgScore}%` : "--"}
                  </span>
                  <span className="mn-delta-chip" style={{ color: "#ea580c" }}>{totalAttempts > 0 ? "Active" : "New"}</span>
                </div>
              </div>

              <div className="mn-kpi-card">
                <div className="mn-kpi-head">
                  <span className="mn-kpi-icon" style={{ background: "#ffedd5", color: "#c2410c" }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </span>
                  <span>Best Score</span>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "0.35rem" }}>
                  <span className="mn-kpi-val">{loading ? "--" : bestScore !== null ? `${bestScore}%` : "--"}</span>
                  <span className="mn-delta-chip" style={{ color: "#ea580c" }}>Peak</span>
                </div>
              </div>

              <div className="mn-kpi-card">
                <div className="mn-kpi-head">
                  <span className="mn-kpi-icon" style={{ background: "#fef3c7", color: "#b45309" }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                  </span>
                  <span>Weak Sounds</span>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "0.35rem" }}>
                  <span className="mn-kpi-val">{loading ? "--" : flattenedWeakSounds.length}</span>
                  <span style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--text-muted)" }}>Tracked</span>
                </div>
              </div>

              <div className="mn-kpi-card">
                <div className="mn-kpi-head">
                  <span className="mn-kpi-icon" style={{ background: "#fee2e2", color: "#dc2626" }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <circle cx="12" cy="12" r="9" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </span>
                  <span>Focus Varga</span>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "0.35rem" }}>
                  <span id="stat-weak-varga" className="mn-kpi-val" style={{ fontSize: "1.05rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {loading ? "--" : weakVargaDisplay}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Accuracy Flow Bar Chart Card (mirrors Cash Flow Bar Chart) */}
          <div className="ui-card">
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: "0.75rem", marginBottom: "0.85rem" }}>
              <div>
                <div style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--text-secondary)" }}>Accuracy Flow</div>
                <div style={{ fontSize: "1.7rem", fontWeight: 600, letterSpacing: "-0.025em", marginTop: "0.1rem" }}>
                  {totalAttempts > 0 ? `${avgScore}.0%` : "0.0%"}
                </div>
                <div className="ui-segmented" style={{ marginTop: "0.55rem" }}>
                  <button type="button" className={`ui-seg-btn ${chartMode === "all" ? "active" : ""}`} onClick={() => setChartMode("all")}>
                    All
                  </button>
                  <button type="button" className={`ui-seg-btn ${chartMode === "guided" ? "active" : ""}`} onClick={() => setChartMode("guided")}>
                    Guided
                  </button>
                  <button type="button" className={`ui-seg-btn ${chartMode === "free" ? "active" : ""}`} onClick={() => setChartMode("free")}>
                    Free Mode
                  </button>
                </div>
              </div>

              {attempts.length > 0 && (
                <button type="button" id="btn-clear-history" onClick={promptClearHistory} className="ui-btn ui-btn-ghost ui-btn-sm">
                  Clear Log
                </button>
              )}
            </div>

            <AccuracyChart attempts={chartAttempts} />
          </div>

          {/* Session History Table Card */}
          <div className="ui-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
              <h2 className="ui-title" style={{ fontSize: "1rem" }}>Recent Sessions</h2>
              <span style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>
                {filteredAttempts.length} record{filteredAttempts.length === 1 ? "" : "s"}
              </span>
            </div>

            {loading ? (
              <div style={{ padding: "1.25rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem" }}>Loading...</div>
            ) : filteredAttempts.length === 0 ? (
              <div style={{ padding: "1.25rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem" }}>
                No matching practice sessions yet.
              </div>
            ) : (
              <div className="ui-table-wrap">
                <table id="history-table" className="ui-table">
                  <thead>
                    <tr>
                      <th>Utterance</th>
                      <th>Score</th>
                      <th>Date</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody id="attempts-table-body">
                    {filteredAttempts.slice(0, 8).map((a) => {
                      const labelText = a.target_text || a.target_title || a.item_id || "Practice Item";
                      const score = Math.round(a.score || 0);
                      return (
                        <tr key={a._id}>
                          <td style={{ maxWidth: "200px" }}>
                            <div className="deva-text" style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {labelText}
                            </div>
                          </td>
                          <td style={{ fontWeight: 600, color: score >= 85 ? "var(--success)" : score >= 65 ? "var(--warning)" : "var(--danger)" }}>
                            {score}%
                          </td>
                          <td style={{ color: "var(--text-muted)", fontSize: "0.78rem", whiteSpace: "nowrap" }}>
                            {formatAttemptDate(a.created_at)}
                          </td>
                          <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                            <button
                              type="button"
                              className="ui-btn ui-btn-ghost ui-btn-sm"
                              style={{ marginRight: "0.3rem" }}
                              onClick={() => openDiagnosticModal(a._id)}
                            >
                              {modalLoading ? "..." : "View"}
                            </button>
                            <button
                              type="button"
                              className="ui-btn ui-btn-danger ui-btn-sm"
                              onClick={() => promptDeleteSingle(a._id, labelText)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT RAIL (Mirrors Quick Send + Dark Emerald Card + Quick Actions + Bottom Card) */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {/* Quick Sounds (Mirrors Quick Send Circular Chips) */}
          <div className="ui-card" style={{ padding: "1.15rem 1.25rem" }}>
            <div className="ui-title" style={{ fontSize: "0.96rem" }}>Quick sounds</div>
            <div style={{ fontSize: "0.74rem", color: "var(--text-muted)", marginBottom: "0.85rem" }}>
              Jump into difficult syllables
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.35rem", flexWrap: "wrap" }}>
              {QUICK_SOUNDS.map((sym) => (
                <Link key={sym} href={`/practice?symbol=${encodeURIComponent(sym)}`} className="mn-avatar-chip" title={`Practice ${sym}`}>
                  {sym}
                </Link>
              ))}
              <Link href="/#varnamala" style={{ color: "var(--text-muted)", fontSize: "0.95rem", textDecoration: "none", padding: "0.25rem" }} title="Explore all letters">
                ›
              </Link>
            </div>
          </div>

          {/* Glossy Dark Emerald Spotlight Card + Quick Actions */}
          <div className="ui-card" style={{ padding: "1.15rem" }}>
            <div className="mn-emerald-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ width: "30px", height: "22px", borderRadius: "6px", background: "rgba(255,255,255,0.16)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 600, color: "#fb923c" }}>
                  वा
                </span>
                <span style={{ fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.06em", color: "rgba(255,255,255,0.72)" }}>
                  SHIKSHA STUDIO
                </span>
              </div>

              <div style={{ margin: "1rem 0" }}>
                <div style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.62)" }}>Current Focus Site</div>
                <div style={{ fontSize: "1.2rem", fontWeight: 600, color: "#ffffff", letterSpacing: "-0.01em" }}>
                  {weakVargaDisplay}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                <div>
                  <div style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.58)" }}>Learner</div>
                  <div style={{ fontSize: "0.84rem", fontWeight: 500 }}>{displayName}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.58)" }}>Average</div>
                  <div style={{ fontSize: "0.86rem", fontWeight: 600, color: "#fb923c" }}>
                    {totalAttempts > 0 ? `${avgScore}%` : "--"}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem", marginTop: "0.85rem" }}>
              <Link href="/practice" className="ui-btn ui-btn-primary">
                Practice
              </Link>
              <Link href="/free" className="ui-btn ui-btn-ghost">
                Free Mode
              </Link>
            </div>

            <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-primary)", marginTop: "1rem" }}>
              Quick Actions
            </div>
            <div className="mn-sub-tiles-3" style={{ marginTop: "0.55rem" }}>
              <Link href="/translator" className="mn-sub-tile">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m5 8 6 6" />
                  <path d="m4 14 6-6 2-3" />
                  <path d="M2 5h12" />
                </svg>
                <span>Translate</span>
              </Link>
              <Link href="/learn" className="mn-sub-tile">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
                </svg>
                <span>Notes</span>
              </Link>
              <Link href="/profile" className="mn-sub-tile">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span>Profile</span>
              </Link>
            </div>
          </div>

          {/* Weak Phonemes Card (Mirrors bottom Starter Plan slot cleanly) */}
          <div className="ui-card" style={{ padding: "1.25rem" }}>
            <div className="ui-title" style={{ fontSize: "1.05rem", marginBottom: "0.25rem" }}>
              Phonemes to Refine
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "0.95rem" }}>
              Target flagged sounds to lift your score
            </div>

            <div id="weak-sounds-container" style={{ display: "flex", flexDirection: "column", gap: "0.45rem", marginBottom: "1rem" }}>
              {flattenedWeakSounds.length === 0 ? (
                <div style={{ padding: "0.75rem", borderRadius: "var(--radius-sm)", background: "var(--bg-subtle)", fontSize: "0.8rem", color: "var(--text-muted)", textAlign: "center" }}>
                  No weak sounds flagged yet.
                </div>
              ) : (
                flattenedWeakSounds.slice(0, 3).map((w) => (
                  <div
                    key={`${w.symbol}-${w.varga}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.48rem 0.7rem",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--bg-subtle)",
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                      <strong className="deva-text" style={{ fontSize: "1.1rem" }}>{w.symbol}</strong>
                      <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>/{w.roman || w.symbol}/</span>
                    </span>
                    <span style={{ fontSize: "0.74rem", fontWeight: 600, color: "var(--danger)" }}>{w.count}×</span>
                  </div>
                ))
              )}
            </div>

            <Link
              href={flattenedWeakSounds[0] ? `/practice?symbol=${encodeURIComponent(flattenedWeakSounds[0].symbol)}` : "/practice"}
              className="ui-btn ui-btn-primary"
              style={{ width: "100%" }}
            >
              Start Focused Practice
            </Link>
          </div>
        </div>
      </div>

      {/* Diagnostic Report Modal */}
      {selectedAttempt && (
        <div
          id="history-report-modal"
          className="ui-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedAttempt(null);
          }}
        >
          <div className="ui-modal-card">
            <button type="button" className="ui-modal-close" aria-label="Close modal" onClick={() => setSelectedAttempt(null)}>
              ×
            </button>
            <h3 className="ui-title" style={{ fontSize: "1.2rem", marginBottom: "0.25rem" }}>Session Diagnostic</h3>
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
              Score: <strong style={{ color: "var(--text-primary)" }}>{Math.round(selectedAttempt.score || 0)}%</strong> • {formatAttemptDate(selectedAttempt.created_at)}
            </div>

            <div className="compare-grid" style={{ marginTop: 0 }}>
              <div style={{ background: "var(--bg-subtle)", padding: "0.85rem", borderRadius: "var(--radius-sm)" }}>
                <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--text-muted)" }}>TARGET</div>
                <div className="deva-text" style={{ fontSize: "1.15rem", fontWeight: 500, marginTop: "0.2rem" }}>
                  {selectedAttempt.target_text || selectedAttempt.target_title || selectedAttempt.item_id}
                </div>
              </div>
              <div style={{ background: "var(--bg-subtle)", padding: "0.85rem", borderRadius: "var(--radius-sm)" }}>
                <div style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--text-muted)" }}>HEARD</div>
                <div className="deva-text" style={{ fontSize: "1.15rem", fontWeight: 500, color: "var(--success)", marginTop: "0.2rem" }}>
                  {selectedAttempt.recognized_text || "—"}
                </div>
              </div>
            </div>

            {selectedAttempt.tip && (
              <div className="tip-box">
                <div className="tip-header">Guidance</div>
                <div className="tip-content">{selectedAttempt.tip}</div>
              </div>
            )}

            {selectedAttempt.errors && selectedAttempt.errors.length > 0 && (
              <div className="error-list">
                {selectedAttempt.errors.map((err: PhoneticError, i: number) => (
                  <div key={i} className="error-item">
                    <strong>Expected {err.expected_char || "?"} → Heard {err.heard_char || "?"}</strong>
                    {err.corrective_tip ? <div className="error-sub">{err.corrective_tip}</div> : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Delete Modal */}
      {confirmState.open && (
        <div
          id="history-confirm-modal"
          className="ui-modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmState((prev) => ({ ...prev, open: false }));
          }}
        >
          <div className="ui-modal-card" style={{ maxWidth: "410px" }}>
            <h3 className="ui-title" style={{ fontSize: "1.15rem", marginBottom: "0.45rem" }}>{confirmState.title}</h3>
            <p className="ui-subtitle" style={{ fontSize: "0.88rem", marginBottom: "1.25rem" }}>{confirmState.message}</p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem" }}>
              <button type="button" className="ui-btn ui-btn-ghost ui-btn-sm" onClick={() => setConfirmState((prev) => ({ ...prev, open: false }))}>
                Cancel
              </button>
              <button type="button" className="ui-btn ui-btn-danger ui-btn-sm" onClick={executeConfirmAction}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
