"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUp,
  ArrowUpRight,
  Mail,
  MapPin,
  Shield,
  X,
} from "lucide-react";
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  YouTubeIcon,
} from "./BrandIcons";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { REGISTRATION_URL } from "@/lib/constants";

export function Footer() {
  const { t } = useLanguage();
  const { data } = useClubData();
  const [legalModal, setLegalModal] = useState<"privacy" | "terms" | null>(
    null
  );

  const { socialLinks, campusAddress, contactEmail } = data.settings;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-[#071426] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 shrink-0">
                <Image
                  src="/images/aws-sbc-logo.png"
                  alt="AWS Student Builder Club Nusa Putra University Logo"
                  fill
                  sizes="48px"
                  className="object-contain drop-shadow-[0_0_8px_rgba(255,255,255,0.16)]"
                />
              </div>
              <div>
                <div className="text-base font-extrabold text-white">
                  AWS Student Builder Club
                </div>
                <div className="text-xs font-medium text-[#FF9900]">
                  {t.nav.university}
                </div>
              </div>
            </div>
            <p className="text-sm text-[#B6C2D1] leading-relaxed">
              {t.footer.description}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {socialLinks.instagram && (
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="p-2.5 rounded-lg bg-[#030B17] border border-white/10 text-[#B6C2D1] hover:text-[#FF9900] hover:border-[#FF9900]/40 transition-colors"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
              )}
              {socialLinks.linkedin && (
                <a
                  href={socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="p-2.5 rounded-lg bg-[#030B17] border border-white/10 text-[#B6C2D1] hover:text-[#00CFFF] hover:border-[#00CFFF]/40 transition-colors"
                >
                  <LinkedInIcon className="w-4 h-4" />
                </a>
              )}
              {socialLinks.github && (
                <a
                  href={socialLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="p-2.5 rounded-lg bg-[#030B17] border border-white/10 text-[#B6C2D1] hover:text-white hover:border-white/40 transition-colors"
                >
                  <GitHubIcon className="w-4 h-4" />
                </a>
              )}
              {socialLinks.youtube && (
                <a
                  href={socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="p-2.5 rounded-lg bg-[#030B17] border border-white/10 text-[#B6C2D1] hover:text-[#FF9900] hover:border-[#FF9900]/40 transition-colors"
                >
                  <YouTubeIcon className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#FF9900]">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B6C2D1]">
              <li>
                <a href="#about" className="hover:text-white transition-colors">
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a
                  href="#programs"
                  className="hover:text-white transition-colors"
                >
                  {t.nav.programs}
                </a>
              </li>
              <li>
                <a
                  href="#events"
                  className="hover:text-white transition-colors"
                >
                  {t.nav.events}
                </a>
              </li>
              <li>
                <a
                  href="#projects"
                  className="hover:text-white transition-colors"
                >
                  {t.nav.projects}
                </a>
              </li>
              <li>
                <a href="#team" className="hover:text-white transition-colors">
                  {t.nav.team}
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  {t.nav.faq}
                </a>
              </li>
            </ul>
          </div>

          {/* Learning Resources & Registration */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#00CFFF]">
              {t.footer.learningLinks}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B6C2D1]">
              {data.resources.slice(0, 5).map((r) => (
                <li key={r.id}>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors inline-flex items-center gap-1"
                  >
                    <span>{r.title}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={REGISTRATION_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FF9900] font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <span>{t.nav.join}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* Campus Location & Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white">
              {t.footer.contactTitle}
            </h3>
            <div className="space-y-3 text-sm text-[#B6C2D1]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF9900] shrink-0 mt-1" />
                <span>{campusAddress || t.footer.campusLocation}</span>
              </div>
              {contactEmail && (
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#00CFFF] shrink-0" />
                  <a
                    href={`mailto:${contactEmail}`}
                    className="hover:text-white transition-colors"
                  >
                    {contactEmail}
                  </a>
                </div>
              )}
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#030B17] border border-white/15 hover:border-[#FF9900] text-xs font-bold text-white transition-colors cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5 text-[#FF9900]" />
                <span>{t.footer.backToTop}</span>
              </button>
              <Link
                href="/committee"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-[#B6C2D1] hover:text-white transition-colors"
              >
                <span>Committee Portal</span>
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-[#B6C2D1] hover:text-white transition-colors"
              >
                <Shield className="w-3.5 h-3.5 text-[#00CFFF]" />
                <span>{t.nav.admin}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 pt-8 border-t border-white/10 space-y-4">
          <p className="text-xs text-[#B6C2D1]/75 leading-relaxed">
            {t.footer.disclosure}
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#B6C2D1]">
            <span>{t.footer.copyright}</span>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setLegalModal("privacy")}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {t.footer.privacy}
              </button>
              <button
                type="button"
                onClick={() => setLegalModal("terms")}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {t.footer.terms}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Privacy & Terms Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-[#030B17]/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-[#071426] border border-white/15 p-6 sm:p-8 space-y-4 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">
                {legalModal === "privacy" ? t.footer.privacy : t.footer.terms}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-2 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {legalModal === "privacy" ? (
              <p className="text-sm text-[#B6C2D1] leading-relaxed">
                AWS Student Builder Club at Nusa Putra University respects
                student privacy. Registration details (including university
                email ending in @nusaputra.ac.id, NIM, phone number, faculty,
                study program, and Student ID card) are collected exclusively
                for club membership verification, workshop coordination, and
                sharing the AWS Student Builder Kit registration link.
              </p>
            ) : (
              <p className="text-sm text-[#B6C2D1] leading-relaxed">
                Membership in the AWS Student Builder Club at Nusa Putra
                University is open to active students who uphold academic
                integrity, respectful collaboration, and responsible use of
                cloud computing resources. This website is operated by a
                student-led university community.
              </p>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
