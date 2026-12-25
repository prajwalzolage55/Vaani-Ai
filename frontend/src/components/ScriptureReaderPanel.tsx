"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import type { ScriptureEdition } from "@/data/scriptureLibrary";

export default function ScriptureReaderPanel({ scripture }: { scripture: ScriptureEdition }) {
  const { user, loading } = useAuth();
  const [activeIndex, setActiveIndex] = useState(0);
  const readerRef = useRef<HTMLElement>(null);

  const activeVolume = scripture.volumes[activeIndex] || scripture.volumes[0];
  const activeEmbedUrl = activeVolume?.embedUrl || scripture.embedUrl;
  const loginHref = `/login?next=${encodeURIComponent(`/scriptures/${scripture.slug}`)}`;

  function handleReadVolume(index: number) {
    setActiveIndex(index);
    readerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      {/* Embedded Online PDF Reader (Login Required) */}
      <section
        ref={readerRef}
        aria-label="Online PDF Reader"
        className="ui-card"
        style={{ padding: "0.75rem", marginBottom: "1.75rem", overflow: "hidden", scrollMarginTop: "84px" }}
      >
        {loading ? (
          <div
            style={{
              minHeight: "360px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              gap: "0.6rem",
              color: "var(--text-muted)",
              fontSize: "0.9rem",
            }}
          >
            <div className="spinner" />
            <span>Checking your session...</span>
          </div>
        ) : !user ? (
          <div
            id="scripture-login-gate"
            style={{
              minHeight: "360px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: "3rem 1.5rem",
              borderRadius: "var(--radius-md)",
              background: "var(--bg-subtle)",
              border: "1px solid var(--border-subtle)",
              gap: "0.85rem",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "14px",
                background: "var(--accent-soft)",
                border: "1px solid var(--accent-border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent)",
              }}
              aria-hidden="true"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <h2 className="ui-title" style={{ fontSize: "1.35rem" }}>
              Sign in to read {scripture.title}
            </h2>
            <p style={{ fontSize: "0.92rem", color: "var(--text-secondary)", maxWidth: "460px", lineHeight: 1.6 }}>
              Create a free VaaniAI account or sign in to read full scriptures inline and download PDFs — completely free.
            </p>
            <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", justifyContent: "center", marginTop: "0.35rem" }}>
              <Link href={loginHref} className="ui-btn ui-btn-primary">
                Sign In to Read Free →
              </Link>
              <Link href="/scriptures" className="ui-btn ui-btn-secondary">
                Back to Scripture Tree
              </Link>
            </div>
          </div>
        ) : (
          <>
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
          </>
        )}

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
            {user ? "Read or Download PDFs" : "Available Volumes (Sign In Required)"}
          </h2>
          <p style={{ fontSize: "0.84rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
            {user ? (
              <>
                Click <strong>Read Here</strong> to open any book inside the reader above, or download the PDF directly.
              </>
            ) : (
              "Sign in free to unlock inline reading and direct PDF downloads for all volumes below."
            )}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {scripture.volumes.map((vol, idx) => {
              const isReading = user && idx === activeIndex;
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
                  {user ? (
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
                  ) : (
                    <span
                      style={{
                        color: "var(--text-primary)",
                        fontSize: "0.88rem",
                        fontWeight: 600,
                        flex: "1 1 200px",
                      }}
                    >
                      {vol.label}
                    </span>
                  )}

                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    {user ? (
                      <>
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
                      </>
                    ) : (
                      <Link href={loginHref} className="ui-btn ui-btn-secondary ui-btn-sm">
                        Sign In to Read
                      </Link>
                    )}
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
