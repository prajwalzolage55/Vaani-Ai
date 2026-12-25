import type { Metadata } from "next";
import {
  Inter,
  Manrope,
  Noto_Sans_Devanagari,
  Rozha_One,
  Tiro_Devanagari_Sanskrit,
} from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import BackendWarmup from "@/components/BackendWarmup";
import AppChrome from "@/components/AppChrome";

const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

const rozhaOne = Rozha_One({
  subsets: ["devanagari", "latin"],
  weight: ["400"],
  variable: "--font-rozha",
});

const tiroDeva = Tiro_Devanagari_Sanskrit({
  subsets: ["devanagari", "latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-tiro-deva",
});

const notoDevaSans = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-deva",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://vaani-ai-blue.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "VaaniAI — A Complete Digital Ecosystem for Learning Sanskrit",
    template: "%s | VaaniAI",
  },
  description:
    "Discover Sanskrit pronunciation, explore its alphabet, understand phonetics with visual vocal tract guidance, translate across four languages, view the daily Hindu calendar, and explore ancient scriptures — completely free.",
  openGraph: {
    type: "website",
    siteName: "VaaniAI",
    title: "VaaniAI — Discover Sanskrit. Understand Every Sound.",
    description:
      "Learn Sanskrit pronunciation, phonetics, alphabet, translation, daily Hindu calendar, and scriptures — completely free.",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "VaaniAI — Discover Sanskrit. Understand Every Sound.",
    description:
      "Learn Sanskrit pronunciation, phonetics, alphabet, translation, daily Hindu calendar, and scriptures — completely free.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable} ${rozhaOne.variable} ${tiroDeva.variable} ${notoDevaSans.variable}`}
    >
      <body>
        <ToastProvider>
          <AuthProvider>
            <BackendWarmup />
            <AppChrome>{children}</AppChrome>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
