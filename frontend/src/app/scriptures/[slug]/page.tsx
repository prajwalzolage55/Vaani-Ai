import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  GITA_PRESS_FREE_PORTAL,
  SCRIPTURE_EDITIONS,
  getScriptureBySlug,
} from "@/data/scriptureLibrary";

export function generateStaticParams() {
  return SCRIPTURE_EDITIONS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const scripture = getScriptureBySlug(slug);
  if (!scripture) return { title: "Scripture Not Found" };
  return {
    title: `${scripture.title} — Gita Press PDF Reader`,
    description: `${scripture.subtitle}. Read online or download the archival ${scripture.publisher} edition (${scripture.languages}) for free.`,
  };
}

export default async function ScriptureReaderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const scripture = getScriptureBySlug(slug);
  if (!scripture) notFound();

  const others = SCRIPTURE_EDITIONS.filter((s) => s.slug !== scripture.slug);

  return (
    <main className="st-page" style={{ maxWidth: "1240px", margin: "0 auto", padding: "2.5rem 1.5rem 4.5rem" }}>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.84rem", color: "var(--text-muted)", marginBottom: "1.25rem" }}>
        <Link href="/scriptures" style={{ color: "var(--accent)", textDecoration: "none", fontWeight: 600 }}>
          ← Tree of Scriptures
        </Link>
        <span>/</span>
        <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>{scripture.title}</span>
      </nav>

      {/* Header */}
      <header style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "1.25rem", marginBottom: "1.75rem" }}>
        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--accent)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "0.3rem" }}>
            {scripture.publisher} · {scripture.languages}
          </div>
          <h1 className="ui-display" style={{ fontSize: "clamp(1.8rem, 3.4vw, 2.6rem)", lineHeight: 1.12, marginBottom: "0.35rem" }}>
            {scripture.title}
          </h1>
          <div className="deva-text" style={{ fontSize: "1.1rem", color: "var(--accent)", marginBottom: "0.5rem" }}>
            {scripture.sanskrit}
          </div>
          <p style={{ fontSize: "0.95rem", color: "var(--text-secondary)", lineHeight: 1.6, maxWidth: "700px" }}>
            {scripture.description}
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <a
            href={scripture.volumes[0].url}
            target="_blank"
            rel="noopener noreferrer"
            className="ui-btn ui-btn-primary"
          >
            Download PDF ({scripture.volumes[0].size})
          </a>
          <a
            href={scripture.archivePageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ui-btn ui-btn-secondary"
          >
            Open on Archive.org
          </a>
        </div>
      </header>

      {/* Embedded Online PDF Reader */}
      <section aria-label="Online PDF Reader" className="ui-card" style={{ padding: "0.75rem", marginBottom: "1.75rem", overflow: "hidden" }}>
        <iframe
          src={scripture.embedUrl}
          title={`${scripture.title} — ${scripture.publisher}`}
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
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", padding: "0.7rem 0.5rem 0.25rem", fontSize: "0.8rem", color: "var(--text-muted)" }}>
          <span>{scripture.note}</span>
          <a
            href={GITA_PRESS_FREE_PORTAL}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--accent)", fontWeight: 600, textDecoration: "none" }}
          >
            Gita Press Free E-Books Portal →
          </a>
        </div>
      </section>

      {/* Two-Column Download Volumes + Structure */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.25rem", marginBottom: "2.25rem" }}>
        <section className="ui-card" style={{ padding: "1.4rem" }}>
          <h2 className="ui-title" style={{ fontSize: "1.12rem", marginBottom: "0.3rem" }}>
            Download Gita Press PDFs
          </h2>
          <p style={{ fontSize: "0.84rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
            Direct archival PDF downloads from Internet Archive.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {scripture.volumes.map((vol) => (
              <a
                key={vol.url}
                href={vol.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                  padding: "0.75rem 0.95rem",
                  borderRadius: "var(--radius-sm)",
                  background: "var(--bg-subtle)",
                  border: "1px solid var(--border-subtle)",
                  textDecoration: "none",
                  color: "var(--text-primary)",
                }}
              >
                <span style={{ fontSize: "0.88rem", fontWeight: 600 }}>{vol.label}</span>
                <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--accent)", whiteSpace: "nowrap" }}>
                  PDF · {vol.size} ↗
                </span>
              </a>
            ))}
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

      {/* Explore Other Epics */}
      <section aria-label="Other Epics and Scriptures">
        <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.75rem" }}>
          Explore More Scriptures
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1rem" }}>
          {others.map((other) => (
            <Link
              key={other.slug}
              href={`/scriptures/${other.slug}`}
              className="ui-card"
              style={{
                padding: "1.2rem 1.35rem",
                textDecoration: "none",
                color: "inherit",
                display: "flex",
                flexDirection: "column",
                gap: "0.25rem",
              }}
            >
              <span style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)" }}>
                {other.title} →
              </span>
              <span className="deva-text" style={{ fontSize: "0.88rem", color: "var(--accent)" }}>
                {other.sanskrit}
              </span>
              <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                {other.subtitle} · {other.languages}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
