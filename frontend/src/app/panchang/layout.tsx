import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Daily Hindu Calendar (Panchang) — Tithi, Nakshatra, Yoga & Karana",
  description:
    "Live astronomical Hindu Calendar (Panchang) with Tithi, Nakshatra, Yoga, Karana, sunrise, sunset, Rahu Kaal, and Purnimanta/Amanta month switching.",
  alternates: { canonical: "/panchang" },
  openGraph: {
    title: "Daily Hindu Calendar (Panchang) | VaaniAI",
    description:
      "Explore accurate daily Panchang, Tithi, Nakshatra, and monthly Hindu calendar.",
    url: "/panchang",
  },
};

export default function PanchangLayout({ children }: { children: React.ReactNode }) {
  return children;
}
