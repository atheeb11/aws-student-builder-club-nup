"use client";

import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { REGISTRATION_URL } from "@/lib/constants";
import { ClubSocialLinks } from "./ClubSocialLinks";
import styles from "./HeroSection.module.css";

export function HeroSection() {
  const { t, language } = useLanguage();

  return (
    <section id="home" className={styles.hero} aria-labelledby="club-heading">
      <div className={styles.wrap}>
        <div className={styles.main}>
          <div className={styles.copy}>
            <p className={styles.university}>{t.hero.eyebrow}</p>
            <h1 id="club-heading">
              {t.hero.headlineLine1} <span>{t.hero.headlineLine2}</span>
            </h1>
            <p className={styles.description}>{t.hero.description}</p>
            <div className={styles.actions}>
              <a className={styles.join} href={REGISTRATION_URL} target="_blank" rel="noopener noreferrer">
                {t.hero.primaryCta} <ArrowUpRight size={18} strokeWidth={2.2} aria-hidden="true" />
              </a>
              <a className={styles.programs} href="#programs">
                {t.hero.secondaryCta} <ArrowRight size={18} aria-hidden="true" />
              </a>
            </div>
          </div>
          <picture className={styles.art}>
            <source media="(max-width: 900px)" srcSet="/images/club-cloud-mobile.webp" />
            <Image src="/images/club-cloud.webp" width={1536} height={1024}
              loading="eager" fetchPriority="high" alt="" />
          </picture>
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
