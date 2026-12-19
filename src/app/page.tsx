"use client";

import React from "react";
import { Megaphone } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { ImpactSection } from "@/components/ImpactSection";
import { ProgramsSection } from "@/components/ProgramsSection";
import { EventsSection } from "@/components/EventsSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { TeamSection } from "@/components/TeamSection";
import { ResourcesSection } from "@/components/ResourcesSection";
import { RegistrationSection } from "@/components/RegistrationSection";
import { GallerySection } from "@/components/GallerySection";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  const { language } = useLanguage();
  const { data } = useClubData();

  const activeAnnouncement = data.announcements.find((a) => a.active);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {activeAnnouncement && (
        <div className="mt-20 bg-[#0972D3] text-white text-xs sm:text-sm py-2.5 px-4 text-center flex items-center justify-center gap-2">
          <Megaphone className="w-4 h-4 text-[#FF9900] shrink-0" />
          <span className="font-bold">{activeAnnouncement.title[language]}:</span>
          <span>{activeAnnouncement.message[language]}</span>
        </div>
      )}

      <main className="flex-1">
        <HeroSection />
        <AboutSection />
        <ImpactSection />
        <ProgramsSection />
        <EventsSection />
        <ProjectsSection />
        <TeamSection />
        <ResourcesSection />
        <RegistrationSection />
        <GallerySection />
        <FaqSection />
      </main>

      <Footer />
    </div>
  );
}
