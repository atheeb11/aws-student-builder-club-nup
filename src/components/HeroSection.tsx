"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown, MapPin } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { REGISTRATION_URL } from "@/lib/constants";
import { HeroCloudCanvas } from "./HeroCloudCanvas";

export function HeroSection() {
  const { t } = useLanguage();

  return (
    <section
      id="home"
      className="relative min-h-screen pt-24 pb-16 flex flex-col justify-center overflow-hidden bg-gradient-to-b from-[#071426] via-[#071426] to-[#030B17]"
    >
      {/* Atmospheric Lighting & Grid */}
      <div className="absolute inset-0 bg-aws-grid opacity-70 pointer-events-none" />
      <div
        className="absolute -top-40 -left-40 w-[560px] h-[560px] rounded-full bg-[#0972D3]/20 blur-[140px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute top-1/4 right-0 w-[520px] h-[520px] rounded-full bg-[#FF9900]/12 blur-[150px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 left-1/3 w-[440px] h-[440px] rounded-full bg-[#00CFFF]/10 blur-[140px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Clean Enterprise Typography */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center border-l-2 border-[#FF9900] pl-3 text-xs font-semibold tracking-[0.14em] text-white uppercase">
                {t.hero.eyebrow}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B6C2D1]">
                <MapPin className="w-3.5 h-3.5 text-[#FF9900]" />
                {t.hero.locationBadge}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-[4.25rem] font-extrabold tracking-tight leading-[1.06]">
              <span className="block text-white">{t.hero.headlineLine1}</span>
              <span className="block text-[#FF9900] mt-1">
                {t.hero.headlineLine2}
              </span>
            </h1>

            <p className="text-lg sm:text-xl font-semibold text-white/95 tracking-tight">
              {t.hero.supporting}
            </p>

            <p className="text-base sm:text-lg text-[#B6C2D1] leading-relaxed max-w-xl">
              {t.hero.description}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <a
                href={REGISTRATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-[#FF9900] hover:bg-[#EC8B00] text-[#030B17] font-bold text-base transition-all duration-200 hover:-translate-y-0.5"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="w-5 h-5" />
              </a>

              <a
                href="#programs"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 hover:border-[#00CFFF]/50 text-white font-semibold text-base transition-all duration-200 cursor-pointer"
              >
                <span>{t.hero.secondaryCta}</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: 3D Cloud Visualization + Floating AWS Emblem */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: "easeOut" }}
            className="lg:col-span-6 relative"
          >
            <div className="relative">
              <HeroCloudCanvas />
              {/* Subtle floating AWS wordmark badge centered with the 3D cloud */}
              <div
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                aria-hidden="true"
              >
                <div className="-mt-10 px-4 py-1.5 rounded-full bg-[#071426]/45 backdrop-blur-xs border border-white/15 shadow-[0_0_30px_rgba(0,207,255,0.22)]">
                  <span className="text-xl sm:text-2xl font-black tracking-tight text-white">
                    aws
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={false}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.6 }}
        className="relative z-10 mt-8 flex justify-center"
      >
        <a
          href="#about"
          className="inline-flex flex-col items-center gap-1.5 text-xs font-medium tracking-wider uppercase text-[#B6C2D1] hover:text-[#FF9900] transition-colors"
        >
          <span>{t.hero.scrollCue}</span>
          <span>
            <ChevronDown className="w-5 h-5 text-[#FF9900]" />
          </span>
        </a>
      </motion.div>
    </section>
  );
}
