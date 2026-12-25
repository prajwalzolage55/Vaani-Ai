"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ALL_SCRIPTURE_NODES,
  BEGINNER_PATH_STEPS,
  SCRIPTURE_ROOT,
  SHRUTI_NODES,
  SMRITI_NODES,
  type ScriptureNode,
} from "@/data/scriptureTree";
import { SCRIPTURE_EDITIONS } from "@/data/scriptureLibrary";
import { speakSanskritText } from "@/lib/speech";
import { useToast } from "@/context/ToastContext";

type TreeFilter = "all" | "beginner" | "shruti" | "smriti";

export default function ScripturesPage() {
  const { showToast } = useToast();
  const [selectedId, setSelectedId] = useState<string>("root");
  const [filterMode, setFilterMode] = useState<TreeFilter>("all");
  const [shrutiOpen, setShrutiOpen] = useState<boolean>(true);
  const [smritiOpen, setSmritiOpen] = useState<boolean>(true);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const selectedNode: ScriptureNode = useMemo(
    () => ALL_SCRIPTURE_NODES.find((n) => n.id === selectedId) || SCRIPTURE_ROOT,
    [selectedId]
  );

  const visibleShruti = useMemo(() => {
    if (filterMode === "smriti") return [];
    if (filterMode === "beginner") return SHRUTI_NODES.filter((n) => n.beginnerStart || n.id === "vedas");
    return SHRUTI_NODES;
  }, [filterMode]);

  const visibleSmriti = useMemo(() => {
    if (filterMode === "shruti") return [];
    if (filterMode === "beginner") return SMRITI_NODES.filter((n) => n.beginnerStart || n.id === "vedangas");
    return SMRITI_NODES;
  }, [filterMode]);

  function handleSpeakNode(node: ScriptureNode) {
    setPlayingId(node.id);
    speakSanskritText(node.sanskrit, {
      onNoVoice: () => showToast("Using browser voice for Sanskrit preview.", "info"),
      onEnd: () => setPlayingId(null),
    });
    setTimeout(() => setPlayingId((cur) => (cur === node.id ? null : cur)), 1400);
  }

  function handleSelectNode(nodeId: string) {
    setSelectedId(nodeId);
    if (SHRUTI_NODES.some((n) => n.id === nodeId)) setShrutiOpen(true);
    if (SMRITI_NODES.some((n) => n.id === nodeId)) setSmritiOpen(true);
  }

  return (
    <main className="st-page">
      {/* Clean Page Header */}
      <div className="pc-header" style={{ marginBottom: "1.25rem" }}>
        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--accent)", letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: "0.25rem" }}>
            Scripture Map
          </div>
          <h1 className="ui-display" style={{ fontSize: "clamp(1.7rem, 3vw, 2.2rem)", marginBottom: "0.25rem" }}>
            Tree of Hindu Scriptures
          </h1>
          <p className="ui-subtitle" style={{ fontSize: "0.9rem", maxWidth: "600px" }}>
            Select any box below to see what each scripture teaches and where a beginner should start.
          </p>
        </div>

        <div className="ui-segmented" role="group" aria-label="Filter Scripture Tree">
          {(
            [
              { id: "all", label: "Full Tree" },
              { id: "beginner", label: "Start Here" },
              { id: "shruti", label: "Shruti" },
              { id: "smriti", label: "Smriti" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`ui-seg-btn ${filterMode === tab.id ? "active" : ""}`}
              onClick={() => setFilterMode(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Beginner 3-Step Path */}
      <section aria-label="Beginner Starting Path" className="st-beginner-strip">
        {BEGINNER_PATH_STEPS.map((st) => (
          <button
            key={st.nodeId}
            type="button"
            className="st-step-card"
            onClick={() => {
              setFilterMode("all");
              handleSelectNode(st.nodeId);
            }}
          >
            <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--accent)" }}>{st.step}</span>
            <span style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--text-primary)" }}>{st.title}</span>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{st.desc}</span>
          </button>
        ))}
      </section>

      {/* Main Two-Column Tree + Details */}
      <div className="st-layout">
        <section className="ui-card" aria-label="Scripture Hierarchy Diagram" style={{ padding: "1.5rem" }}>
          <div className="st-tree-canvas">
            <button
              type="button"
              id="tree-node-root"
              className="st-root-btn mn-emerald-card"
              style={{
                minHeight: "auto",
                padding: "1.05rem 1.35rem",
                outline: selectedId === "root" ? "3px solid #fb923c" : "none",
              }}
              onClick={() => handleSelectNode("root")}
            >
              <div style={{ fontSize: "1.15rem", fontWeight: 600, color: "#ffffff" }}>
                {SCRIPTURE_ROOT.title}
              </div>
              <div className="deva-text" style={{ fontSize: "0.84rem", color: "#fb923c", marginTop: "0.15rem" }}>
                {SCRIPTURE_ROOT.sanskrit}
              </div>
            </button>

            {visibleShruti.length > 0 && visibleSmriti.length > 0 ? (
              <>
                <div className="st-stem-down" aria-hidden="true" />
                <div className="st-split-bar" aria-hidden="true" />
                <div className="st-split-drops" aria-hidden="true">
                  <span />
                  <span />
                </div>
              </>
            ) : (
              <div className="st-stem-down" aria-hidden="true" />
            )}

            <div
              className="st-branches-row"
              style={
                visibleShruti.length === 0 || visibleSmriti.length === 0
                  ? { gridTemplateColumns: "1fr" }
                  : undefined
              }
            >
              {/* SHRUTI */}
              {visibleShruti.length > 0 && (
                <div className="st-branch-col">
                  <button
                    type="button"
                    className="st-branch-pill shruti"
                    aria-expanded={shrutiOpen}
                    onClick={() => setShrutiOpen((v) => !v)}
                  >
                    <div>
                      <div style={{ fontSize: "0.94rem", fontWeight: 600 }}>Shruti</div>
                      <div className="deva-text" style={{ fontSize: "0.76rem", color: "var(--accent)" }}>श्रुतिः • Revealed</div>
                    </div>
                    <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                      {shrutiOpen ? "−" : "+"}
                    </span>
                  </button>

                  {shrutiOpen && (
                    <div className="st-tree-children">
                      {visibleShruti.map((node) => {
                        const isActive = selectedId === node.id;
                        return (
                          <button
                            key={node.id}
                            type="button"
                            id={`tree-node-${node.id}`}
                            className={`st-node-card ${isActive ? "active" : ""}`}
                            onClick={() => handleSelectNode(node.id)}
                          >
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                              <span style={{ fontSize: "0.94rem", fontWeight: 600 }}>{node.title}</span>
                              <span className="st-node-badge">{node.countBadge}</span>
                            </div>
                            <div className="deva-text" style={{ fontSize: "0.76rem", color: isActive ? "#fb923c" : "var(--text-muted)" }}>
                              {node.sanskrit}
                            </div>
                            <div style={{ fontSize: "0.78rem", color: isActive ? "rgba(255,255,255,0.78)" : "var(--text-secondary)" }}>
                              {node.shortHint}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* SMRITI */}
              {visibleSmriti.length > 0 && (
                <div className="st-branch-col">
                  <button
                    type="button"
                    className="st-branch-pill"
                    aria-expanded={smritiOpen}
                    onClick={() => setSmritiOpen((v) => !v)}
                  >
                    <div>
                      <div style={{ fontSize: "0.94rem", fontWeight: 600 }}>Smriti</div>
                      <div className="deva-text" style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>स्मृतिः • Tradition</div>
                    </div>
                    <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                      {smritiOpen ? "−" : "+"}
                    </span>
                  </button>

                  {smritiOpen && (
                    <div className="st-tree-children">
                      <div className="st-smriti-grid">
                        {visibleSmriti.map((node) => {
                          const isActive = selectedId === node.id;
                          return (
                            <button
                              key={node.id}
                              type="button"
                              id={`tree-node-${node.id}`}
                              className={`st-node-card ${isActive ? "active" : ""}`}
                              onClick={() => handleSelectNode(node.id)}
                            >
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.35rem", width: "100%" }}>
                                <span style={{ fontSize: "0.9rem", fontWeight: 600 }}>{node.title}</span>
                                <span className="st-node-badge">{node.countBadge}</span>
                              </div>
                              <div className="deva-text" style={{ fontSize: "0.74rem", color: isActive ? "#fb923c" : "var(--text-muted)" }}>
                                {node.sanskrit}
                              </div>
                              <div style={{ fontSize: "0.76rem", color: isActive ? "rgba(255,255,255,0.78)" : "var(--text-secondary)" }}>
                                {node.shortHint}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* RIGHT INSPECTOR */}
        <aside className="st-inspector-sticky" aria-label="Selected Scripture Details">
          <div className="ui-card" style={{ padding: "1.45rem" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.75rem", marginBottom: "1rem" }}>
              <div>
                <h2 className="ui-title" style={{ fontSize: "1.28rem" }}>{selectedNode.title}</h2>
                <div className="deva-text" style={{ fontSize: "0.88rem", color: "var(--accent)", marginTop: "0.15rem" }}>
                  {selectedNode.sanskrit}
                </div>
              </div>

              <button
                type="button"
                className="ui-btn ui-btn-secondary ui-btn-sm"
                onClick={() => handleSpeakNode(selectedNode)}
              >
                {playingId === selectedNode.id ? "Speaking" : "Listen"}
              </button>
            </div>

            <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: "1.1rem" }}>
              {selectedNode.overview}
            </p>

            <div style={{ marginBottom: "1.1rem" }}>
              <div style={{ fontSize: "0.74rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.45rem" }}>
                Inside This Category
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                {selectedNode.contains.map((line) => (
                  <div
                    key={line}
                    style={{
                      padding: "0.52rem 0.78rem",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--bg-subtle)",
                      fontSize: "0.84rem",
                      color: "var(--text-primary)",
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>

            <div className="sutra-banner" style={{ marginBottom: "1.1rem" }}>
              <div className="sutra-title">Where to Start</div>
              <div style={{ fontSize: "0.84rem", color: "var(--text-primary)", lineHeight: 1.55 }}>
                {selectedNode.whereToStart}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
              {selectedNode.vaaniLink && (
                <Link href={selectedNode.vaaniLink.href} className="ui-btn ui-btn-primary" style={{ width: "100%" }}>
                  {selectedNode.vaaniLink.label}
                </Link>
              )}

              {selectedNode.id === "itihasa" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                  {SCRIPTURE_EDITIONS.filter((ed) => ed.slug !== "108-upanishads" && ed.slug !== "4-vedas" && ed.slug !== "4-upavedas" && ed.slug !== "6-vedangas" && ed.slug !== "18-mahapuranas" && ed.slug !== "18-upapuranas" && ed.slug !== "dharmashastra-niti" && ed.slug !== "agamas-stotras" && ed.slug !== "6-darshanas").map((ed) => (
                    <Link
                      key={ed.slug}
                      href={`/scriptures/${ed.slug}`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "0.5rem",
                        padding: "0.62rem 0.85rem",
                        borderRadius: "var(--radius-sm)",
                        background: "var(--bg-subtle)",
                        border: "1px solid var(--border-subtle)",
                        textDecoration: "none",
                        color: "var(--text-primary)",
                        fontSize: "0.84rem",
                        fontWeight: 600,
                      }}
                    >
                      <span>{ed.title}</span>
                      <span style={{ fontSize: "0.75rem", color: "var(--accent)", whiteSpace: "nowrap" }}>
                        Read PDF →
                      </span>
                    </Link>
                  ))}
                </div>
              ) : selectedNode.id === "upanishads" ? (
                <Link
                  href="/scriptures/108-upanishads"
                  className="ui-btn ui-btn-primary"
                  style={{ width: "100%" }}
                >
                  Read 108 Upanishads &amp; Gita Press PDFs →
                </Link>
              ) : selectedNode.id === "vedas" ? (
                <Link
                  href="/scriptures/4-vedas"
                  className="ui-btn ui-btn-primary"
                  style={{ width: "100%" }}
                >
                  Read All 4 Vedas &amp; Gita Press PDFs →
                </Link>
              ) : selectedNode.id === "upavedas" ? (
                <Link
                  href="/scriptures/4-upavedas"
                  className="ui-btn ui-btn-primary"
                  style={{ width: "100%" }}
                >
                  Read All 4 Upavedas PDFs →
                </Link>
              ) : selectedNode.id === "vedangas" ? (
                <Link
                  href="/scriptures/6-vedangas"
                  className="ui-btn ui-btn-primary"
                  style={{ width: "100%" }}
                >
                  Read All 6 Vedangas PDFs →
                </Link>
              ) : selectedNode.id === "mahapuranas" ? (
                <Link
                  href="/scriptures/18-mahapuranas"
                  className="ui-btn ui-btn-primary"
                  style={{ width: "100%" }}
                >
                  Read All 18 Mahapuranas PDFs →
                </Link>
              ) : selectedNode.id === "upapuranas" ? (
                <Link
                  href="/scriptures/18-upapuranas"
                  className="ui-btn ui-btn-primary"
                  style={{ width: "100%" }}
                >
                  Read 18 Upapuranas PDFs →
                </Link>
              ) : selectedNode.id === "dharmashastra" ? (
                <Link
                  href="/scriptures/dharmashastra-niti"
                  className="ui-btn ui-btn-primary"
                  style={{ width: "100%" }}
                >
                  Read Dharma &amp; Niti PDFs →
                </Link>
              ) : selectedNode.id === "agamas" ? (
                <Link
                  href="/scriptures/agamas-stotras"
                  className="ui-btn ui-btn-primary"
                  style={{ width: "100%" }}
                >
                  Read Agamas &amp; Stotras PDFs →
                </Link>
              ) : selectedNode.id === "darsanas" ? (
                <Link
                  href="/scriptures/6-darshanas"
                  className="ui-btn ui-btn-primary"
                  style={{ width: "100%" }}
                >
                  Read All 6 Darshanas PDFs →
                </Link>
              ) : (
                selectedNode.id !== "root" && (
                  <div
                    style={{
                      padding: "0.6rem 0.85rem",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--bg-subtle)",
                      fontSize: "0.78rem",
                      color: "var(--text-muted)",
                      textAlign: "center",
                    }}
                  >
                    Full text list for {selectedNode.title} will open on the next page.
                  </div>
                )
              )}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
