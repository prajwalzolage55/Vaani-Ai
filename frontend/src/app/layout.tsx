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
    default: "VaaniAI — Free Sanskrit Learning Studio, Phonetics, Panchang & Scriptures",
    template: "%s | VaaniAI",
  },
  description:
    "Learn Sanskrit pronunciation with Pāṇinīya Śikṣā vocal tract guidance, explore the 46+ Varṇamālā alphabet, translate across English, Hindi, Marathi & Sanskrit, check daily Hindu Calendar (Panchang), and read 13+ classical scripture collections — completely free.",
  keywords: [
    "Sanskrit learning",
    "Sanskrit pronunciation",
    "Paniniya Shiksha",
    "Sanskrit alphabet",
    "Varnamala",
    "Sanskrit translator",
    "Hindi to Sanskrit",
    "Marathi to Sanskrit",
    "English to Sanskrit",
    "Hindu calendar",
    "daily Panchang",
    "Hindu scriptures PDF",
    "Bhagavad Gita",
    "Valmiki Ramayana",
    "Mahabharata BORI",
    "108 Upanishads",
    "4 Vedas",
    "18 Mahapuranas",
    "VaaniAI",
  ],
  authors: [{ name: "VaaniAI" }],
  creator: "VaaniAI",
  publisher: "VaaniAI",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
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
