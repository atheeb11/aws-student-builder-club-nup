"use client";

import { publicLink } from "@/lib/publicRoutes";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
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

const desktopMenu = "(min-width: 80rem)";

function currentSection() {
  for (let i = NAV_SECTIONS.length - 1; i >= 0; i--) {
    const { id } = NAV_SECTIONS[i];
    const section = document.getElementById(id);
    if (section && section.getBoundingClientRect().top <= 140) return id;
  }
  return "home";
}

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
    const desktop = window.matchMedia(desktopMenu);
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
    const desktop = window.matchMedia(desktopMenu);
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      if (!teamPage) setActiveSection(currentSection());
    };
    // The small-screen menu only needs the active link when it opens.
    const syncNavigation = () => {
      window.removeEventListener("scroll", onScroll);
      if (!desktop.matches) return;
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    };
    syncNavigation();
    desktop.addEventListener("change", syncNavigation);
    return () => {
      desktop.removeEventListener("change", syncNavigation);
      window.removeEventListener("scroll", onScroll);
    };
  }, [teamPage]);

  function toggleMenu() {
    if (!mobileOpen && !teamPage) setActiveSection(currentSection());
    setMobileOpen(!mobileOpen);
  }

  return (
    <header ref={header}
      className={`fixed top-0 inset-x-0 z-50 h-(--site-header-height) border-b border-white/10 bg-[#111f31] xl:transition-colors ${
        scrolled
          ? "xl:bg-[#071426]/95 xl:backdrop-blur-md xl:shadow-lg"
          : "xl:bg-[#111f31]/95 xl:backdrop-blur-sm"
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-2">
        {/* Left: Original Logo + Brand */}
        <a
          href={publicLink("home", teamPage)}
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2 min-w-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9900] rounded-lg"
        >
          <div className="relative size-9 sm:size-10 shrink-0 overflow-hidden rounded-lg bg-white">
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
            <div className="text-[13px] min-[360px]:text-sm sm:text-base font-bold tracking-tight text-white group-hover:text-[#FF9900] transition-colors">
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
                  <span aria-hidden="true" className="absolute inset-x-3 -bottom-0.5 h-0.5 bg-[#FF9900] rounded-full" />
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
        <div className="flex xl:hidden shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLanguage(language === "en" ? "id" : "en")}
            className="md:hidden min-h-11 min-w-11 text-xs font-semibold rounded-lg border border-white/15 bg-[#030B17]/70 text-white"
            aria-label="Toggle Language"
          >
            {language.toUpperCase()}
          </button>
          <button
            type="button"
            ref={toggle}
            onClick={toggleMenu}
            className="p-2.5 rounded-lg text-white hover:bg-white/10 transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls={mobileOpen ? "mobile-menu" : undefined}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-menu"
          aria-label={language === "id" ? "Navigasi utama" : "Primary Navigation"}
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--site-header-height))] overflow-y-auto overscroll-contain bg-aws-midnight px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-3 shadow-lg xl:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            {NAV_SECTIONS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={publicLink(item.id, teamPage)}
                  aria-current={isActive ? (teamPage ? "page" : "location") : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-11 items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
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
              onClick={() => setMobileOpen(false)}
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
        </nav>
      )}
    </header>
  );
}
