"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import type { ScriptureEdition } from "@/data/scriptureLibrary";

export default function ScriptureReaderPanel({ scripture }: { scripture: ScriptureEdition }) {
  const { user, loading } = useAuth();
  const [activeIndex, setActiveIndex] = useState(0);
  const [query, setQuery] = useState("");
  const readerRef = useRef<HTMLElement>(null);

  const totalVolumes = scripture.volumes.length;
  const activeVolume = scripture.volumes[activeIndex] || scripture.volumes[0];
  const activeEmbedUrl = activeVolume?.embedUrl || scripture.embedUrl;
  const loginHref = `/login?next=${encodeURIComponent(`/scriptures/${scripture.slug}`)}`;
  const showSearch = totalVolumes > 4;

  const filteredVolumes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scripture.volumes
      .map((vol, originalIndex) => ({ vol, originalIndex }))
      .filter(({ vol }) => !q || vol.label.toLowerCase().includes(q));
  }, [scripture.volumes, query]);

  function handleReadVolume(index: number) {
    setActiveIndex(index);
    readerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      {/* Reading Room (Book-Flip Reader kept intact; Login Required) */}
      <section ref={readerRef} aria-label="Online Book Reader" className="sr-reader-card">
        {loading ? (
          <div className="sr-gate">
            <div className="spinner" />
            <span style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>Checking your session...</span>
          </div>
        ) : !user ? (
          <div id="scripture-login-gate" className="sr-gate">
            <div className="sr-gate-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <h2 className="sr-gate-title">Sign in to read {scripture.title}</h2>
            <p className="sr-gate-text">
              Create a free VaaniAI account or sign in to flip through all{" "}
              <strong>{totalVolumes} {totalVolumes === 1 ? "edition" : "volumes"}</strong> right inside the reader and download PDFs — completely free.
            </p>
            <div className="sr-gate-actions">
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
            <div className="sr-reader-toolbar">
              <div className="sr-now-reading">
                <span className="sr-now-kicker">Now Reading</span>
                <span className="sr-now-title">{activeVolume?.label || scripture.title}</span>
              </div>

              <div className="sr-toolbar-actions">
                {totalVolumes > 1 && (
                  <div className="sr-nav-group" role="group" aria-label="Switch volume">
                    <button
                      type="button"
                      className="sr-nav-btn"
                      disabled={activeIndex <= 0}
                      onClick={() => handleReadVolume(Math.max(0, activeIndex - 1))}
                      aria-label="Previous volume"
                    >
                      ‹ Prev
                    </button>
                    <span className="sr-nav-count">
                      {activeIndex + 1} / {totalVolumes}
                    </span>
                    <button
                      type="button"
                      className="sr-nav-btn"
                      disabled={activeIndex >= totalVolumes - 1}
                      onClick={() => handleReadVolume(Math.min(totalVolumes - 1, activeIndex + 1))}
                      aria-label="Next volume"
                    >
                      Next ›
                    </button>
                  </div>
                )}

                {activeVolume && (
                  <a
                    href={activeVolume.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ui-btn ui-btn-secondary ui-btn-sm"
                  >
                    Download PDF ({activeVolume.size})
                  </a>
                )}
              </div>
            </div>

            <div className="sr-iframe-wrap">
              <iframe
                key={activeEmbedUrl}
                src={activeEmbedUrl}
                title={`${activeVolume?.label || scripture.title} — ${scripture.publisher}`}
                className="sr-iframe"
                allowFullScreen
                loading="lazy"
              />
            </div>
          </>
        )}

        <div className="sr-reader-footer">
          <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem", flex: "1 1 320px" }}>
            <span>
              <strong>Source &amp; Credit:</strong> {scripture.publisher} · Hosted on{" "}
              <a
                href={scripture.archivePageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sr-portal-link"
              >
                Internet Archive
              </a>
              . VaaniAI does not host these PDFs.
            </span>
            <span>
              {scripture.note}{" "}
              <a href="mailto:prajwalzolage55@gmail.com?subject=VaaniAI%20Scripture%20Removal%20Request" className="sr-portal-link">
                Removal request
              </a>
              {" · "}
              <Link href="/terms" className="sr-portal-link">
                Copyright notice
              </Link>
            </span>
          </div>
          <a
            href={scripture.gitaPressPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sr-portal-link"
          >
            Gita Press Free E-Books →
          </a>
        </div>
      </section>

      {/* Stacked Responsive Volume Shelf + Structure Breakdown */}
      <div className="sr-panel-stack">
        <section className="sr-section-card" aria-label="Volumes and downloads">
          <div className="sr-section-head">
            <div>
              <h2 className="sr-section-title">
                {user ? "Volumes & PDF Downloads" : `Included Volumes (${totalVolumes})`}
              </h2>
              <p className="sr-section-sub">
                {user
                  ? "Select any volume to flip through it in the reader above, or download its PDF."
                  : "Sign in free to unlock inline reading and direct PDF downloads."}
              </p>
            </div>

            {showSearch && (
              <input
                type="search"
                id="scripture-volume-search"
                name="volume-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search volumes..."
                aria-label="Filter volumes"
                className="sr-search-input"
              />
            )}
          </div>

          {filteredVolumes.length === 0 ? (
            <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", padding: "1rem 0" }}>
              No volumes matched “{query}”.
            </p>
          ) : (
            <div className="sr-volume-list">
              {filteredVolumes.map(({ vol, originalIndex }) => {
                const isReading = Boolean(user) && originalIndex === activeIndex;
                const displayNum = String(originalIndex + 1).padStart(2, "0");
                return (
                  <div
                    key={vol.url}
                    className={`sr-volume-row ${isReading ? "is-active" : ""}`}
                  >
                    <div className="sr-vol-main">
                      <span className="sr-vol-index">{displayNum}</span>
                      {user ? (
                        <button
                          type="button"
                          onClick={() => handleReadVolume(originalIndex)}
                          className="sr-vol-label-btn"
                        >
                          <span>{vol.label}</span>
                          <span className="sr-vol-size">PDF · {vol.size}</span>
                        </button>
                      ) : (
                        <span className="sr-vol-label-text">
                          <span>{vol.label}</span>
                          <span className="sr-vol-size">PDF · {vol.size}</span>
                        </span>
                      )}
                    </div>

                    <div className="sr-vol-actions">
                      {user ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleReadVolume(originalIndex)}
                            className={isReading ? "ui-btn ui-btn-primary ui-btn-sm" : "ui-btn ui-btn-secondary ui-btn-sm"}
                          >
                            {isReading ? "Reading" : "Read Here"}
                          </button>
                          <a
                            href={vol.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="sr-dl-icon-btn"
                            title={`Download PDF (${vol.size})`}
                            aria-label={`Download ${vol.label} PDF`}
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="7 10 12 15 17 10" />
                              <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                          </a>
                        </>
                      ) : (
                        <Link href={loginHref} className="ui-btn ui-btn-secondary ui-btn-sm">
                          Sign In
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="sr-section-card" aria-label="Scripture structure">
          <div className="sr-section-head">
            <div>
              <h2 className="sr-section-title">{scripture.structureLabel}</h2>
              <p className="sr-section-sub">Traditional organization of this scripture.</p>
            </div>
          </div>
          <div className="sr-structure-grid">
            {scripture.structureItems.map((item) => (
              <div key={item} className="sr-structure-item">
                {item}
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
