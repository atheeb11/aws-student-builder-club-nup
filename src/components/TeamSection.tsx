"use client";

import { ArrowRight, Landmark } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { publicLink } from "@/lib/publicRoutes";
import { Portrait, ProfileLinks } from "./TeamProfile";

const officers = [
  { position: "Vice President", id: "Wakil Ketua" },
  { position: "Secretary", id: "Sekretaris" },
  { position: "Treasurer", id: "Bendahara" },
] as const;

export function TeamSection() {
  const { language, t } = useLanguage();
  const { data } = useClubData();
  const president = data.team.find(member => member.position === "President");

  return (
    <section id="team" className="bg-white px-5 py-12 text-aws-midnight sm:px-8 sm:py-16 lg:py-24">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-9 md:flex-row md:gap-[7%] lg:gap-[9%]">
        {president && (
          <div className="flex w-60 shrink-0 gap-5 sm:w-72 md:w-[40%] lg:gap-7">
            <div aria-hidden="true" className="hidden flex-col items-center gap-5 md:flex">
              <span className="w-px grow bg-slate-300" />
              <span className="rotate-180 text-[10px] font-semibold tracking-[0.2em] whitespace-nowrap text-slate-500 uppercase [writing-mode:vertical-rl]">
                AWS Student Builder Club
              </span>
            </div>
            <div className="relative flex-1">
              <div aria-hidden="true" className="absolute -bottom-2 -left-2 h-2/5 w-3/5 rounded-bl-xl bg-aws-orange md:-bottom-3 md:-left-3" />
              <div className="relative aspect-[5/6] overflow-hidden rounded-lg bg-aws-midnight shadow-[0_16px_36px_-18px_rgba(7,20,38,.35)]">
                <Portrait member={president} />
              </div>
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-col items-center text-center md:items-start md:text-left">
          {president && (
            <>
              <p className="flex items-center gap-3 text-xs font-bold tracking-[.18em] text-aws-navy uppercase">
                <span aria-hidden="true" className="h-0.5 w-9 bg-aws-orange" />
                {t.team.featuredBadge}
                <span aria-hidden="true" className="h-0.5 w-9 bg-aws-orange md:hidden" />
              </p>
              <h2 className="mt-4 max-w-full font-display text-[clamp(2rem,9vw,3rem)] leading-[1.06] font-bold tracking-[-.045em] text-balance wrap-anywhere md:text-[clamp(2.5rem,5.2vw,4rem)]">
                {president.fullName}
              </h2>
              <p className="mt-3 flex items-center gap-2.5 text-sm font-medium text-slate-600 sm:text-base">
                <Landmark size={18} strokeWidth={1.7} aria-hidden="true" />
                {t.nav.university}
              </p>
              <p className="mt-6 max-w-md border-t border-slate-200 pt-5 text-base leading-relaxed text-balance text-slate-600 md:text-pretty lg:mt-8 lg:pt-6 lg:text-lg">
                {president.bio[language] || t.team.bioFallback}
              </p>
              <ProfileLinks member={president} />
            </>
          )}
          <a
            href={publicLink("team")}
            className="group mt-7 inline-flex min-h-12 items-center gap-5 rounded-md bg-aws-midnight px-5 text-sm font-semibold text-white transition-colors hover:bg-aws-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aws-electric lg:mt-8"
          >
            {t.team.cta}
            <span aria-hidden="true" className="border-l border-white/25 pl-4 text-aws-orange">
              <ArrowRight size={18} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
            </span>
          </a>
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-5xl border-t border-slate-200 pt-7 md:mt-16 md:pt-9">
        <h3 className="mb-5 text-xs font-bold uppercase tracking-[.16em] text-aws-navy">
          {language === "id" ? "Pengurus inti" : "Executive committee"}
        </h3>
        <ul className="grid gap-5 md:grid-cols-3 md:gap-6">
          {officers.map(({ position, id }) => {
            const member = data.team.find(person => person.position === position);
            if (!member) return null;
            return (
              <li key={member.id} className="flex items-center gap-4">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-aws-midnight lg:h-24 lg:w-20">
                  <Portrait member={member} />
                </div>
                <div>
                  <p className="font-display text-lg font-bold leading-tight">{member.fullName}</p>
                  <p className="mt-1 text-sm font-medium text-slate-600">{language === "id" ? id : position}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
