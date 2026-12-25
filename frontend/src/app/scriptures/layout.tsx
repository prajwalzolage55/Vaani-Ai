import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tree of Hindu Scriptures — Vedas, Upanishads, Epics & Puranas",
  description:
    "Interactive map of Hindu Dharma scriptures: 4 Vedas, 108 Upanishads, Bhagavad Gita, Ramayana, Mahabharata (Gita Press & BORI), 18 Mahapuranas, 6 Darshanas, 6 Vedangas, 4 Upavedas, and more.",
  alternates: { canonical: "/scriptures" },
  openGraph: {
    title: "Tree of Hindu Scriptures | VaaniAI",
    description:
      "Explore every branch of Hindu scriptures visually and read classic editions inside VaaniAI.",
    url: "/scriptures",
  },
};

export default function ScripturesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
