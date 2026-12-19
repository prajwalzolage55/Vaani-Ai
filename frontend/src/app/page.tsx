import React from "react";
import HeroSection from "@/components/landing/HeroSection";
import PlatformIntro from "@/components/landing/PlatformIntro";
import LearningChallenge from "@/components/landing/LearningChallenge";
import EcosystemSection from "@/components/landing/EcosystemSection";
import SpeechStudioShowcase from "@/components/landing/SpeechStudioShowcase";
import AlphabetPreviewSection from "@/components/landing/AlphabetPreviewSection";
import VocalTractSection from "@/components/landing/VocalTractSection";
import PersonalizedPracticeSection from "@/components/landing/PersonalizedPracticeSection";
import StudyHubSection from "@/components/landing/StudyHubSection";
import HinduCalendarSection from "@/components/landing/HinduCalendarSection";
import ScripturesSection from "@/components/landing/ScripturesSection";
import TranslatorSection from "@/components/landing/TranslatorSection";
import AudienceSection from "@/components/landing/AudienceSection";
import FaqSection from "@/components/landing/FaqSection";
import FinalCtaSection from "@/components/landing/FinalCtaSection";

export default function HomePage() {
  return (
    <main className="lp-root">
      <HeroSection />
      <PlatformIntro />
      <LearningChallenge />
      <EcosystemSection />
      <SpeechStudioShowcase />
      <AlphabetPreviewSection />
      <VocalTractSection />
      <PersonalizedPracticeSection />
      <StudyHubSection />
      <HinduCalendarSection />
      <ScripturesSection />
      <TranslatorSection />
      <AudienceSection />
      <FaqSection />
      <FinalCtaSection />
    </main>
  );
}
