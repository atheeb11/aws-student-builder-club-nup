"use client";

import { publicLink } from "@/lib/publicRoutes";
import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { Portrait, ProfileLinks } from "@/components/TeamProfile";
import type { TeamMember, TeamPosition } from "@/types/club";

const divisions = {
  leadership: { en: "Leadership", id: "Pengurus inti" },
  technical: { en: "Technical", id: "Teknis" },
  events: { en: "Events", id: "Acara" },
  media: { en: "Creative & media", id: "Kreatif dan media" },
  relations: { en: "Public relations", id: "Humas" },
  community: { en: "Community", id: "Komunitas" },
};

type Division = keyof typeof divisions;
const byPosition: Record<TeamPosition, Division> = {
  President: "leadership",
  "Vice President": "leadership",
  Secretary: "leadership",
  Treasurer: "leadership",
  "Technical Division": "technical",
  "Event Management Division": "events",
  "Creative and Media Division": "media",
  "Public Relations Division": "relations",
  "Community Development Division": "community",
};

const titles: Record<TeamPosition, { en: string; id: string }> = {
  President: { en: "President", id: "Ketua" },
  "Vice President": { en: "Vice President", id: "Wakil Ketua" },
  Secretary: { en: "Secretary", id: "Sekretaris" },
  Treasurer: { en: "Treasurer", id: "Bendahara" },
  "Technical Division": { en: "Technical & Learning", id: "Teknis dan Pembelajaran" },
  "Event Management Division": { en: "Events & Workshops", id: "Acara dan Lokakarya" },
  "Creative and Media Division": { en: "Creative & Media", id: "Kreatif dan Media" },
  "Public Relations Division": { en: "Public Relations & Communications", id: "Humas dan Komunikasi" },
  "Community Development Division": { en: "Membership & Community", id: "Keanggotaan dan Komunitas" },
};

function role(member: TeamMember) {
  return member.roleLabel === "Project & Innovation Team"
    ? { en: "Projects & Innovation", id: "Proyek dan Inovasi" }
    : titles[member.position];
}

export function TeamDirectory() {
  const { language, t } = useLanguage();
  const { data } = useClubData();
  const [filter, setFilter] = useState("all");
  const team = [...data.team].sort((a, b) => a.order - b.order);
  const choices = [
    { key: "all", label: t.team.all },
    ...Object.entries(divisions)
      .filter(([key]) => team.some(member => byPosition[member.position] === key))
      .map(([key, label]) => ({ key, label: label[language] })),
  ];
  const visible = team.filter(member => filter === "all" || byPosition[member.position] === filter);

  return (
    <main className="bg-white text-[#071426]" lang={language}>
      <div className="bg-[#071426] pt-20 text-white">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
          <nav aria-label={language === "en" ? "Breadcrumb" : "Navigasi halaman"} className="flex items-center gap-2 text-sm">
            <a href={publicLink("home", true)} className="text-slate-300 hover:text-white hover:underline">{t.nav.home}</a>
            <ChevronRight aria-hidden="true" size={15} className="text-slate-400" />
            <span aria-current="page" className="font-medium text-[#ffad34]">{t.nav.team}</span>
          </nav>
          <h1 className="mt-6 font-display text-4xl leading-tight font-bold tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]">
            {t.team.heading}
          </h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-slate-300 sm:text-lg">{t.team.subheading}</p>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="mb-7 flex items-center justify-between gap-3 border-b border-slate-200 py-4 sm:mb-10 lg:py-0">
          <div role="group" aria-label={t.team.filter} className="hidden items-center gap-6 lg:flex xl:gap-9">
            {choices.map(({ key, label }) => (
              <button type="button" key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}
                className={`cursor-pointer border-b-[3px] py-5 text-sm font-semibold transition-colors ${filter === key ? "border-[#ff9900] text-[#071426]" : "border-transparent text-slate-600 hover:text-[#085fae]"}`}>
                {label}
              </button>
            ))}
          </div>
          <label className="relative min-w-0 lg:hidden">
            <span className="sr-only">{t.team.filter}</span>
            <select value={filter} onChange={event => setFilter(event.target.value)}
              className="min-h-11 max-w-full appearance-none rounded-lg border border-slate-300 bg-white pr-10 pl-4 text-sm font-semibold">
              {choices.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
            </select>
            <ChevronDown aria-hidden="true" size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2" />
          </label>
          <p role="status" aria-atomic="true" className="shrink-0 text-sm font-medium text-slate-600">
            {visible.length} {language === "id" ? "orang" : visible.length === 1 ? "member" : "members"}
          </p>
        </div>
        <div className="grid gap-y-6 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4">
          {visible.map(member => (
            <article key={member.id} className="flex items-start gap-4 border-b border-slate-200 pb-6 last:border-0 sm:block sm:border-0 sm:pb-0">
              <div className="relative aspect-[4/5] w-[34%] shrink-0 overflow-hidden rounded-lg bg-[#0d1b2d] sm:aspect-square sm:w-full">
                <Portrait member={member} />
              </div>
              <div className="min-w-0 sm:pt-5">
                <h2 className="font-display text-lg leading-tight font-bold tracking-tight text-balance sm:text-xl">{member.fullName}</h2>
                <p className="mt-1 text-sm leading-snug font-semibold text-[#085fae]">{role(member)[language]}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{member.bio[language]}</p>
                <ProfileLinks member={member} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
