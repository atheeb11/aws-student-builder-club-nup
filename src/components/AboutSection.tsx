"use client";

import Image from "next/image";
import { Eye, Target, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";

function BenefitIllustration({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" fill="none">
        <rect width="48" height="48" rx="12" fill="#071426" />
        <path
          d="M15 29c-2.8 0-5-2.1-5-4.7 0-2.4 1.8-4.4 4.2-4.7C15.2 15.9 18.6 13 22.8 13c4.4 0 8 3 8.9 7 2.6.4 4.5 2.5 4.5 5.1 0 2.8-2.3 4.9-5.2 4.9H15Z"
          stroke="#00CFFF"
          strokeWidth="2.2"
        />
        <path
          d="M16 34c5 2.8 11.5 2.8 16.5 0"
          stroke="#FF9900"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" fill="none">
        <rect width="48" height="48" rx="12" fill="#071426" />
        <path
          d="M24 11l11 6.2v12.6L24 36l-11-6.2V17.2L24 11Z"
          stroke="#FF9900"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M13 17.2L24 23.5l11-6.3M24 23.5V36"
          stroke="#0972D3"
          strokeWidth="2.2"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10 shrink-0" fill="none">
      <rect width="48" height="48" rx="12" fill="#071426" />
      <circle cx="24" cy="24" r="11" stroke="#0972D3" strokeWidth="2.2" />
      <ellipse cx="24" cy="24" rx="5" ry="11" stroke="#00CFFF" strokeWidth="1.8" />
      <path d="M13 24h22" stroke="#FF9900" strokeWidth="2" />
    </svg>
  );
}

export function AboutSection() {
  const { language, t } = useLanguage();
  const { data } = useClubData();

  return (
    <section
      id="about"
      className="relative overflow-x-clip py-16 sm:py-20 lg:py-24 bg-white text-[#232F3E] bg-aws-grid-light"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center lg:gap-x-16 lg:gap-y-12">
          <div
            role="group"
            aria-label={language === "id" ? "Kolaborasi klub dan universitas" : "Club and university collaboration"}
            className="mx-auto grid w-full max-w-[34rem] grid-cols-[30fr_6fr_54fr] items-center gap-x-[5%]"
          >
            <Image
              src="/images/aws-sbc-logo.png"
              alt="AWS Student Builder Club"
              width={522}
              height={552}
              className="h-auto w-full"
            />
            <X aria-hidden="true" strokeWidth={1.5} className="h-auto w-full text-slate-500" />
            <Image
              src="/images/nusa-putra-logo.jpg"
              alt="Nusa Putra University"
              width={588}
              height={174}
              className="h-auto w-full mix-blend-multiply"
            />
          </div>

          <div className="space-y-4">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#0972D3]/10 text-[#065898] text-xs font-bold uppercase tracking-widest">
              {t.about.badge}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#071426] leading-[1.12]">
              {t.about.headingLine1}
              <span className="block text-[#075C9F] mt-1">
                {t.about.headingLine2}
              </span>
            </h2>
            <p className="text-base sm:text-lg text-[#232F3E]/85 leading-relaxed">
              {t.about.description}
            </p>
          </div>

          <div className="space-y-5 lg:col-span-2">
            <div className="grid gap-4 lg:grid-cols-3">
              {t.about.benefits.map((benefit, idx) => (
                <div
                  key={benefit.title}
                  className="flex items-start gap-4 p-4 rounded-xl bg-[#F3F6F9] hover:bg-[#EAF0F6] transition-colors"
                >
                  <BenefitIllustration index={idx} />
                  <div>
                    <h3 className="text-base font-bold text-[#071426]">
                      {benefit.title}
                    </h3>
                    <p className="text-sm text-[#232F3E]/80 mt-1 leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-6 border-t border-slate-200 pt-7 sm:grid-cols-2 lg:gap-14">
              <section aria-labelledby="vision-heading">
                <h3 id="vision-heading" className="flex items-center gap-2.5 text-xl font-bold text-[#071426]">
                  <Eye aria-hidden="true" className="size-5 text-[#075C9F]" />
                  {t.about.visionTitle}
                </h3>
                <p className="mt-3 max-w-lg leading-relaxed text-slate-700">{data.settings.vision[language]}</p>
              </section>
              <section aria-labelledby="mission-heading">
                <h3 id="mission-heading" className="flex items-center gap-2.5 text-xl font-bold text-[#071426]">
                  <Target aria-hidden="true" className="size-5 text-[#075C9F]" />
                  {t.about.missionTitle}
                </h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-700 marker:text-[#CF6B00]">
                  {data.settings.mission[language].map(item => <li key={item}>{item}</li>)}
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
