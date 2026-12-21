"use client";

import { ArrowDown, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { REGISTRATION_URL } from "@/lib/constants";
import { ClubSocialLinks } from "./ClubSocialLinks";
import { HeroCloudCanvas } from "./HeroCloudCanvas";
import styles from "./HeroSection.module.css";

export function HeroSection() {
  const { t, language } = useLanguage();

  return (
    <section id="home" className={styles.hero} aria-labelledby="club-heading">
      <div aria-hidden="true" className="absolute inset-0 bg-aws-grid opacity-70 pointer-events-none" />
      <div className={styles.wrap}>
        <div className={styles.main}>
          <div className={styles.copy}>
            <p className={styles.university}>{t.hero.eyebrow}</p>
            <h1 id="club-heading">
              {t.hero.headlineLine1} <span>{t.hero.headlineLine2}</span>
            </h1>
            <p className={styles.description}>{t.hero.description}</p>
            <div className={styles.actions}>
              <a className={styles.join} href={REGISTRATION_URL} target="_blank" rel="noopener noreferrer"
                aria-label={t.hero.primaryCta + (language === "id" ? " — daftar sebagai anggota AWS Student Builder Club" : " — apply for AWS Student Builder Club membership")}>
                {t.hero.primaryCta} <ArrowUpRight size={18} strokeWidth={2.2} aria-hidden="true" />
              </a>
              <a className={styles.programs} href="#programs">
                {t.hero.secondaryCta} <ArrowRight size={18} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className={styles.art} aria-hidden="true">
            <HeroCloudCanvas />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="-mt-6 lg:-mt-10 px-4 py-1.5 rounded-full bg-[#071426]/80 lg:backdrop-blur-xs border border-white/15 shadow-[0_0_30px_rgba(0,207,255,0.22)]">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-white">aws</span>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.strip}>
          <nav className={styles.social} aria-label={language === "id" ? "Komunitas klub" : "Club community"}>
            <ClubSocialLinks />
          </nav>
          <span className={styles.location}><MapPin size={16} aria-hidden="true" />{t.hero.locationBadge}</span>
          <a href="#about" aria-label={t.hero.scrollCue} className={styles.about}>
            <span>{t.hero.scrollCue}</span> <ArrowDown size={18} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
