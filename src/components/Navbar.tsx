"use client";

import { publicLink } from "@/lib/publicRoutes";
import React, { useState, useEffect, useRef } from "react";
import { ClubWordmark } from "./ClubWordmark";
import { X, Globe, ArrowUpRight, ChevronDown, ChevronRight, UserRound } from "lucide-react";
import styles from "./Navbar.module.css";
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

const inlineMenu = "(min-width: 64rem)";
const fullMenu = "(min-width: 80rem)";
const secondary = new Set<string>(["about", "projects", "resources", "faq"]);

function currentSection() {
  for (let i = NAV_SECTIONS.length - 1; i >= 0; i--) {
    const { id } = NAV_SECTIONS[i];
    const section = document.getElementById(id);
    if (!section || section.getBoundingClientRect().top > 140) continue;
    // Events and projects can share a row. Respect the selected anchor there.
    if (id === "projects" && location.hash === "#events") {
      const events = document.getElementById("events");
      if (events && Math.abs(events.getBoundingClientRect().top - section.getBoundingClientRect().top) < 1) return "events";
    }
    return id;
  }
  return "home";
}

export function Navbar({ teamPage = false }: { teamPage?: boolean }) {
  const { language, setLanguage, t } = useLanguage();
  const [activeSection, setActiveSection] = useState<string>(teamPage ? "team" : "home");
  const [menu, setMenu] = useState<"mobile" | "more" | null>(null);
  const mobileOpen = menu === "mobile";
  const moreOpen = menu === "more";
  const closeMenu = () => setMenu(null);
  const header = useRef<HTMLElement>(null);
  const start = useRef<HTMLSpanElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  // Only change the palette when the top strip leaves or re-enters the viewport.
  useEffect(() => {
    const marker = start.current;
    if (!marker) return;
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(marker);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menu) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu();
        toggle.current?.focus();
      }
    };
    const outside = (event: Event) => {
      const area = menu === "more" ? toggle.current?.parentElement : header.current;
      if (!area?.contains(event.target as Node)) closeMenu();
    };
    const sizes = [inlineMenu, fullMenu].map(query => window.matchMedia(query));
    sizes.forEach(size => size.addEventListener("change", closeMenu));
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      sizes.forEach(size => size.removeEventListener("change", closeMenu));
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [menu]);

  useEffect(() => {
    const desktop = window.matchMedia(inlineMenu);
    if (teamPage) return;
    const onScroll = () => setActiveSection(currentSection());
    // The small-screen menu only needs the active link when it opens.
    const syncNavigation = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onScroll);
      if (!desktop.matches) return;
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("hashchange", onScroll);
    };
    syncNavigation();
    desktop.addEventListener("change", syncNavigation);
    return () => {
      desktop.removeEventListener("change", syncNavigation);
      window.removeEventListener("hashchange", onScroll);
      window.removeEventListener("scroll", onScroll);
    };
  }, [teamPage]);

  function toggleMenu(button: HTMLButtonElement, next: "mobile" | "more") {
    toggle.current = button;
    if (!menu && !teamPage) setActiveSection(currentSection());
    setMenu(menu === next ? null : next);
  }

  const id = language === "id";
  const navLabel = id ? "Navigasi utama" : "Primary Navigation";

  const link = (item: typeof NAV_SECTIONS[number]) => (
    <a
      key={item.id}
      data-secondary={secondary.has(item.id) || undefined}
      href={publicLink(item.id, teamPage)}
      aria-current={activeSection === item.id ? (teamPage ? "page" : "location") : undefined}
      onClick={closeMenu}
    >
      {t.nav[item.key]}
    </a>
  );
  const links = NAV_SECTIONS.map(link);

  const actions = (
    <>
      <a href="/login" className={styles.signIn} onClick={closeMenu}>
        <UserRound size={17} strokeWidth={1.85} aria-hidden="true" />
        {id ? "Masuk" : "Sign in"}
      </a>
      <a href={REGISTRATION_URL} className={styles.join} onClick={closeMenu}
        target="_blank" rel="noopener noreferrer">
        {t.nav.join}
        <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden="true" />
      </a>
    </>
  );

  return (
    <>
      <span ref={start} className={styles.start} aria-hidden="true" />
      <header ref={header} className={styles.header} data-scrolled={scrolled}>
        <div className={styles.bar}>
          <a
            href={publicLink("home", teamPage)}
            onClick={closeMenu}
            className={styles.brand}
            aria-label={`AWS ${t.nav.brandTitle}, ${t.nav.university}`}
          >
            <ClubWordmark university={t.nav.university} masthead />
          </a>
          <nav aria-label={navLabel} className={styles.navigation}>
            {links}
            <div className={styles.more}>
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-controls={moreOpen ? "more-pages" : undefined}
                onClick={event => toggleMenu(event.currentTarget, "more")}
                data-active={secondary.has(activeSection) || undefined}
              >
                {id ? "Lainnya" : "More"} <ChevronDown size={15} aria-hidden="true" />
              </button>
              {moreOpen && (
                <div id="more-pages" className={styles.menu}>
                  <div className={styles.sections}>{NAV_SECTIONS.filter(item => secondary.has(item.id)).map(link)}</div>
                </div>
              )}
            </div>
          </nav>
          <div className={styles.tools}>
            <div className={styles.languages} role="group" aria-label={id ? "Pilih bahasa" : "Language selector"}>
              <button type="button" lang="en" aria-pressed={!id} onClick={() => setLanguage("en")}>EN</button>
              <span aria-hidden="true">/</span>
              <button type="button" lang="id" aria-pressed={id} onClick={() => setLanguage("id")}>ID</button>
            </div>
            <button type="button" className={styles.switcher}
              onClick={() => setLanguage(id ? "en" : "id")}
              aria-label={id ? "Ganti bahasa ke Inggris" : "Toggle Language"}
              title={id ? "English" : "Bahasa Indonesia"}>
              <Globe size={16} strokeWidth={1.8} aria-hidden="true" />
              {language.toUpperCase()}
            </button>
            <div className={styles.actions}>{actions}</div>
            <button
              type="button" onClick={event => toggleMenu(event.currentTarget, "mobile")} className={styles.toggle}
              aria-label={mobileOpen ? (id ? "Tutup menu" : "Close menu") : (id ? "Buka menu" : "Open menu")}
              aria-expanded={mobileOpen}
              aria-controls={mobileOpen ? "mobile-menu" : undefined}
            >
              {mobileOpen ? <X size={23} aria-hidden="true" /> : (
                <svg width="23" height="20" viewBox="0 0 23 20" fill="none" aria-hidden="true">
                  <path d="M1 3h21M1 10h21M7 17h15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <nav id="mobile-menu" aria-label={navLabel} className={styles.menu}>
            <div className={styles.sections}>{links}</div>
            <div className={styles.account}>
              <div className={styles.mobileActions}>{actions}</div>
              <div className={styles.staff}>
                <a href="/committee" onClick={closeMenu}>
                  {id ? "Pengurus" : "Committee"} <ChevronRight size={15} aria-hidden="true" />
                </a>
                <a href="/admin" onClick={closeMenu}>
                  {t.nav.admin} <ChevronRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
