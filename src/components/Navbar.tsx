"use client";

import { publicLink } from "@/lib/publicRoutes";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Globe, ArrowUpRight, LogIn } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { REGISTRATION_URL } from "@/lib/constants";

const NAV_SECTIONS = [
  { id: "home", key: "home" },
  { id: "about", key: "about" },
  { id: "programs", key: "programs" },
  { id: "events", key: "events" },
  { id: "projects", key: "projects" },
  { id: "team", key: "team" },
  { id: "resources", key: "resources" },
  { id: "faq", key: "faq" },
] as const;

export function Navbar({ teamPage = false }: { teamPage?: boolean }) {
  const { language, setLanguage, t } = useLanguage();
  const [activeSection, setActiveSection] = useState<string>(teamPage ? "team" : "home");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!mobileOpen) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        toggle.current?.focus();
      }
    };
    const outside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setMobileOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1280px)");
    const close = () => setMobileOpen(false);
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      if (teamPage) return;
      const scrollPos = window.scrollY + 140;
      for (let i = NAV_SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_SECTIONS[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(NAV_SECTIONS[i].id);
          break;
        }
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [teamPage]);

  return (
    <header ref={header}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#071426]/95 backdrop-blur-md border-b border-white/10 shadow-[0_8px_32px_rgba(3,11,23,0.45)]"
          : "bg-[#111f31]/95 backdrop-blur-sm border-b border-white/5"
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-2">
        {/* Left: Original Logo + Brand */}
        <a
          href={publicLink("home", teamPage)}
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2 min-w-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9900] rounded-lg"
        >
          <div className="relative w-10 h-10 shrink-0 overflow-hidden rounded-lg bg-white">
            <Image
              src="/images/aws-sbc-logo.png"
              alt="AWS Student Builder Club Nusa Putra University Logo"
              fill
              sizes="44px"
              priority
              className="object-contain drop-shadow-[0_0_8px_rgba(255,255,255,0.18)] transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="leading-tight">
            <div className="text-sm sm:text-base font-bold tracking-tight text-white group-hover:text-[#FF9900] transition-colors">
              {t.nav.brandTitle}
            </div>
            <div className="text-[11px] sm:text-xs font-medium text-[#B6C2D1] tracking-wide">
              {t.nav.university}
            </div>
          </div>
        </a>

        {/* Center Navigation */}
        <nav
          aria-label={language==="id" ? "Navigasi utama" : "Primary Navigation"}
          className="hidden xl:flex items-center gap-1"
        >
          {NAV_SECTIONS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={publicLink(item.id, teamPage)}
                aria-current={isActive ? (teamPage ? "page" : "location") : undefined}
                onClick={() => setMobileOpen(false)}
                className={`relative whitespace-nowrap px-1.5 py-2 text-[13px] font-medium rounded-lg transition-colors duration-200 ${
                  isActive
                    ? "text-white"
                    : "text-[#B6C2D1] hover:text-white hover:bg-white/5"
                }`}
              >
                {t.nav[item.key]}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-indicator"
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 bg-[#FF9900] rounded-full"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Language Switcher + Join CTA */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <div
            className="flex items-center bg-[#030B17]/70 border border-white/15 rounded-full p-1"
            role="group"
            aria-label={language==="id" ? "Pilih bahasa" : "Language selector"}
          >
            <Globe className="w-3.5 h-3.5 text-[#00CFFF] ml-2 mr-1" />
            <button
              type="button"
              aria-pressed={language === "en"}
              onClick={() => setLanguage("en")}
              className={`px-2.5 py-1 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                language === "en"
                  ? "bg-[#0972D3] text-white shadow-sm"
                  : "text-[#B6C2D1] hover:text-white"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              aria-pressed={language === "id"}
              onClick={() => setLanguage("id")}
              className={`px-2.5 py-1 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                language === "id"
                  ? "bg-[#0972D3] text-white shadow-sm"
                  : "text-[#B6C2D1] hover:text-white"
              }`}
            >
              ID
            </button>
          </div>

          <a
            href="/login"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-white/15 hover:border-[#00CFFF] bg-[#030B17]/70 text-white text-xs font-bold transition-colors"
          >
            <LogIn className="w-3.5 h-3.5 text-[#00CFFF]" />
            <span>{language === "id" ? "Masuk" : "Login"}</span>
          </a>

          <a
            href={REGISTRATION_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#FF9900] hover:bg-[#EC8B00] text-[#030B17] text-sm font-bold tracking-tight shadow-[0_0_20px_rgba(255,153,0,0.28)] hover:shadow-[0_0_28px_rgba(255,153,0,0.45)] transition-all duration-200 hover:-translate-y-0.5"
          >
            <span>{t.nav.join}</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex xl:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setLanguage(language === "en" ? "id" : "en")}
            className="md:hidden px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-white/15 bg-[#030B17]/70 text-white"
            aria-label="Toggle Language"
          >
            {language.toUpperCase()}
          </button>
          <button
            type="button"
            ref={toggle}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="xl:hidden bg-[#071426]/98 border-b border-white/10 overflow-hidden"
          >
            <div className="px-4 py-5 space-y-2 max-h-[calc(100dvh-5rem)] overscroll-contain overflow-y-auto">
              <div className="grid grid-cols-2 gap-2">
                {NAV_SECTIONS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={publicLink(item.id, teamPage)}
                      aria-current={isActive ? (teamPage ? "page" : "location") : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={`px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[#0972D3]/25 text-white border border-[#0972D3]/50"
                          : "text-[#B6C2D1] hover:text-white hover:bg-white/5"
                      }`}
                    >
                      {t.nav[item.key]}
                    </a>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row gap-3">
                <a
                  href={REGISTRATION_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#FF9900] text-[#030B17] text-sm font-bold"
                >
                  <span>{t.nav.join}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <a
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-lg border border-[#00CFFF]/40 text-sm font-semibold text-[#00CFFF] hover:text-white"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{language === "id" ? "Masuk" : "Login"}</span>
                </a>
                <a
                  href="/committee"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center px-4 py-3 rounded-lg border border-white/15 text-sm font-medium text-[#B6C2D1] hover:text-white"
                >
                  {language === "id" ? "Pengurus" : "Committee"}
                </a>
                <a
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center px-4 py-3 rounded-lg border border-white/15 text-sm font-medium text-[#B6C2D1] hover:text-white"
                >
                  {t.nav.admin}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
