"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Eye, Target, Camera } from "lucide-react";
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
  const [openVision, setOpenVision] = useState(true);
  const [openMission, setOpenMission] = useState(false);

  const aboutPhotoUrl = data.settings.aboutPhotoUrl?.trim();

  return (
    <section
      id="about"
      className="relative py-24 sm:py-28 bg-white text-[#232F3E] bg-aws-grid-light"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Original Team Photograph without borders/frames/overlays */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
          >
            {aboutPhotoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={aboutPhotoUrl}
                alt="AWS Student Builder Club Nusa Putra University Team"
                className="w-full h-auto block object-cover"
              />
            ) : (
              <div className="bg-[#F3F6F9] p-8 sm:p-10 rounded-2xl flex flex-col items-center text-center space-y-6">
                <div className="flex items-center justify-center gap-6 flex-wrap">
                  <div className="relative w-24 h-24">
                    <Image
                      src="/images/aws-sbc-logo.png"
                      alt="AWS Student Builder Club Logo"
                      fill
                      sizes="96px"
                      className="object-contain"
                    />
                  </div>
                  <div className="h-12 w-px bg-[#232F3E]/15 hidden sm:block" />
                  <div className="relative w-44 h-16">
                    <Image
                      src="/images/nusa-putra-logo.jpg"
                      alt="Nusa Putra University Logo"
                      fill
                      sizes="176px"
                      className="object-contain"
                    />
                  </div>
                </div>
                <div className="space-y-2 max-w-md">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0972D3]">
                    <Camera className="w-4 h-4" />
                    <span>{t.about.photoPlaceholderTitle}</span>
                  </div>
                  <p className="text-sm text-[#232F3E]/75">
                    {t.about.photoPlaceholderSub}
                  </p>
                </div>
              </div>
            )}
          </motion.div>

          {/* Right Column: Narrative, 3 Benefits, Expandable Vision & Mission */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-8"
          >
            <div className="space-y-4">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#0972D3]/10 text-[#0972D3] text-xs font-bold uppercase tracking-widest">
                {t.about.badge}
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#071426] leading-[1.12]">
                {t.about.headingLine1}
                <span className="block text-[#FF9900] mt-1">
                  {t.about.headingLine2}
                </span>
              </h2>
              <p className="text-base sm:text-lg text-[#232F3E]/85 leading-relaxed">
                {t.about.description}
              </p>
            </div>

            {/* 3 Illustrated Benefits */}
            <div className="space-y-4">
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

            {/* Separate Expandable Vision & Mission */}
            <div className="space-y-3 pt-2">
              {/* Vision */}
              <div className="rounded-xl border border-[#232F3E]/12 bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenVision((v) => !v)}
                  aria-expanded={openVision}
                  className="w-full px-5 py-4 flex items-center justify-between text-left font-bold text-[#071426] hover:bg-[#F3F6F9]/70 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Eye className="w-5 h-5 text-[#0972D3]" />
                    {t.about.visionTitle}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#232F3E]/60 transition-transform duration-200 ${
                      openVision ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openVision && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-4 text-sm sm:text-base text-[#232F3E]/85 leading-relaxed border-t border-[#232F3E]/5 pt-3">
                        {data.settings.vision[language]}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Mission */}
              <div className="rounded-xl border border-[#232F3E]/12 bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenMission((m) => !m)}
                  aria-expanded={openMission}
                  className="w-full px-5 py-4 flex items-center justify-between text-left font-bold text-[#071426] hover:bg-[#F3F6F9]/70 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Target className="w-5 h-5 text-[#FF9900]" />
                    {t.about.missionTitle}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#232F3E]/60 transition-transform duration-200 ${
                      openMission ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openMission && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <ul className="px-5 pb-4 space-y-2 text-sm sm:text-base text-[#232F3E]/85 border-t border-[#232F3E]/5 pt-3">
                        {data.settings.mission[language].map((item, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#FF9900] shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
