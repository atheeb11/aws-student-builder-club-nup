"use client";

import { publicLink } from "@/lib/publicRoutes";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { Portrait, ProfileLinks } from "./TeamProfile";

export function TeamSection() {
  const { language, t } = useLanguage();
  const { data } = useClubData();
  const president = data.team.find(member => member.position === "President");

  return (
    <section id="team" className="bg-white px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto flex max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#071426] text-white sm:flex-row">
        {president && (
          <div className="relative aspect-[6/5] bg-[#101d2d] sm:aspect-auto sm:min-h-96 sm:w-2/5 sm:shrink-0">
            <Portrait member={president} />
          </div>
        )}
        <div className="flex flex-col items-start justify-center px-6 py-8 sm:px-9 sm:py-12 lg:px-16">
          {president && (
            <>
              <p className="mb-3 flex items-center gap-3 text-xs font-bold uppercase tracking-[.16em] text-[#ffac33]">
                <span aria-hidden="true" className="h-0.5 w-8 bg-[#ff9900]" />
                {t.team.featuredBadge}
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                {president.fullName}
              </h2>
              <p className="mt-2 text-sm font-medium text-slate-300 sm:text-base">{t.nav.university}</p>
              <p className="mt-5 max-w-md leading-relaxed text-slate-200">
                {president.bio[language] || t.team.bioFallback}
              </p>
              <ProfileLinks member={president} />
            </>
          )}
          <a href={publicLink("team")} className="group mt-7 inline-flex min-h-12 items-center gap-4 rounded-lg bg-[#ff9900] px-5 text-sm font-bold text-[#071426] transition-colors hover:bg-[#ffb54a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            {t.team.cta}
            <ArrowRight size={18} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
          </a>
        </div>
      </div>
    </section>
  );
}
