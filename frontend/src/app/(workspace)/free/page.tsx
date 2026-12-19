"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { VaaniApi } from "@/lib/api";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import SthanaDiagram from "@/components/SthanaDiagram";
import type { FreeAnalyzeResponse, FreeIdentifyResponse, FreeTranscribeResponse } from "@/types/vaani";

export default function FreeModePage() {
  const { getIdToken } = useAuth();
  const { showToast } = useToast();
  const recorder = useAudioRecorder();

  const panelTopRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState<1 | 2 | 3 | 5>(1);
  const [busy, setBusy] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("Uploading audio...");
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Pipeline state
  const [demoModeActive, setDemoModeActive] = useState(false);
  const [audioToken, setAudioToken] = useState("");
  const [heardText, setHeardText] = useState("");
  const [heardTranslit, setHeardTranslit] = useState("");
  const [clarity, setClarity] = useState(0);

  const [identifyData, setIdentifyData] = useState<FreeIdentifyResponse | null>(null);
  const [intendedText, setIntendedText] = useState("");
  const [report, setReport] = useState<FreeAnalyzeResponse | null>(null);

  // Side-by-side Sthāna diagrams
  const [expectedSthana, setExpectedSthana] = useState("kanthya");
  const [heardSthana, setHeardSthana] = useState<string | null>(null);
  const [selectedCharLabel, setSelectedCharLabel] = useState<string | undefined>(undefined);

  function scrollToWizard() {
    setTimeout(() => {
      panelTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }

  async function runPass1(useDemo: boolean) {
    if (!useDemo && !recorder.audioBlob) {
      setErrorBanner("No recording found. Please record first or try a sample recitation.");
      return;
    }

    setErrorBanner(null);
    setDemoModeActive(useDemo);
    setBusy(true);
    setLoadingMsg(useDemo ? "Loading sample recitation..." : "Uploading audio to Gemini...");
    const t1 = setTimeout(() => setLoadingMsg("Transcribing phonemes (Pass 1)..."), 800);

    try {
      const token = await getIdToken();
      if (!token) throw new Error("Your session has expired. Please sign in again.");

      const formData = new FormData();
      if (useDemo) {
        formData.append("force_demo", "true");
      } else if (recorder.audioBlob) {
        formData.append("audio", recorder.audioBlob, "free_speech.webm");
      }

      const data: FreeTranscribeResponse = await VaaniApi.freeTranscribe(token, formData);
      if (!data.heard_text) {
        throw new Error("Could not detect any speech. Please speak louder and try again.");
      }

      setHeardText(data.heard_text);
      setHeardTranslit(data.heard_transliteration || "");
      setClarity(data.clarity || 0);
      setAudioToken(data.audio_token || "");
      if (data.demo_mode) setDemoModeActive(true);

      setStep(2);
      scrollToWizard();
    } catch (err) {
      const msg = `Transcription failed: ${(err as Error).message}`;
      setErrorBanner(msg);
      showToast(msg, "error");
    } finally {
      clearTimeout(t1);
      setBusy(false);
    }
  }

  async function runPass2() {
    if (!heardText.trim()) {
      setErrorBanner("Please provide your spoken Devanagari text before identifying.");
      return;
    }
    setErrorBanner(null);
    setBusy(true);
    setLoadingMsg("Identifying shloka source...");
    const t1 = setTimeout(() => setLoadingMsg("Consulting Vedic corpus & IKS knowledge base..."), 1000);

    try {
      const token = await getIdToken();
      if (!token) throw new Error("Your session has expired. Please sign in again.");

      const data: FreeIdentifyResponse = await VaaniApi.freeIdentify(token, {
        heard_text: heardText.trim(),
        audio_token: audioToken,
        force_demo: demoModeActive,
      });

      setIdentifyData(data);
      setIntendedText(data.standard_text || heardText.trim());
      setStep(3);
      scrollToWizard();
    } catch (err) {
      showToast(`Identification failed: ${(err as Error).message}. You can still edit the verse manually.`, "info");
      setIdentifyData(null);
      setIntendedText(heardText.trim());
      setStep(3);
      scrollToWizard();
    } finally {
      clearTimeout(t1);
      setBusy(false);
    }
  }

  async function runPass3() {
    const cleanIntended = intendedText.trim();
    if (!cleanIntended || !heardText.trim()) {
      setErrorBanner("Both heard text and intended text are required.");
      return;
    }

    setErrorBanner(null);
    setBusy(true);
    setLoadingMsg("Running character-level diff (Pass 3)...");
    const t1 = setTimeout(() => setLoadingMsg("Gemini audio re-check for subtle errors..."), 1200);
    const t2 = setTimeout(() => setLoadingMsg("Checking vocal placement and breath rules..."), 2500);

    try {
      const token = await getIdToken();
      if (!token) throw new Error("Your session has expired. Please sign in again.");

      const data: FreeAnalyzeResponse = await VaaniApi.freeAnalyze(token, {
        heard_text: heardText.trim(),
        intended_text: cleanIntended,
        audio_token: audioToken,
      });

      setReport(data);
      const firstErr = (data.errors || [])[0];
      if (firstErr?.expected_sthana) {
        setExpectedSthana(firstErr.expected_sthana);
        setHeardSthana(firstErr.heard_sthana || null);
        setSelectedCharLabel(firstErr.expected_sthana_name);
      } else {
        setExpectedSthana("kanthya");
        setHeardSthana(null);
        setSelectedCharLabel(undefined);
      }
      setStep(5);
      scrollToWizard();
    } catch (err) {
      const msg = `Analysis failed: ${(err as Error).message}`;
      setErrorBanner(msg);
      showToast(msg, "error");
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setBusy(false);
    }
  }

  function handleRestart() {
    recorder.resetRecording();
    setAudioToken("");
    setHeardText("");
    setHeardTranslit("");
    setClarity(0);
    setIdentifyData(null);
    setIntendedText("");
    setReport(null);
    setErrorBanner(null);
    setExpectedSthana("kanthya");
    setHeardSthana(null);
    setSelectedCharLabel(undefined);
    setStep(1);
    scrollToWizard();
  }

  const scoreVal = report?.score || 0;
  const scoreCircleClass = scoreVal >= 85 ? "score-perfect" : scoreVal >= 60 ? "score-mid" : "score-low";
  const activeBanner = errorBanner || recorder.error;
  const iks = identifyData?.iks_analysis;

  return (
    <>
      <div className="page-header" style={{ marginBottom: "1.25rem" }}>
        <div>
          <h1 className="ui-title" style={{ fontSize: "1.75rem", marginBottom: "0.2rem" }}>
            Free Shloka Recitation
          </h1>
          <p className="ui-subtitle" style={{ fontSize: "0.9rem" }}>
            Chant any Sanskrit verse freely for transcription, identification, and phonetic feedback.
          </p>
        </div>
      </div>

      {/* 5-Step Progress Bar */}
      <div ref={panelTopRef} className="free-steps">
        {[
          { num: 1, label: "Record" },
          { num: 2, label: "Transcribe" },
          { num: 3, label: "Identify" },
          { num: 4, label: "Analyze" },
          { num: 5, label: "Report" },
        ].map((st) => (
          <div
            key={st.num}
            className={`free-step-pill ${st.num < step ? "done" : st.num === step ? "active" : ""}`}
          >
            <span>{st.num}.</span>
            <span>{st.label}</span>
          </div>
        ))}
      </div>

      {/* STEP 1: Record */}
      {step === 1 && (
        <div className="ui-card" style={{ textAlign: "center", padding: "2.5rem 2rem", maxWidth: "620px", margin: "0 auto" }}>
          <h2 className="ui-title" style={{ fontSize: "1.3rem", marginBottom: "0.35rem" }}>
            Record Your Recitation
          </h2>
          <p className="ui-subtitle" style={{ fontSize: "0.9rem", marginBottom: "1.75rem" }}>
            Speak any Sanskrit mantra or shloka clearly, or test with a sample recitation.
          </p>

          {activeBanner && (
            <div className="ui-alert ui-alert-error" style={{ marginBottom: "1.25rem", textAlign: "left" }}>
              {activeBanner}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
            <button
              type="button"
              id="free-btn-record"
              className={`btn-record ${recorder.isRecording ? "recording" : ""}`}
              onClick={recorder.toggleRecording}
            >
              <svg className="ui-icon-record" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" x2="12" y1="19" y2="22" />
              </svg>
              <span>{recorder.isRecording ? "Stop" : "Record"}</span>
            </button>

            <div className="rec-timer">{recorder.elapsed}</div>

            <button
              type="button"
              id="free-btn-sample"
              className="ui-btn ui-btn-ghost ui-btn-sm"
              disabled={busy}
              onClick={() => runPass1(true)}
            >
              Try Sample Recitation (No Mic)
            </button>
          </div>

          {recorder.audioUrl && (
            <div style={{ marginTop: "1.25rem" }}>
              <audio controls src={recorder.audioUrl} style={{ width: "100%", maxWidth: "340px" }} />
            </div>
          )}

          {recorder.audioBlob && !recorder.isRecording && (
            <div style={{ marginTop: "1.5rem" }}>
              <button type="button" id="free-btn-submit" className="ui-btn ui-btn-primary ui-btn-lg" disabled={busy} onClick={() => runPass1(false)}>
                Analyze Recording →
              </button>
            </div>
          )}
        </div>
      )}

      {/* STEP 2: Transcribe */}
      {step === 2 && (
        <div className="ui-card" style={{ maxWidth: "720px", margin: "0 auto", padding: "2rem" }}>
          <h2 className="ui-title" style={{ fontSize: "1.3rem", marginBottom: "0.25rem" }}>
            Pass 1 — Raw Transcription
          </h2>
          <p className="ui-subtitle" style={{ fontSize: "0.88rem", marginBottom: "1.25rem" }}>
            What Gemini phonetically heard — adjust the Devanagari text if needed.
          </p>

          <div style={{ marginBottom: "1.15rem" }}>
            <label htmlFor="free-heard-input" className="ui-label">Heard Transcript</label>
            <textarea
              id="free-heard-input"
              rows={2}
              className="deva-text ui-textarea"
              style={{ fontSize: "1.35rem", lineHeight: 1.5 }}
              value={heardText}
              onChange={(e) => setHeardText(e.target.value)}
            />
            {heardTranslit && (
              <div style={{ fontSize: "0.88rem", color: "var(--text-secondary)", fontStyle: "italic", marginTop: "0.35rem" }}>
                {heardTranslit}
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: "0.65rem", alignItems: "center", fontSize: "0.84rem", color: "var(--text-muted)", marginBottom: "1.5rem" }}>
            <span>Clarity</span>
            <div style={{ flex: 1, height: "8px", background: "var(--bg-muted)", borderRadius: "999px", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${clarity}%`, background: "var(--success)" }} />
            </div>
            <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{clarity}%</span>
          </div>

          <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <button type="button" id="free-btn-back-record" className="ui-btn ui-btn-secondary ui-btn-lg" onClick={() => setStep(1)}>
              ← Re-record
            </button>
            <button type="button" id="free-btn-identify" className="ui-btn ui-btn-primary ui-btn-lg" disabled={busy} onClick={runPass2}>
              Identify Shloka →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Identify & Edit Intended Text */}
      {step === 3 && (
        <div className="ui-card" style={{ maxWidth: "740px", margin: "0 auto", padding: "2rem" }}>
          <h2 className="ui-title" style={{ fontSize: "1.3rem", marginBottom: "0.25rem" }}>
            Pass 2 — Verse Identification
          </h2>
          <p className="ui-subtitle" style={{ fontSize: "0.88rem", marginBottom: "1.25rem" }}>
            Verify or edit the canonical Sanskrit reference before running phonetic analysis.
          </p>

          <div className="sutra-banner" style={{ borderLeftColor: "var(--success)" }}>
            <div className="sutra-title" style={{ color: "var(--success)" }}>Source</div>
            <div className="sutra-text">{identifyData?.source || "Custom Sanskrit Recitation"}</div>
          </div>

          {identifyData?.meaning && (
            <div style={{ background: "var(--bg-subtle)", border: "1px solid var(--border-hairline)", borderRadius: "var(--radius-sm)", padding: "0.9rem 1rem", marginBottom: "1.15rem" }}>
              <div style={{ fontSize: "0.74rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: "0.2rem" }}>MEANING</div>
              <div style={{ fontSize: "0.92rem", color: "var(--text-primary)" }}>{identifyData.meaning}</div>
            </div>
          )}

          <div style={{ marginBottom: "1.25rem" }}>
            <label htmlFor="free-intended-input" className="ui-label">Canonical Intended Text</label>
            <textarea
              id="free-intended-input"
              rows={3}
              className="deva-text ui-textarea"
              style={{ fontSize: "1.25rem", lineHeight: 1.55 }}
              value={intendedText}
              onChange={(e) => setIntendedText(e.target.value)}
            />
          </div>

          {iks && (iks.vedanga_context || iks.chandas || iks.key_phonetic_features || iks.spiritual_significance) && (
            <div className="sutra-banner" style={{ marginBottom: "1.35rem" }}>
              <div className="sutra-title">Prosody &amp; Context</div>
              <div style={{ fontSize: "0.88rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                {iks.vedanga_context && <div><strong>Context:</strong> {iks.vedanga_context}</div>}
                {iks.chandas && <div><strong>Meter:</strong> {iks.chandas}</div>}
                {iks.key_phonetic_features && <div><strong>Phonetic Notes:</strong> {iks.key_phonetic_features}</div>}
              </div>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <button type="button" id="free-btn-back-transcribe" className="ui-btn ui-btn-secondary ui-btn-lg" onClick={() => setStep(2)}>
              ← Back
            </button>
            <button type="button" id="free-btn-analyze" className="ui-btn ui-btn-primary ui-btn-lg" disabled={busy} onClick={runPass3}>
              Run Analysis →
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: Full Diagnostic Report */}
      {step === 5 && report && (
        <div className="ui-card" style={{ maxWidth: "880px", margin: "0 auto", padding: "2rem" }}>
          <div style={{ textAlign: "center" }}>
            <div className={`score-badge-circle ${scoreCircleClass}`}>
              <div className="score-num">{scoreVal}</div>
              <div className="score-label">Score</div>
            </div>

            <h2 className="ui-title" style={{ fontSize: "1.45rem", marginBottom: "0.25rem" }}>
              Pronunciation Diagnostic
            </h2>
            <p className="ui-subtitle" style={{ fontSize: "0.88rem", marginBottom: "1.15rem" }}>
              {report.total_phonemes || 0} phonemes • {report.matched_phonemes || 0} matched • {report.error_count || 0} flagged
            </p>
          </div>

          <div className="compare-grid">
            <div className="sutra-banner" style={{ marginBottom: 0, borderLeftColor: "var(--danger)" }}>
              <div className="sutra-title" style={{ color: "var(--danger)" }}>What You Said</div>
              <div className="deva-text" style={{ fontSize: "1.15rem" }}>{report.heard_text || heardText}</div>
            </div>
            <div className="sutra-banner" style={{ marginBottom: 0, borderLeftColor: "var(--success)" }}>
              <div className="sutra-title" style={{ color: "var(--success)" }}>Canonical Text</div>
              <div className="deva-text" style={{ fontSize: "1.15rem" }}>{report.intended_text || intendedText}</div>
            </div>
          </div>

          <div className="char-breakdown">
            {(report.char_results || []).map((cr, idx) => (
              <div
                key={`${cr.char}-${idx}`}
                className={`char-box deva-text ${cr.status === "correct" ? "char-correct" : cr.status === "error" ? "char-error" : ""}`}
                style={{ cursor: "pointer" }}
                title={cr.status === "error" ? `Heard '${cr.heard || ""}' instead of '${cr.char}'` : undefined}
                onClick={() => {
                  const meta = cr.feedback?.expected_meta;
                  const key = meta?.sthana || cr.feedback?.expected_sthana;
                  const label = meta?.sthana_name || cr.feedback?.expected_sthana_name;
                  if (key) {
                    setExpectedSthana(key);
                    setHeardSthana(null);
                    setSelectedCharLabel(label);
                  }
                }}
              >
                {cr.char}
              </div>
            ))}
          </div>

          {report.tip && (
            <div className="tip-box">
              <div className="tip-header">Guidance</div>
              <div className="tip-content">{report.tip}</div>
            </div>
          )}

          <div className="error-list" style={{ marginBottom: "1.5rem" }}>
            {(report.errors || []).length === 0 ? (
              <div className="ui-alert ui-alert-success">All articulated sounds matched accurately.</div>
            ) : (
              (report.errors || []).map((err, idx) => (
                <div
                  key={idx}
                  className="error-item"
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    if (err.expected_sthana) {
                      setExpectedSthana(err.expected_sthana);
                      setHeardSthana(err.heard_sthana || null);
                      setSelectedCharLabel(err.expected_sthana_name);
                    }
                  }}
                >
                  <div className="error-title">
                    <span className="deva-text">{err.expected_char || "?"} → {err.heard_char || "?"}</span>
                    <span style={{ fontSize: "0.76rem", color: "var(--danger)" }}>{err.difference_summary || "Deviation"}</span>
                  </div>
                  <div className="error-sub">{err.corrective_tip || ""}</div>
                </div>
              ))
            )}
          </div>

          {/* Sthāna Mouth Diagram */}
          <div style={{ borderTop: "1px solid var(--border-hairline)", paddingTop: "1.35rem" }}>
            <h3 className="ui-title" style={{ fontSize: "1.08rem", marginBottom: "0.85rem" }}>
              Articulation Comparison
            </h3>
            {heardSthana && heardSthana !== expectedSthana ? (
              <div className="compare-grid" style={{ margin: 0 }}>
                <div>
                  <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--success)", marginBottom: "0.35rem" }}>TARGET</div>
                  <SthanaDiagram expectedSthana={expectedSthana} customLabel={selectedCharLabel} />
                </div>
                <div>
                  <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--danger)", marginBottom: "0.35rem" }}>SHIFT</div>
                  <SthanaDiagram expectedSthana={expectedSthana} heardSthana={heardSthana} />
                </div>
              </div>
            ) : (
              <SthanaDiagram expectedSthana={expectedSthana} customLabel={selectedCharLabel} />
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem", marginTop: "1.75rem", flexWrap: "wrap" }}>
            <button type="button" id="free-btn-restart" className="ui-btn ui-btn-secondary ui-btn-lg" onClick={handleRestart}>
              Record Again
            </button>
            <Link href="/practice" className="ui-btn ui-btn-primary ui-btn-lg">
              Guided Practice
            </Link>
          </div>
        </div>
      )}

      {busy && (
        <div id="free-loading" className="loading-overlay">
          <div className="loading-modal">
            <div className="spinner" />
            <h3 className="ui-title" style={{ fontSize: "1.2rem", marginBottom: "0.35rem" }}>Processing...</h3>
            <p style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>{loadingMsg}</p>
          </div>
        </div>
      )}
    </>
  );
}
