import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  SCRIPTURE_EDITIONS,
  getScriptureBySlug,
} from "@/data/scriptureLibrary";
import ScriptureReaderPanel from "@/components/ScriptureReaderPanel";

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

      <ScriptureReaderPanel scripture={scripture} />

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
