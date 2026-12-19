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
      onNoVoice: () => showToast("Using browser speech voice for Sanskrit pronunciation.", "info"),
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
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.3rem" }}>
            Sanātana Dharma • Beginner-Friendly Map
          </div>
          <h1 className="ui-display" style={{ fontSize: "clamp(1.75rem, 3.2vw, 2.35rem)", marginBottom: "0.25rem" }}>
            Tree of Hindu Scriptures <span className="deva-text" style={{ color: "var(--accent)" }}>(शास्त्र वृक्षः)</span>
          </h1>
          <p className="ui-subtitle" style={{ fontSize: "0.9rem", maxWidth: "660px" }}>
            New to Hindu scriptures? Click any box in the tree to understand what it covers and where a beginner should start.
          </p>
        </div>

        <div className="ui-segmented" role="group" aria-label="Filter Scripture Tree">
          {(
            [
              { id: "all", label: "Full Tree" },
              { id: "beginner", label: "Start Here" },
              { id: "shruti", label: "Śruti" },
              { id: "smriti", label: "Smṛti" },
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

      {/* Beginner 3-Step Path Strip */}
      <section aria-label="Recommended Beginner Starting Path" className="st-beginner-strip">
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
            <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--accent)" }}>{st.step}</span>
            <strong style={{ fontSize: "0.94rem", color: "var(--text-primary)" }}>{st.title}</strong>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{st.desc}</span>
          </button>
        ))}
      </section>

      {/* Main Two-Column Tree Diagram + Inspector */}
      <div className="st-layout">
        {/* LEFT: Interactive Diagrammatic Tree */}
        <section className="ui-card" aria-label="Scripture Hierarchy Diagram" style={{ padding: "1.5rem" }}>
          <div className="st-tree-canvas">
            {/* Root Node */}
            <button
              type="button"
              id="tree-node-root"
              className="st-root-btn mn-emerald-card"
              style={{
                minHeight: "auto",
                padding: "1.1rem 1.35rem",
                outline: selectedId === "root" ? "3px solid #fb923c" : "none",
              }}
              onClick={() => handleSelectNode("root")}
            >
              <div style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.06em", color: "#fb923c", textTransform: "uppercase" }}>
                Root of Knowledge
              </div>
              <div style={{ fontSize: "1.22rem", fontWeight: 700, color: "#ffffff", marginTop: "0.15rem" }}>
                {SCRIPTURE_ROOT.title}
              </div>
              <div className="deva-text" style={{ fontSize: "0.88rem", color: "rgba(255,255,255,0.78)" }}>
                {SCRIPTURE_ROOT.sanskrit}
              </div>
            </button>

            {/* Tree Connector Split */}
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

            {/* Two Branches Side by Side */}
            <div
              className="st-branches-row"
              style={
                visibleShruti.length === 0 || visibleSmriti.length === 0
                  ? { gridTemplateColumns: "1fr" }
                  : undefined
              }
            >
              {/* BRANCH 1: SHRUTI */}
              {visibleShruti.length > 0 && (
                <div className="st-branch-col">
                  <button
                    type="button"
                    className="st-branch-pill shruti"
                    aria-expanded={shrutiOpen}
                    onClick={() => setShrutiOpen((v) => !v)}
                  >
                    <div>
                      <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--accent)" }}>BRANCH 1 • HEARD</div>
                      <div style={{ fontSize: "0.96rem" }}>Śruti (श्रुतिः)</div>
                    </div>
                    <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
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
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.4rem", width: "100%" }}>
                              <span className="st-node-badge">{node.countBadge}</span>
                              {node.beginnerStart && (
                                <span style={{ fontSize: "0.66rem", fontWeight: 700, color: isActive ? "#fde68a" : "#16a34a" }}>
                                  ★ Beginner Friendly
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: "0.96rem", fontWeight: 700 }}>{node.title}</div>
                            <div className="deva-text" style={{ fontSize: "0.78rem", color: isActive ? "#fb923c" : "var(--text-muted)" }}>
                              {node.sanskrit}
                            </div>
                            <div style={{ fontSize: "0.76rem", color: isActive ? "rgba(255,255,255,0.75)" : "var(--text-secondary)" }}>
                              {node.shortHint}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* BRANCH 2: SMRITI */}
              {visibleSmriti.length > 0 && (
                <div className="st-branch-col">
                  <button
                    type="button"
                    className="st-branch-pill"
                    aria-expanded={smritiOpen}
                    onClick={() => setSmritiOpen((v) => !v)}
                  >
                    <div>
                      <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--text-muted)" }}>BRANCH 2 • REMEMBERED</div>
                      <div style={{ fontSize: "0.96rem" }}>Smṛti (स्मृतिः)</div>
                    </div>
                    <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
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
                                <span className="st-node-badge">{node.countBadge}</span>
                                {node.beginnerStart && (
                                  <span style={{ fontSize: "0.66rem", fontWeight: 700, color: isActive ? "#fde68a" : "#16a34a" }}>
                                    ★ Start Here
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: "0.92rem", fontWeight: 700 }}>{node.title}</div>
                              <div className="deva-text" style={{ fontSize: "0.75rem", color: isActive ? "#fb923c" : "var(--text-muted)" }}>
                                {node.sanskrit}
                              </div>
                              <div style={{ fontSize: "0.74rem", color: isActive ? "rgba(255,255,255,0.75)" : "var(--text-secondary)", lineHeight: 1.35 }}>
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

        {/* RIGHT: Clean Node Inspector */}
        <aside className="st-inspector-sticky" aria-label="Selected Scripture Overview">
          <div className="ui-card" style={{ padding: "1.45rem" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.75rem", marginBottom: "1rem" }}>
              <div>
                <span
                  style={{
                    display: "inline-block",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                    padding: "0.18rem 0.6rem",
                    borderRadius: "var(--radius-pill)",
                    background: "var(--lime-soft)",
                    color: "var(--accent)",
                    marginBottom: "0.45rem",
                  }}
                >
                  {selectedNode.branch === "root"
                    ? "Overview"
                    : selectedNode.branch === "shruti"
                    ? "Śruti Branch"
                    : "Smṛti Branch"}{" "}
                  • {selectedNode.countBadge}
                </span>
                <h2 className="ui-title" style={{ fontSize: "1.32rem" }}>{selectedNode.title}</h2>
                <div className="deva-text" style={{ fontSize: "0.95rem", color: "var(--accent)", fontWeight: 600 }}>
                  {selectedNode.sanskrit}
                </div>
              </div>

              <button
                type="button"
                className="ui-btn ui-btn-secondary ui-btn-sm"
                onClick={() => handleSpeakNode(selectedNode)}
                title={`Listen to ${selectedNode.sanskrit}`}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
                <span>{playingId === selectedNode.id ? "Speaking" : "Listen"}</span>
              </button>
            </div>

            <p style={{ fontSize: "0.89rem", color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: "1.1rem" }}>
              {selectedNode.overview}
            </p>

            <div style={{ marginBottom: "1.1rem" }}>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.45rem" }}>
                What&apos;s Inside
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                {selectedNode.contains.map((line) => (
                  <div
                    key={line}
                    style={{
                      padding: "0.52rem 0.75rem",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--bg-subtle)",
                      fontSize: "0.82rem",
                      color: "var(--text-primary)",
                      fontWeight: 500,
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>

            <div className="sutra-banner" style={{ marginBottom: "1.1rem" }}>
              <div className="sutra-title">Where to Start</div>
              <div style={{ fontSize: "0.83rem", color: "var(--text-primary)", lineHeight: 1.5 }}>
                {selectedNode.whereToStart}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
              {selectedNode.vaaniLink && (
                <Link href={selectedNode.vaaniLink.href} className="ui-btn ui-btn-primary" style={{ width: "100%" }}>
                  {selectedNode.vaaniLink.label}
                </Link>
              )}

              {selectedNode.id !== "root" && (
                <div
                  style={{
                    padding: "0.65rem 0.85rem",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--bg-subtle)",
                    border: "1px dashed var(--border-strong)",
                    fontSize: "0.78rem",
                    color: "var(--text-muted)",
                    textAlign: "center",
                  }}
                >
                  Next step: clicking <strong>{selectedNode.title}</strong> will open its full dedicated page (`/scriptures/{selectedNode.slug}`).
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
