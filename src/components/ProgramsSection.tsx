"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, Clock, Layers, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { ProgramItem } from "@/types/club";
import { REGISTRATION_URL } from "@/lib/constants";

function IsometricProgramIllustration({
  slug,
  accent,
}: {
  slug: string;
  accent: string;
}) {
  return (
    <svg
      viewBox="0 0 180 110"
      className="w-full h-28"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`grad-${slug}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
          <stop offset="100%" stopColor="#0972D3" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      {/* Isometric Base Platform */}
      <polygon
        points="90,88 158,58 90,28 22,58"
        fill={`url(#grad-${slug})`}
        stroke={accent}
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      {/* Isometric Stacked Cloud Cube */}
      <polygon
        points="90,62 122,47 90,32 58,47"
        fill={accent}
        fillOpacity="0.28"
        stroke={accent}
        strokeWidth="1.4"
      />
      <polygon
        points="58,47 90,62 90,80 58,65"
        fill="#071426"
        fillOpacity="0.85"
        stroke={accent}
        strokeOpacity="0.6"
        strokeWidth="1.2"
      />
      <polygon
        points="122,47 90,62 90,80 122,65"
        fill="#0B223E"
        fillOpacity="0.85"
        stroke={accent}
        strokeOpacity="0.6"
        strokeWidth="1.2"
      />
      {/* Floating Node Connections */}
      <circle cx="42" cy="40" r="3.5" fill={accent} />
      <circle cx="138" cy="40" r="3.5" fill="#00CFFF" />
      <circle cx="90" cy="18" r="4" fill="#FFFFFF" fillOpacity="0.9" />
      <path
        d="M42 40L90 18L138 40"
        stroke="#00CFFF"
        strokeOpacity="0.45"
        strokeDasharray="3 3"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function ProgramsSection() {
  const { language, t } = useLanguage();
  const { data } = useClubData();
  const [selectedProgram, setSelectedProgram] = useState<ProgramItem | null>(
    null
  );

  return (
    <section
      id="programs"
      className="relative py-24 sm:py-28 bg-[#071426] text-white overflow-hidden"
    >
      <div className="absolute inset-0 bg-aws-grid opacity-35 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-4 mb-14">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#FF9900]/15 border border-[#FF9900]/30 text-[#FF9900] text-xs font-bold uppercase tracking-widest">
            {t.programs.badge}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            {t.programs.heading}
          </h2>
          <p className="text-[#B6C2D1] text-base sm:text-lg leading-relaxed">
            {t.programs.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.programs.map((program, idx) => (
            <motion.article
              key={program.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              whileHover={{ y: -6 }}
              className="group relative rounded-2xl bg-[#030B17]/90 border border-white/10 hover:border-white/25 p-6 flex flex-col justify-between transition-all duration-300 shadow-[0_12px_36px_rgba(0,0,0,0.35)]"
            >
              {/* Top Accent Glow */}
              <div
                className="absolute inset-x-6 top-0 h-px opacity-75 group-hover:opacity-100 transition-opacity"
                style={{
                  background: `linear-gradient(90deg, transparent, ${program.accentColor}, transparent)`,
                }}
              />

              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: `${program.accentColor}20`,
                      color: program.accentColor,
                      border: `1px solid ${program.accentColor}40`,
                    }}
                  >
                    {program.difficulty}
                  </span>
                  <span className="text-[11px] font-mono text-[#B6C2D1]">
                    {program.serviceTag}
                  </span>
                </div>

                <div className="mb-4 rounded-xl bg-[#071426]/80 border border-white/5 p-3">
                  <IsometricProgramIllustration
                    slug={program.slug}
                    accent={program.accentColor}
                  />
                </div>

                <h3 className="text-xl font-bold text-white group-hover:text-[#FF9900] transition-colors">
                  {program.title[language]}
                </h3>
                <p className="text-sm text-[#B6C2D1] mt-2.5 leading-relaxed">
                  {program.shortDescription[language]}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs text-[#B6C2D1] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#00CFFF]" />
                  {program.duration[language]}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedProgram(program)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF9900] hover:text-white transition-colors cursor-pointer"
                >
                  <span>{t.programs.exploreBtn}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Detailed Program Modal */}
      <AnimatePresence>
        {selectedProgram && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#030B17]/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedProgram(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl bg-[#071426] border border-white/15 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div
                className="h-1.5 w-full"
                style={{ backgroundColor: selectedProgram.accentColor }}
              />
              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="px-2.5 py-1 rounded-md text-xs font-bold uppercase"
                        style={{
                          backgroundColor: `${selectedProgram.accentColor}22`,
                          color: selectedProgram.accentColor,
                        }}
                      >
                        {selectedProgram.difficulty}
                      </span>
                      <span className="text-xs text-[#B6C2D1] flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {selectedProgram.duration[language]}
                      </span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                      {selectedProgram.title[language]}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProgram(null)}
                    className="p-2 rounded-lg text-[#B6C2D1] hover:text-white hover:bg-white/10 cursor-pointer"
                    aria-label={t.programs.closeBtn}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-[#B6C2D1] leading-relaxed">
                  {selectedProgram.fullDescription[language]}
                </p>

                <div className="space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#00CFFF] flex items-center gap-1.5">
                    <Layers className="w-4 h-4" />
                    {t.programs.servicesLabel}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedProgram.awsServices.map((svc) => (
                      <span
                        key={svc}
                        className="px-3 py-1.5 rounded-lg bg-[#030B17] border border-white/10 text-xs font-semibold text-white"
                      >
                        {svc}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FF9900]">
                    {t.programs.outcomesLabel}
                  </div>
                  <ul className="space-y-2">
                    {selectedProgram.outcomes[language].map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-[#B6C2D1]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#10B981] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedProgram(null)}
                    className="px-5 py-2.5 rounded-lg border border-white/15 text-sm font-semibold text-[#B6C2D1] hover:text-white cursor-pointer"
                  >
                    {t.programs.closeBtn}
                  </button>
                  <a
                    href={REGISTRATION_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#FF9900] hover:bg-[#EC8B00] text-[#030B17] text-sm font-bold"
                  >
                    <span>{t.programs.joinTrackBtn}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
