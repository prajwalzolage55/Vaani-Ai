"use client";

import React, { useEffect } from "react";
import type { AttemptRecord } from "@/types/vaani";

interface DiagnosticModalProps {
  attempt: AttemptRecord | null;
  attemptNum: number;
  dateStr: string;
  onClose: () => void;
  onDelete: (attemptId: string) => void;
}

export default function DiagnosticModal({
  attempt,
  attemptNum,
  dateStr,
  onClose,
  onDelete,
}: DiagnosticModalProps) {
  useEffect(() => {
    if (!attempt) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [attempt, onClose]);

  if (!attempt) return null;

  const score = attempt.score || 0;
  const errors = attempt.errors || [];
  const errorCount = errors.length;
  const charResults = attempt.char_results || [];
  const circleClass = score >= 85 ? "score-perfect" : score >= 60 ? "score-mid" : "score-low";
  const targetFull = attempt.target_text || attempt.item_id || "—";
  const translit = attempt.target_transliteration ? ` (${attempt.target_transliteration})` : "";

  return (
    <div
      id="history-report-modal"
      className="history-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-report-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="history-modal-dialog">
        <div className="history-modal-header">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.25rem" }}>
              <svg className="ui-icon ui-icon-md" style={{ color: "var(--brand-primary)" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" x2="8" y1="13" y2="13" />
                <line x1="16" x2="8" y1="17" y2="17" />
              </svg>
              <h2 id="modal-report-title" className="ui-title" style={{ fontSize: "1.3rem", color: "var(--text-primary)", margin: 0 }}>
                Pronunciation Report
              </h2>
            </div>
            <div id="modal-attempt-meta" style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
              Attempt #{attemptNum} • {dateStr} • {attempt.target_title || attempt.item_id || "Practice"}
            </div>
          </div>
          <button type="button" id="modal-btn-close" className="modal-close-icon" aria-label="Close report" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="history-modal-body">
          <div className="report-overview-card">
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div className={`score-badge-circle ${circleClass}`} style={{ width: "80px", height: "80px" }}>
                  <div className="score-num" style={{ fontSize: "1.8rem" }}>{score}</div>
                  <div className="score-label" style={{ fontSize: "0.66rem" }}>Score</div>
                </div>
                <div>
                  <div style={{ fontSize: "1.08rem", fontWeight: 600 }}>
                    {score >= 85 ? (
                      <span style={{ color: "var(--success)" }}>Accurate Articulation</span>
                    ) : score >= 60 ? (
                      <span style={{ color: "var(--warning)" }}>Minor Phonetic Shifts</span>
                    ) : (
                      <span style={{ color: "var(--danger)" }}>Needs Refinement</span>
                    )}
                  </div>
                  <div style={{ marginTop: "0.3rem" }}>
                    {errorCount === 0 ? (
                      <span className="badge-demo" style={{ background: "var(--success-bg)", color: "var(--success)", borderColor: "var(--success-border)" }}>
                        0 Errors Detected
                      </span>
                    ) : (
                      <span className="badge-demo" style={{ background: "var(--danger-bg)", color: "var(--danger)", borderColor: "var(--danger-border)" }}>
                        {errorCount} Phonetic Shift{errorCount === 1 ? "" : "s"} Found
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="utterance-comparison-box">
                <div className="utterance-row">
                  <span className="utterance-tag target-tag">Target:</span>
                  <span className="deva-text utterance-text" style={{ color: "var(--text-primary)", fontWeight: 500 }}>
                    {targetFull}{translit}
                  </span>
                </div>
                <div className="utterance-row" style={{ marginTop: "0.35rem" }}>
                  <span className="utterance-tag heard-tag">Heard:</span>
                  <span className="deva-text utterance-text" style={{ color: "var(--accent)", fontWeight: 500 }}>
                    {attempt.recognized_text || "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {charResults.length > 0 && (
            <div style={{ marginBottom: "1.5rem" }}>
              <h4 style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: "0.6rem" }}>
                Character Breakdown
              </h4>
              <div className="char-breakdown" style={{ justifyContent: "flex-start", marginBottom: "0.5rem" }}>
                {charResults.map((cr, idx) => (
                  <div
                    key={`${cr.char}-${idx}`}
                    className={`char-box deva-text ${cr.status === "correct" ? "char-correct" : cr.status === "error" ? "char-error" : ""}`}
                    title={
                      cr.status === "error"
                        ? `Expected '${cr.char}', heard '${cr.heard || ""}'`
                        : `Correctly articulated '${cr.char}'`
                    }
                  >
                    {cr.char}
                  </div>
                ))}
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                <span style={{ color: "var(--success)", fontWeight: 600 }}>● Green</span> = Match &nbsp;|&nbsp;{" "}
                <span style={{ color: "var(--danger)", fontWeight: 600 }}>● Red</span> = Placement shift
              </div>
            </div>
          )}

          <div style={{ marginBottom: "1.5rem" }}>
            <h4 style={{ fontSize: "0.95rem", color: "var(--text-primary)", fontWeight: 600, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <svg className="ui-icon" style={{ color: "var(--accent)" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" x2="21" y1="21" y2="16.65" />
              </svg>
              <span>Sound Diagnostics</span>
            </h4>

            <div className="error-list" style={{ margin: 0 }}>
              {errorCount === 0 ? (
                <div className="sutra-banner" style={{ background: "var(--success-bg)", borderLeftColor: "var(--success)", padding: "1.15rem" }}>
                  <div className="sutra-title" style={{ color: "var(--success)", fontSize: "1rem" }}>
                    Clean Articulation
                  </div>
                  <div className="sutra-text" style={{ color: "#065F46", fontSize: "0.9rem", fontWeight: 400, marginTop: "0.3rem", lineHeight: 1.5 }}>
                    No deviations found. Every phoneme matched its prescribed vocal placement and breath effort.
                  </div>
                </div>
              ) : (
                errors.map((err, idx) => {
                  const expSthana = err.expected_sthana_name || err.expected_sthana || "";
                  const hrdSthana = err.heard_sthana_name || err.heard_sthana || "";
                  return (
                    <div key={idx} className="report-error-card">
                      <div className="report-error-header">
                        <div className="deva-text" style={{ fontSize: "1.1rem", fontWeight: 500, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                          <span>#{idx + 1}:</span>
                          <span style={{ color: "var(--success)" }}>{err.expected_char || "—"}</span>
                          <span style={{ color: "var(--text-muted)" }}>→</span>
                          <span style={{ color: "var(--danger)" }}>{err.heard_char || "—"}</span>
                        </div>
                        <span className="badge-demo" style={{ background: "var(--danger-bg)", color: "var(--danger)", borderColor: "var(--danger-border)" }}>
                          {err.difference_summary || "Phonetic Shift"}
                        </span>
                      </div>

                      {(expSthana || hrdSthana) && (
                        <div className="sthana-comparison-row">
                          <div>
                            <span style={{ color: "var(--text-muted)", fontSize: "0.78rem", fontWeight: 600, marginRight: "0.3rem" }}>
                              Expected Site:
                            </span>
                            <span className="sthana-pill sthana-pill-expected">{expSthana || "Standard"}</span>
                          </div>
                          <div style={{ color: "var(--text-muted)" }}>→</div>
                          <div>
                            <span style={{ color: "var(--text-muted)", fontSize: "0.78rem", fontWeight: 600, marginRight: "0.3rem" }}>
                              Heard Site:
                            </span>
                            <span className="sthana-pill sthana-pill-heard">{hrdSthana || "Shifted"}</span>
                          </div>
                        </div>
                      )}

                      {err.expected_sutra && (
                        <div style={{ fontSize: "0.86rem", color: "var(--accent)", fontWeight: 500, margin: "0.4rem 0" }}>
                          <span>Panini Sutra: </span>
                          <span className="deva-text" style={{ color: "var(--text-primary)", fontSize: "0.94rem" }}>
                            {err.expected_sutra}
                          </span>
                        </div>
                      )}

                      <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.5, marginTop: "0.4rem" }}>
                        <strong style={{ fontWeight: 600 }}>Tip:</strong>{" "}
                        {err.corrective_tip || "Focus on gentle tongue contact and steady breath control."}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="tip-box" style={{ marginBottom: 0 }}>
            <div className="tip-header">
              <span>Guidance</span>
            </div>
            <div className="tip-content">
              {attempt.tip ||
                (errorCount === 0
                  ? "Great clarity across all sounds."
                  : "Focus on the highlighted vocal site and practice slowly.")}
            </div>
          </div>
        </div>

        <div className="history-modal-footer">
          <button
            type="button"
            className="btn btn-outline"
            style={{ borderColor: "var(--status-error-border)", color: "var(--status-error)", background: "var(--status-error-bg)", fontSize: "0.9rem" }}
            onClick={() => onDelete(attempt._id)}
          >
            <span>Delete This Record</span>
          </button>
          <button type="button" className="btn btn-secondary" style={{ fontSize: "0.9rem" }} onClick={onClose}>
            <span>Close Report</span>
          </button>
        </div>
      </div>
    </div>
  );
}
