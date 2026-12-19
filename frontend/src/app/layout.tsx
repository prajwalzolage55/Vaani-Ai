import type { Metadata } from "next";
import { Cinzel, Eczar, Noto_Serif_Devanagari, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import BackendWarmup from "@/components/BackendWarmup";
import AppChrome from "@/components/AppChrome";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-cinzel",
});

const eczar = Eczar({
  subsets: ["latin", "devanagari"],
  weight: ["600", "700"],
  variable: "--font-eczar",
});

const notoDeva = Noto_Serif_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-deva",
});

export const metadata: Metadata = {
  title: "VaaniAI - Sanskrit Pronunciation System",
  description:
    "AI-powered Sanskrit pronunciation and phonetic correction system grounded in Indian Knowledge Systems (Pāṇinīya Śikṣā).",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${cinzel.variable} ${eczar.variable} ${notoDeva.variable}`}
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
