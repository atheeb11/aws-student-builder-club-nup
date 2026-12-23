"use client";

import { publicLink } from "@/lib/publicRoutes";
import { useRef, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { Portrait, ProfileLinks } from "@/components/TeamProfile";
import type { TeamMember, TeamPosition } from "@/types/club";

const divisions = {
  leadership: { en: "Leadership", id: "Pengurus inti" },
  technical: { en: "Technical", id: "Teknis" },
  projects: { en: "Projects & Innovation", id: "Proyek dan Inovasi" },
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

function divisionOf(member: TeamMember): Division {
  return member.roleLabel === "Project & Innovation Team" ? "projects" : byPosition[member.position];
}

function role(member: TeamMember) {
  return divisionOf(member) === "projects" ? divisions.projects : titles[member.position];
}

function profileGrid(count: number) {
  if (count === 1) return "mx-auto max-w-4xl";
  if (count === 2) return "mx-auto max-w-2xl sm:grid-cols-2";
  if (count === 3 || count === 6) return "sm:grid-cols-2 md:grid-cols-3";
  return "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4";
}

export function TeamDirectory() {
  const { language, t } = useLanguage();
  const { data } = useClubData();
  const [filter, setFilter] = useState("all");
  const team = [...data.team].sort((a, b) => a.order - b.order);
  const choices = [
    { key: "all", label: t.team.all },
    ...Object.entries(divisions)
      .filter(([key]) => team.some(member => divisionOf(member) === key))
      .map(([key, label]) => ({ key, label: label[language] })),
  ];
  const visible = team.filter(member => filter === "all" || divisionOf(member) === filter);

  const single = visible.length === 1;
  const directory = useRef<HTMLElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);

  function selectDivision(key: string) {
    setFilter(key);
    // Keep the first match in view when filtering from the sticky toolbar.
    const section = directory.current;
    const bar = toolbar.current;
    if (section && bar && section.getBoundingClientRect().top < bar.getBoundingClientRect().top) {
      section.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  return (
    <main className="bg-white pt-(--site-header-height) text-aws-midnight" lang={language}>
      <div className="mx-auto max-w-7xl px-5 pt-9 pb-7 sm:px-8 sm:py-10 lg:flex lg:items-end lg:justify-between lg:gap-8">
        <div>
          <nav aria-label={language === "en" ? "Breadcrumb" : "Navigasi halaman"}
            className="flex items-center gap-2 text-[11px] font-bold tracking-[.14em] uppercase sm:text-xs">
            <span aria-hidden="true" className="mr-1 h-0.5 w-9 bg-aws-orange" />
            <a href={publicLink("home", true)} className="text-slate-600 hover:text-aws-midnight hover:underline">{t.nav.home}</a>
            <ChevronRight aria-hidden="true" size={15} className="text-slate-400" />
            <span aria-current="page">{t.nav.team}</span>
          </nav>
          <h1 className="mt-4 font-display text-[clamp(2.125rem,4.1vw,3.25rem)] leading-[1.06] font-bold tracking-[-.045em] text-balance">
            {t.team.heading}
          </h1>
        </div>
        <p className="mt-4 max-w-2xl leading-relaxed text-pretty text-slate-600 lg:mt-0 lg:max-w-[35%] lg:border-l lg:border-slate-200 lg:pl-7 xl:text-[17px]">
          {t.team.subheading}
        </p>
      </div>

      <section ref={directory} aria-label={t.nav.team}>
        <div ref={toolbar} className="sticky top-(--site-header-height) z-10 border-y border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3 sm:px-8 lg:py-0">
            <div role="group" aria-label={t.team.filter} className="hidden items-center gap-6 lg:flex xl:gap-9">
              {choices.map(({ key, label }) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={filter === key}
                  onClick={() => selectDivision(key)}
                  className="cursor-pointer border-b-[3px] border-transparent pt-5 pb-[17px] text-sm font-semibold text-slate-600 transition-colors hover:text-aws-midnight aria-pressed:border-aws-orange aria-pressed:text-aws-midnight"
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="relative min-w-0 lg:hidden">
              <span className="sr-only">{t.team.filter}</span>
              <select value={filter} onChange={event => selectDivision(event.target.value)}
                className="min-h-11 max-w-full appearance-none rounded-md bg-aws-midnight pr-8 pl-3 text-base font-semibold text-white">
                {choices.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
              </select>
              <ChevronDown aria-hidden="true" size={17} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-aws-orange" />
            </label>
            <p role="status" aria-atomic="true" className="shrink-0 text-sm font-medium text-slate-600 tabular-nums">
              {visible.length} {language === "id" ? "orang" : visible.length === 1 ? "member" : "members"}
            </p>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:pt-10 sm:pb-24">
          <div className={`grid gap-y-7 sm:gap-x-8 sm:gap-y-14 ${profileGrid(visible.length)}`}>
            {visible.map(member => (
              <article key={member.id} className={single
                ? "flex flex-col items-center gap-10 text-center sm:flex-row sm:gap-[9%] sm:text-left"
                : "flex items-start gap-5 border-b border-slate-200 pb-7 last:border-0 sm:block sm:border-0 sm:pb-0"}>
                <div className={`relative shrink-0 ${single ? "w-56 sm:w-[40%]" : "w-[34%] sm:w-full"}`}>
                  <div aria-hidden="true" className="absolute -bottom-1 -left-1 h-2/5 w-3/5 rounded-bl-[10px] bg-aws-orange sm:-bottom-1.5 sm:-left-1.5" />
                  <div className="relative aspect-[5/6] overflow-hidden rounded-lg bg-aws-midnight shadow-[0_12px_26px_-16px_rgba(7,20,38,.4)]">
                    <Portrait member={member} />
                  </div>
                </div>
                <div className={single ? "flex min-w-0 flex-col items-center sm:items-start" : "min-w-0 sm:pt-7"}>
                  <p className="text-[11px] leading-relaxed font-bold tracking-[.1em] text-balance text-slate-600 uppercase">
                    {role(member)[language]}
                  </p>
                  <h2 className={`font-display leading-[1.12] font-bold tracking-[-.035em] text-balance wrap-anywhere ${single ? "mt-3 text-4xl lg:text-5xl" : "mt-1.5 text-xl sm:text-2xl"}`}>
                    {member.fullName}
                  </h2>
                  <p className={`leading-relaxed text-pretty text-slate-600 ${single ? "mt-6 max-w-md border-t border-slate-200 pt-5 sm:text-lg" : "mt-2.5 text-sm sm:text-[15px]"}`}>
                    {member.bio[language]}
                  </p>
                  <ProfileLinks member={member} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
