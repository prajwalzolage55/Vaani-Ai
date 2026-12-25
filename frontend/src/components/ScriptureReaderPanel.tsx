"use client";

import React, { useRef, useState } from "react";
import type { ScriptureEdition } from "@/data/scriptureLibrary";

export default function ScriptureReaderPanel({ scripture }: { scripture: ScriptureEdition }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const readerRef = useRef<HTMLElement>(null);

  const activeVolume = scripture.volumes[activeIndex] || scripture.volumes[0];
  const activeEmbedUrl = activeVolume?.embedUrl || scripture.embedUrl;

  function handleReadVolume(index: number) {
    setActiveIndex(index);
    readerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      {/* Embedded Online PDF Reader */}
      <section
        ref={readerRef}
        aria-label="Online PDF Reader"
        className="ui-card"
        style={{ padding: "0.75rem", marginBottom: "1.75rem", overflow: "hidden", scrollMarginTop: "84px" }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
            padding: "0.35rem 0.5rem 0.65rem",
          }}
        >
          <div style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--text-primary)" }}>
            Now Reading:{" "}
            <span style={{ color: "var(--accent)" }}>
              {activeVolume?.label || scripture.title}
            </span>
          </div>
          {activeVolume && (
            <a
              href={activeVolume.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-btn ui-btn-secondary ui-btn-sm"
            >
              Download This PDF ({activeVolume.size}) ↗
            </a>
          )}
        </div>

        <iframe
          key={activeEmbedUrl}
          src={activeEmbedUrl}
          title={`${activeVolume?.label || scripture.title} — ${scripture.publisher}`}
          style={{
            width: "100%",
            height: "720px",
            border: "none",
            borderRadius: "var(--radius-md)",
            background: "#f0ebe3",
          }}
          allowFullScreen
          loading="lazy"
        />

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
            padding: "0.7rem 0.5rem 0.25rem",
            fontSize: "0.8rem",
            color: "var(--text-muted)",
          }}
        >
          <span>{scripture.note}</span>
          <a
            href={scripture.gitaPressPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--accent)", fontWeight: 600, textDecoration: "none" }}
          >
            Gita Press Free E-Books Portal →
          </a>
        </div>
      </section>

      {/* Two-Column Volume Switcher/Downloads + Structure */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "1.25rem",
          marginBottom: "2.25rem",
        }}
      >
        <section className="ui-card" style={{ padding: "1.4rem" }}>
          <h2 className="ui-title" style={{ fontSize: "1.12rem", marginBottom: "0.3rem" }}>
            Read or Download PDFs
          </h2>
          <p style={{ fontSize: "0.84rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
            Click <strong>Read Here</strong> to open any book inside the reader above, or download the PDF directly.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {scripture.volumes.map((vol, idx) => {
              const isReading = idx === activeIndex;
              const canSwitchInPage = Boolean(vol.embedUrl);
              return (
                <div
                  key={vol.url}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                    flexWrap: "wrap",
                    padding: "0.75rem 0.95rem",
                    borderRadius: "var(--radius-sm)",
                    background: isReading ? "var(--accent-soft)" : "var(--bg-subtle)",
                    border: `1px solid ${isReading ? "var(--accent-border)" : "var(--border-subtle)"}`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleReadVolume(idx)}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      textAlign: "left",
                      cursor: "pointer",
                      color: isReading ? "var(--accent)" : "var(--text-primary)",
                      fontSize: "0.88rem",
                      fontWeight: 600,
                      flex: "1 1 200px",
                    }}
                  >
                    {vol.label}
                  </button>

                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    {canSwitchInPage && (
                      <button
                        type="button"
                        onClick={() => handleReadVolume(idx)}
                        className={isReading ? "ui-btn ui-btn-primary ui-btn-sm" : "ui-btn ui-btn-secondary ui-btn-sm"}
                      >
                        {isReading ? "Reading" : "Read Here"}
                      </button>
                    )}
                    <a
                      href={vol.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        fontSize: "0.78rem",
                        fontWeight: 600,
                        color: "var(--accent)",
                        textDecoration: "none",
                        whiteSpace: "nowrap",
                      }}
                    >
                      PDF · {vol.size} ↗
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="ui-card" style={{ padding: "1.4rem" }}>
          <h2 className="ui-title" style={{ fontSize: "1.12rem", marginBottom: "0.3rem" }}>
            {scripture.structureLabel}
          </h2>
          <p style={{ fontSize: "0.84rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
            Complete traditional structure of this scripture.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: "0.45rem" }}>
            {scripture.structureItems.map((item) => (
              <div
                key={item}
                style={{
                  padding: "0.48rem 0.7rem",
                  borderRadius: "var(--radius-sm)",
                  background: "var(--bg-subtle)",
                  fontSize: "0.82rem",
                  color: "var(--text-primary)",
                }}
              >
                {item}
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
