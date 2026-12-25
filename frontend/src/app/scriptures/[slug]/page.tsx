import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import "@/styles/scriptures-reader.css";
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
    title: `${scripture.title} — PDF Reader`,
    description: `${scripture.subtitle}. Read online or download the archival ${scripture.publisher} edition (${scripture.languages}) for free.`,
    alternates: { canonical: `/scriptures/${scripture.slug}` },
    openGraph: {
      title: `${scripture.title} | VaaniAI`,
      description: `${scripture.subtitle} — ${scripture.languages}. Read online inside VaaniAI.`,
      url: `/scriptures/${scripture.slug}`,
    },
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
  const volumeCount = scripture.volumes.length;

  return (
    <main className="sr-shell">
      <nav aria-label="Breadcrumb" className="sr-breadcrumb">
        <Link href="/scriptures">← Tree of Scriptures</Link>
        <span aria-hidden="true">/</span>
        <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>
          {scripture.title}
        </span>
      </nav>

      <header className="sr-hero">
        <div className="sr-eyebrow">{scripture.publisher}</div>
        <div className="sr-title-row">
          <h1 className="sr-title">{scripture.title}</h1>
          <span className="sr-sanskrit">{scripture.sanskrit}</span>
        </div>
        <p className="sr-desc">{scripture.description}</p>
        <div className="sr-meta-strip">
          <span className="sr-meta-item">
            <strong>{volumeCount}</strong> {volumeCount === 1 ? "Edition" : "Volumes"}
          </span>
          <span className="sr-meta-item">
            Languages: <strong>{scripture.languages}</strong>
          </span>
          <span className="sr-meta-item">
            Access: <strong>Free · Sign in required</strong>
          </span>
        </div>
      </header>

      <ScriptureReaderPanel scripture={scripture} />

      <section aria-label="Explore More Scriptures">
        <div className="sr-more-head">Explore More Scriptures</div>
        <div className="sr-more-grid">
          {others.map((other) => (
            <Link
              key={other.slug}
              href={`/scriptures/${other.slug}`}
              className="sr-more-card"
            >
              <span className="sr-more-title">{other.title} →</span>
              <span className="deva-text sr-more-sanskrit">{other.sanskrit}</span>
              <span className="sr-more-sub">
                {other.volumes.length} {other.volumes.length === 1 ? "PDF" : "PDFs"} · {other.languages}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
