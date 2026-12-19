import React from "react";
import HeroSection from "@/components/landing/HeroSection";
import ManifestoSection from "@/components/landing/ManifestoSection";
import EcosystemSection from "@/components/landing/EcosystemSection";
import SpeechStudioShowcase from "@/components/landing/SpeechStudioShowcase";
import AlphabetPhoneticsSection from "@/components/landing/AlphabetPhoneticsSection";
import PersonalizedPracticeSection from "@/components/landing/PersonalizedPracticeSection";
import KnowledgeSpreads from "@/components/landing/KnowledgeSpreads";
import AudienceSection from "@/components/landing/AudienceSection";
import FaqSection from "@/components/landing/FaqSection";
import FinalCtaSection from "@/components/landing/FinalCtaSection";

export default function HomePage() {
  return (
    <main className="v-page">
      <HeroSection />
      <ManifestoSection />
      <EcosystemSection />
      <SpeechStudioShowcase />
      <AlphabetPhoneticsSection />
      <PersonalizedPracticeSection />
      <KnowledgeSpreads />
      <AudienceSection />
      <FaqSection />
      <FinalCtaSection />
    </main>
  );
}
