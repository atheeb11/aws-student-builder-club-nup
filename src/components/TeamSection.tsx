"use client";

import React from "react";
import { motion } from "framer-motion";
import { Award, UserCheck } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "./BrandIcons";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { TEAM_POSITIONS } from "@/lib/constants";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function TeamSection() {
  const { language, t } = useLanguage();
  const { data } = useClubData();

  const sortedTeam = [...data.team].sort((a, b) => a.order - b.order);
  const president =
    sortedTeam.find((m) => m.position === "President" || m.featured) ||
    sortedTeam[0];
  const otherMembers = sortedTeam.filter((m) => m.id !== president?.id);
  const filledPositions = new Set(sortedTeam.map((m) => m.position));

  return (
    <section
      id="team"
      className="relative py-24 sm:py-28 bg-white text-[#232F3E]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#FF9900]/15 text-[#B86800] text-xs font-bold uppercase tracking-widest">
            {t.team.badge}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#071426]">
            {t.team.heading}
          </h2>
          <p className="text-[#232F3E]/80 text-base sm:text-lg">
            {t.team.subheading}
          </p>
        </div>

        {/* Featured Leadership Profile: Mubarak Atheeb */}
        {president && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="max-w-4xl mx-auto mb-16 rounded-3xl bg-[#071426] text-white p-6 sm:p-10 shadow-2xl border border-[#0972D3]/25 grid grid-cols-1 md:grid-cols-12 gap-8 items-center"
          >
            <div className="md:col-span-5 flex justify-center">
              {president.photoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={president.photoUrl}
                  alt={president.fullName}
                  className="w-64 sm:w-72 aspect-[4/5] object-cover rounded-2xl shadow-lg"
                />
              ) : (
                <div className="w-56 h-64 sm:w-64 sm:h-72 rounded-2xl bg-gradient-to-br from-[#0972D3]/30 via-[#232F3E] to-[#030B17] border border-white/15 flex flex-col items-center justify-center gap-3">
                  <div className="w-20 h-20 rounded-full bg-[#FF9900] text-[#030B17] flex items-center justify-center text-2xl font-black">
                    {getInitials(president.fullName)}
                  </div>
                  <span className="text-xs font-semibold text-[#B6C2D1] px-4 text-center">
                    {president.position}
                  </span>
                </div>
              )}
            </div>

            <div className="md:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF9900]/15 border border-[#FF9900]/30 text-[#FF9900] text-xs font-bold uppercase tracking-wider">
                <Award className="w-3.5 h-3.5" />
                {t.team.featuredBadge}
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {president.fullName}
                </h3>
                <p className="text-sm sm:text-base font-semibold text-[#00CFFF] mt-1">
                  {president.position} — AWS Student Builder Club
                </p>
                <p className="text-xs sm:text-sm text-[#B6C2D1]">
                  {president.studyProgram}
                </p>
              </div>

              <p className="text-sm sm:text-base text-[#B6C2D1] leading-relaxed">
                {president.bio[language] || t.team.bioFallback}
              </p>

              <div className="flex items-center gap-3 pt-1">
                {president.linkedinUrl && (
                  <a
                    href={president.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-[#0972D3] text-xs font-semibold text-white transition-colors"
                  >
                    <LinkedInIcon className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {president.githubUrl && (
                  <a
                    href={president.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
                  >
                    <GitHubIcon className="w-4 h-4" />
                    <span>GitHub</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Team Members Grid */}
        {otherMembers.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-16">
            {otherMembers.map((member) => (
              <motion.div
                key={member.id}
                whileHover={{ y: -4 }}
                className="rounded-2xl bg-[#F3F6F9] border border-[#232F3E]/10 overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-xl"
              >
                <div>
                  {member.photoUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={member.photoUrl}
                      alt={member.fullName}
                      loading="lazy"
                      className="w-full aspect-[4/5] object-cover block"
                    />
                  ) : (
                    <div className="w-full aspect-[4/5] bg-[#071426] text-[#FF9900] flex items-center justify-center font-extrabold text-3xl">
                      {getInitials(member.fullName)}
                    </div>
                  )}
                  <div className="p-5 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#0972D3]">
                      {member.roleLabel || member.position}
                    </div>
                    <h4 className="font-bold text-lg text-[#071426]">
                      {member.fullName}
                    </h4>
                    <p className="text-xs text-[#232F3E]/80 leading-relaxed">
                      {member.bio[language]}
                    </p>
                  </div>
                </div>
                {(member.linkedinUrl || member.githubUrl) && (
                  <div className="px-5 pb-4 flex items-center gap-2 pt-2 border-t border-[#232F3E]/10">
                    {member.linkedinUrl && (
                      <a
                        href={member.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-white text-[#071426] hover:text-[#0972D3]"
                        aria-label={`${member.fullName} LinkedIn`}
                      >
                        <LinkedInIcon className="w-4 h-4" />
                      </a>
                    )}
                    {member.githubUrl && (
                      <a
                        href={member.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-white text-[#071426] hover:text-[#FF9900]"
                        aria-label={`${member.fullName} GitHub`}
                      >
                        <GitHubIcon className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {/* Organizational Structure (All 9 Configurable Positions) */}
        <div className="space-y-5">
          <h3 className="text-center text-lg font-bold text-[#071426]">
            {t.team.allRolesTitle}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TEAM_POSITIONS.map((pos) => {
              const isFilled = filledPositions.has(pos);
              const assignedMembers = sortedTeam.filter((m) => m.position === pos);
              return (
                <div
                  key={pos}
                  className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
                    isFilled
                      ? "bg-[#071426] text-white border-[#071426]"
                      : "bg-[#F3F6F9] text-[#232F3E] border-[#232F3E]/10"
                  }`}
                >
                  <div>
                    <div
                      className={`text-xs font-bold uppercase tracking-wider ${
                        isFilled ? "text-[#FF9900]" : "text-[#0972D3]"
                      }`}
                    >
                      {pos}
                    </div>
                    <div
                      className={`text-sm font-semibold mt-0.5 ${
                        isFilled ? "text-white" : "text-[#232F3E]/70"
                      }`}
                    >
                      {assignedMembers.length > 0
                        ? assignedMembers.map((m) => m.fullName).join(", ")
                        : t.team.openPosition}
                    </div>
                  </div>
                  <UserCheck
                    className={`w-5 h-5 shrink-0 ${
                      isFilled ? "text-[#00CFFF]" : "text-[#232F3E]/30"
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
