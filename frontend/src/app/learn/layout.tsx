import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Study Hub — Classical Sanskrit Phonetics & Pāṇinīya Śikṣā",
  description:
    "Learn classical Sanskrit phonetics, places of articulation (Sthāna), voicing, aspiration, and Vedic heritage through structured study notes.",
  alternates: { canonical: "/learn" },
  openGraph: {
    title: "Sanskrit Study Hub | VaaniAI",
    description:
      "Structured classical Sanskrit phonetics notes grounded in Pāṇinīya Śikṣā.",
    url: "/learn",
  },
};

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return children;
}
