"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { VaaniApi } from "@/lib/api";
import { playReferenceAudio } from "@/lib/speech";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import SthanaDiagram from "@/components/SthanaDiagram";
import type { AnalyzeResponse, PracticeItem } from "@/types/vaani";

type FilterType = "all" | "letter" | "word" | "shloka";

function PracticeInner() {
  const searchParams = useSearchParams();
  const symbolParam = searchParams.get("symbol");
  const itemIdParam = searchParams.get("item_id");

  const { getIdToken } = useAuth();
  const { showToast } = useToast();
  const recorder = useAudioRecorder();

  const targetCardRef = useRef<HTMLDivElement>(null);
  const resultSectionRef = useRef<HTMLDivElement>(null);

  const [allItems, setAllItems] = useState<PracticeItem[]>([]);
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [loadingItems, setLoadingItems] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [listeningRef, setListeningRef] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [loadingStep, setLoadingStep] = useState("Capturing audio waveform...");
  const [result, setResult] = useState<AnalyzeResponse | null>(null);

  const [diagramOverride, setDiagramOverride] = useState<{
    expected: string;
    heard: string | null;
    label?: string;
  } | null>(null);

  const fetchPracticeItems = useCallback(async (): Promise<PracticeItem[]> => {
    let userLang = "sanskrit";
    let userLevel = "beginner";
    try {
      userLang = localStorage.getItem("vaani_lang") || "sanskrit";
      userLevel = localStorage.getItem("vaani_level") || "beginner";
    } catch {
      // ignore storage errors
    }

    const token = await getIdToken();
    if (token) {
      try {
        const profRes = await VaaniApi.getProfile(token);
        if (profRes?.profile) {
          userLang = profRes.profile.preferred_language || userLang;
          userLevel = profRes.profile.level || userLevel;
        }
      } catch {
        // keep local preferences
      }
    }

    let data = await VaaniApi.getItems(userLevel, userLang);
    let items: PracticeItem[] = data?.items || [];

    if (items.length === 0 && userLevel) {
      data = await VaaniApi.getItems("", userLang);
      items = data?.items || [];
    }
    if (items.length === 0) {
      data = await VaaniApi.getItems("", "");
      items = data?.items || [];
    }
    return items;
  }, [getIdToken]);

  useEffect(() => {
    let active = true;
    fetchPracticeItems()
      .then((items) => {
        if (!active) return;
        if (items.length === 0) {
          setLoadError("No practice items found for your selected language.");
        } else {
          setAllItems(items);
          setLoadError(null);
        }
      })
      .catch((err) => {
        if (!active) return;
        setLoadError((err as Error).message || "Could not connect to backend server.");
      })
      .finally(() => {
        if (active) setLoadingItems(false);
      });
    return () => {
      active = false;
    };
  }, [fetchPracticeItems]);

  const filteredItems = useMemo(() => {
    if (filterType === "all") return allItems;
    return allItems.filter((it) => it.type === filterType);
  }, [allItems, filterType]);

  // Apply deep link (?symbol= or ?item_id=) once items are loaded
  const deepLinkedIdx = useMemo(() => {
    if (filteredItems.length === 0) return 0;
    if (symbolParam) {
      const found = filteredItems.findIndex(
        (it) =>
          it.text.includes(symbolParam) ||
          (it.phonetic_details && it.phonetic_details.some((p) => p.symbol === symbolParam))
      );
      if (found !== -1) return found;
    }
    if (itemIdParam) {
      const found = filteredItems.findIndex((it) => it._id === itemIdParam);
      if (found !== -1) return found;
    }
    return 0;
  }, [filteredItems, symbolParam, itemIdParam]);

  const activeIdx = selectedIdx < filteredItems.length ? selectedIdx : deepLinkedIdx;
  const currentItem = filteredItems[activeIdx] || null;

  const diagramExpected = diagramOverride?.expected || currentItem?.sthana_primary || "kanthya";
  const diagramHeard = diagramOverride ? diagramOverride.heard : null;
  const diagramCustomLabel = diagramOverride?.label;

  function handleSelectIndex(nextIdx: number) {
    setSelectedIdx(nextIdx);
    recorder.resetRecording();
    setResult(null);
    setDiagramOverride(null);
  }

  function handleFilterChange(nextFilter: FilterType) {
    setFilterType(nextFilter);
    setSelectedIdx(0);
    recorder.resetRecording();
    setResult(null);
    setDiagramOverride(null);
  }

  function handleListenReference() {
    if (!currentItem || listeningRef) return;
    setListeningRef(true);
    playReferenceAudio(currentItem.text, currentItem.audio_url, {
      onNoVoice: () =>
        showToast(
          "Using browser voice — check the IAST guide & mouth diagram for exact Sanskrit articulation.",
          "info"
        ),
      onEnd: () => setListeningRef(false),
    });
  }

  async function executeAnalysis(forceDemo: boolean) {
    if (!currentItem) return;
    setAnalyzing(true);
    setLoadingStep(forceDemo ? "Running sample pronunciation..." : "Capturing audio waveform...");

    const t1 = setTimeout(() => setLoadingStep("Transcribing phonemes with Google Gemini..."), 600);
    const t2 = setTimeout(() => setLoadingStep("Consulting Pāṇinīya Śikṣā (Sthāna & Prayatna rules)..."), 1500);

    try {
      const token = await getIdToken();
      if (!token) return;

      const formData = new FormData();
      if (!forceDemo && recorder.audioBlob && recorder.audioBlob.size > 0) {
        formData.append("audio", recorder.audioBlob, "user_speech.webm");
      }
      if (forceDemo) {
        formData.append("force_demo", "true");
      }
      formData.append("item_id", currentItem._id);

      const data: AnalyzeResponse = await VaaniApi.analyze(token, formData);
      setResult(data);

      const firstErr = (data.errors || [])[0];
      if (firstErr?.expected_sthana && firstErr?.heard_sthana) {
        setDiagramOverride({
          expected: firstErr.expected_sthana,
          heard: firstErr.heard_sthana,
        });
      } else {
        setDiagramOverride(null);
      }

      setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } catch (err) {
      showToast(`Analysis failed: ${(err as Error).message}`, "error");
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setAnalyzing(false);
    }
  }

  function handleTryAgain() {
    recorder.resetRecording();
    setResult(null);
    setDiagramOverride(null);
    targetCardRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function handleNextItem() {
    if (filteredItems.length === 0) return;
    const next = (activeIdx + 1) % filteredItems.length;
    handleSelectIndex(next);
    targetCardRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  const scoreVal = result?.score || 0;
  const scoreCircleClass = scoreVal >= 85 ? "score-perfect" : scoreVal >= 60 ? "score-mid" : "score-low";
  const bannerMessage = loadError || recorder.error;

  return (
    <>
      <div className="page-header" style={{ marginBottom: "1.25rem" }}>
        <div>
          <h1 className="ui-title" style={{ fontSize: "1.75rem", marginBottom: "0.2rem" }}>
            Guided Practice
          </h1>
          <p className="ui-subtitle" style={{ fontSize: "0.9rem" }}>
            Select a syllable, word, or shloka and inspect exact tongue placement.
          </p>
        </div>
      </div>

      {/* Filter & Item Selector */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.85rem", marginBottom: "1.25rem" }}>
        <div className="ui-segmented">
          {(
            [
              { id: "all", label: "All Items" },
              { id: "letter", label: "Minimal Pairs" },
              { id: "word", label: "Words" },
              { id: "shloka", label: "Shlokas" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`ui-seg-btn ${filterType === tab.id ? "active" : ""}`}
              onClick={() => handleFilterChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ minWidth: "260px", flex: 1, maxWidth: "400px" }}>
          <select
            id="item-select"
            className="ui-select"
            value={String(activeIdx)}
            disabled={loadingItems || filteredItems.length === 0}
            onChange={(e) => handleSelectIndex(Number(e.target.value))}
          >
            {loadingItems ? (
              <option value="0">Loading practice items...</option>
            ) : filteredItems.length === 0 ? (
              <option value="0">No items available</option>
            ) : (
              filteredItems.map((item, idx) => (
                <option key={item._id} value={String(idx)}>
                  {item.text} — {item.transliteration}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Main Two-Column Practice Studio */}
      <div className="studio-two-col">
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div className="ui-card target-stage" ref={targetCardRef}>
            <div id="target-deva" className="target-deva deva-text">
              {currentItem ? currentItem.text : loadingItems ? "Loading..." : "--"}
            </div>
            <div id="target-roman" className="target-roman">
              {currentItem ? currentItem.transliteration : ""}
            </div>
            {currentItem?.meaning && (
              <div id="target-meaning" className="target-meaning">
                {currentItem.meaning}
              </div>
            )}

            <div style={{ marginTop: "1.25rem", display: "flex", justifyContent: "center" }}>
              <button
                type="button"
                id="btn-listen"
                className="ui-btn ui-btn-secondary"
                disabled={!currentItem || listeningRef}
                onClick={handleListenReference}
              >
                <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
                <span>{listeningRef ? "Playing..." : "Listen Reference"}</span>
              </button>
            </div>
          </div>

          <div className="ui-card" style={{ textAlign: "center" }}>
            <h3 className="ui-title" style={{ fontSize: "1.1rem", marginBottom: "0.3rem" }}>
              Record Pronunciation
            </h3>
            <p className="ui-subtitle" style={{ fontSize: "0.85rem", marginBottom: "1.25rem" }}>
              Tap Record and speak clearly, or test with sample audio.
            </p>

            {bannerMessage && (
              <div id="mic-error-banner" className="ui-alert ui-alert-error" style={{ marginBottom: "1rem", textAlign: "left" }}>
                {bannerMessage}
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.7rem" }}>
              <button
                type="button"
                id="btn-record"
                className={`btn-record ${recorder.isRecording ? "recording" : ""}`}
                aria-label="Record pronunciation"
                onClick={recorder.toggleRecording}
              >
                <svg className="ui-icon-record" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
                <span id="record-label">{recorder.isRecording ? "Stop" : "Record"}</span>
              </button>

              <div id="rec-timer" className="rec-timer">{recorder.elapsed}</div>

              <button
                type="button"
                id="btn-sample-demo"
                className="ui-btn ui-btn-ghost ui-btn-sm"
                disabled={!currentItem || analyzing}
                onClick={() => executeAnalysis(true)}
              >
                Try Sample Audio (No Mic)
              </button>
            </div>

            {recorder.audioUrl && (
              <div style={{ marginTop: "1.1rem" }}>
                <audio controls src={recorder.audioUrl} style={{ width: "100%", maxWidth: "320px" }} />
              </div>
            )}

            {recorder.audioBlob && !recorder.isRecording && (
              <div style={{ marginTop: "1.25rem" }}>
                <button
                  type="button"
                  id="btn-analyze"
                  className="ui-btn ui-btn-primary ui-btn-lg"
                  disabled={!currentItem || analyzing}
                  onClick={() => executeAnalysis(false)}
                >
                  Analyze Pronunciation →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Sthāna Diagram */}
        <div className="ui-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
            <h3 className="ui-title" style={{ fontSize: "1.08rem" }}>
              Vocal Tract (Sthāna)
            </h3>
            <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)" }}>Pāṇinīya Śikṣā</span>
          </div>

          <SthanaDiagram
            expectedSthana={diagramExpected}
            heardSthana={diagramHeard}
            customLabel={diagramCustomLabel}
          />

          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.75rem", lineHeight: 1.5 }}>
            Click any character in the evaluation results below to inspect its exact tongue placement.
          </p>
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div ref={resultSectionRef} id="result-container" className="ui-card" style={{ marginTop: "1.5rem", padding: "2rem" }}>
          <div style={{ textAlign: "center", maxWidth: "780px", margin: "0 auto" }}>
            <div id="res-score-circle" className={`score-badge-circle ${scoreCircleClass}`}>
              <div id="res-score-num" className="score-num">{scoreVal}</div>
              <div className="score-label">Score</div>
            </div>

            <h2 className="ui-title" style={{ fontSize: "1.45rem", marginBottom: "0.3rem" }}>
              Pronunciation Diagnostic
            </h2>
            <p className="ui-subtitle" style={{ fontSize: "0.9rem" }}>
              Evaluated on articulation site, aspiration, and voicing.
            </p>

            <div id="char-breakdown-container" className="char-breakdown">
              {(result.char_results || []).map((cr, idx) => (
                <div
                  key={`${cr.char}-${idx}`}
                  className={`char-box deva-text ${cr.status === "correct" ? "char-correct" : cr.status === "error" ? "char-error" : ""}`}
                  style={{ cursor: "pointer" }}
                  title={cr.status === "error" ? `Heard '${cr.heard || ""}' instead of '${cr.char}'` : `Correctly articulated '${cr.char}'`}
                  onClick={() => {
                    const meta = cr.feedback?.expected_meta;
                    const key = meta?.sthana || cr.feedback?.expected_sthana;
                    const label = meta?.sthana_name || cr.feedback?.expected_sthana_name;
                    if (key) setDiagramOverride({ expected: key, heard: null, label });
                  }}
                >
                  {cr.char}
                </div>
              ))}
            </div>

            <div id="res-utterance-compare" className="compare-grid" style={{ textAlign: "left" }}>
              <div className="sutra-banner" style={{ marginBottom: 0, borderLeftColor: "var(--success)" }}>
                <div className="sutra-title" style={{ color: "var(--success)" }}>Target Phrase</div>
                <div className="deva-text" style={{ fontSize: "1.18rem", fontWeight: 500 }}>
                  {currentItem?.text || result.target_item?.text || "--"}
                </div>
              </div>
              <div className="sutra-banner" style={{ marginBottom: 0 }}>
                <div className="sutra-title">What You Said</div>
                <div className="deva-text" style={{ fontSize: "1.18rem", fontWeight: 500 }}>
                  {result.recognized_text || "—"}
                </div>
              </div>
            </div>

            <div className="tip-box">
              <div className="tip-header">Guidance</div>
              <div className="tip-content">{result.tip || "Pronunciation analyzed successfully."}</div>
            </div>

            <div className="error-list">
              {(result.errors || []).length === 0 ? (
                <div className="ui-alert ui-alert-success">
                  Clean articulation across all sounds.
                </div>
              ) : (
                (result.errors || []).map((err, idx) => (
                  <div
                    key={idx}
                    className="error-item"
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      if (err.expected_sthana && err.heard_sthana) {
                        setDiagramOverride({ expected: err.expected_sthana, heard: err.heard_sthana });
                      }
                    }}
                  >
                    <div className="error-title">
                      <span className="deva-text">
                        {err.expected_char || "?"} → {err.heard_char || "?"}
                      </span>
                      <span style={{ fontSize: "0.76rem", color: "var(--danger)", fontWeight: 600 }}>
                        {err.difference_summary || "Deviation"}
                      </span>
                    </div>
                    <div className="error-sub">{err.corrective_tip || ""}</div>
                  </div>
                ))
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem", marginTop: "1.5rem", flexWrap: "wrap" }}>
              <button type="button" id="btn-try-again" className="ui-btn ui-btn-secondary ui-btn-lg" onClick={handleTryAgain}>
                Try Again
              </button>
              <button type="button" id="btn-next-item" className="ui-btn ui-btn-primary ui-btn-lg" onClick={handleNextItem}>
                Next Sound →
              </button>
            </div>
          </div>
        </div>
      )}

      {analyzing && (
        <div id="loading-overlay" className="loading-overlay">
          <div className="loading-modal">
            <div className="spinner" />
            <h3 className="ui-title" style={{ fontSize: "1.2rem", marginBottom: "0.35rem" }}>Analyzing Articulation</h3>
            <p id="loading-step" style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>{loadingStep}</p>
          </div>
        </div>
      )}
    </>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="iks-card">Loading Practice Console...</div>}>
      <PracticeInner />
    </Suspense>
  );
}
