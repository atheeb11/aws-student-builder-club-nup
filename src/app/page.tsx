"use client";

import React from "react";
import { ArrowUpRight, CalendarDays, FolderGit2, Megaphone } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { CLUB_EMAIL } from "@/lib/constants";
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

  // The saved language can reflow sections above a direct link during hydration.
  // Only align a target still next to the header, never pull a reader back up.
  React.useEffect(() => {
    if (!location.hash || !window.matchMedia("(pointer: coarse)").matches) return;
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    const frame = requestAnimationFrame(() => {
      const top = target.getBoundingClientRect().top;
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop);
      const delta = Math.abs(top - padding - margin);
      if (delta > 1 && delta < 48) target.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [language]);

  const activeAnnouncement = data.announcements.find((a) => a.active);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {activeAnnouncement && (
        <div className="mt-(--site-header-height) bg-[#0972D3] text-white text-xs sm:text-sm py-2.5 px-4 text-center flex items-center justify-center gap-2">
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
        {data.events.some(e => e.published) || data.projects.some(p => p.published) ? (
          <>
            <EventsSection />
            <ProjectsSection />
          </>
        ) : (
          <div className="border-b border-slate-200 bg-[#F3F6F9]">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 md:gap-14 md:py-16 lg:px-8">
              <section id="events" className="scroll-mt-6">
                <h2 className="flex items-center gap-3 text-2xl font-bold text-[#071426]">
                  <CalendarDays className="text-[#085FAE]" />
                  {language === "id" ? "Jadwal kegiatan" : "Upcoming events"}
                </h2>
                <p className="mt-3 max-w-lg leading-relaxed text-slate-700">
                  {language === "id" ? "Belum ada jadwal lokakarya berikutnya. Sambil menunggu, kamu bisa mencoba latihan di AWS Educate." : "The next workshop date hasn’t been set. In the meantime, you can try a guided lab on AWS Educate."}
                </p>
                <a className="mt-4 inline-flex items-center gap-2 font-semibold text-[#085FAE] hover:underline" href="#resources">
                  {language === "id" ? "Lihat sumber belajar" : "Browse learning resources"} <ArrowUpRight size={16} />
                </a>
              </section>
              <section id="projects" className="scroll-mt-6 border-t border-slate-300 pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-14">
                <h2 className="flex items-center gap-3 text-2xl font-bold text-[#071426]">
                  <FolderGit2 className="text-[#085FAE]" />
                  {language === "id" ? "Proyek mahasiswa" : "Student projects"}
                </h2>
                <p className="mt-3 max-w-lg leading-relaxed text-slate-700">
                  {language === "id" ? "Sedang mengerjakan proyek kuliah atau hackathon? Kirim tautan proyek dan ceritakan bagian yang ingin kamu diskusikan dengan pengurus." : "Working on a class project or hackathon entry? Send the committee a link and tell us what you’d like feedback on."}
                </p>
                <a className="mt-4 inline-flex items-center gap-2 font-semibold text-[#085FAE] hover:underline" href={`mailto:${CLUB_EMAIL}?subject=${language === "id" ? "Proyek%20mahasiswa" : "Student%20project"}`}>
                  {language === "id" ? "Hubungi pengurus" : "Email the committee"} <ArrowUpRight size={16} />
                </a>
              </section>
            </div>
          </div>
        )}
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
