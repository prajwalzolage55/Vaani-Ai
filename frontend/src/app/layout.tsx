import type { Metadata } from "next";
import { Inter, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import BackendWarmup from "@/components/BackendWarmup";
import AppChrome from "@/components/AppChrome";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

const notoDevaSans = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-deva",
});

export const metadata: Metadata = {
  title: "VaaniAI — Sanskrit Pronunciation & Scriptures Studio",
  description:
    "Clean Sanskrit pronunciation trainer, translator, Hindu calendar, and visual map of Sanātana Dharma scriptures.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${notoDevaSans.variable}`}>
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
