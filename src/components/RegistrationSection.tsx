"use client";

import React from "react";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Gift,
  MailCheck,
  QrCode,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { KIT_URL, REGISTRATION_URL } from "@/lib/constants";

export function RegistrationSection() {
  const { t, language } = useLanguage();

  return (
    <section
      id="register"
      className="relative py-24 sm:py-28 bg-gradient-to-b from-[#030B17] via-[#071426] to-[#030B17] text-white overflow-hidden"
    >
      <div className="absolute inset-0 bg-aws-grid opacity-45 pointer-events-none" />
      <div
        className="absolute -top-32 right-10 w-[460px] h-[460px] rounded-full bg-[#FF9900]/12 blur-[140px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 left-10 w-[420px] h-[420px] rounded-full bg-[#0972D3]/18 blur-[140px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-14">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#FF9900]/15 border border-[#FF9900]/35 text-[#FF9900] text-xs font-bold uppercase tracking-widest">
            {t.registration.badge}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            {t.registration.heading}
          </h2>
          <p className="text-[#B6C2D1] text-base sm:text-lg leading-relaxed">
            {t.registration.description}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Benefits & Requirements */}
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 rounded-3xl bg-[#071426]/90 border border-white/10 p-6 sm:p-8 space-y-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Benefits */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#FF9900]" />
                  {t.registration.benefitsTitle}
                </h3>
                <ul className="space-y-2.5 text-sm text-[#B6C2D1]">
                  {t.registration.benefits.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#FF9900] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Requirements */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <ClipboardCheck className="w-5 h-5 text-[#00CFFF]" />
                  {t.registration.requirementsTitle}
                </h3>
                <ul className="space-y-2.5 text-sm text-[#B6C2D1]">
                  {t.registration.requirements.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#00CFFF] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Important Builder Kit Banner */}
            <div className="p-5 rounded-2xl bg-[#FF9900]/12 border border-[#FF9900]/35 space-y-2.5">
              <div className="flex items-start gap-3">
                <Gift className="w-5 h-5 text-[#FF9900] shrink-0 mt-0.5" />
                <p className="text-sm sm:text-base font-bold text-white">
                  {t.registration.kitBanner}
                </p>
              </div>
              <div className="flex items-start gap-3 pl-8">
                <MailCheck className="w-4 h-4 text-[#00CFFF] shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-[#B6C2D1]">
                  {t.registration.emailNotice}
                  <a className="mt-3 flex items-center gap-1 font-semibold text-[#ffb23b] hover:underline" href={KIT_URL}>
                    {language==="id"?"Sudah diundang? Buka formulir kit":"Already invited? Open the kit form"}<ArrowUpRight size={16}/>
                  </a>
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right: Direct Registration CTA + Functional QR Code */}
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5 rounded-3xl bg-[#071426]/95 border border-[#0972D3]/35 p-6 sm:p-8 flex flex-col items-center justify-between text-center space-y-6 shadow-[0_0_50px_rgba(9,114,211,0.14)]"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00CFFF]">
                <QrCode className="w-4 h-4" />
                <span>{t.registration.qrTitle}</span>
              </div>
              <p className="text-xs sm:text-sm text-[#B6C2D1] max-w-xs mx-auto">
                {t.registration.qrSubtitle}
              </p>
            </div>

            <div className="max-w-full p-4 rounded-2xl bg-white shadow-xl">
              <QRCodeSVG
                value={REGISTRATION_URL}
                title={t.registration.qrTitle}
                className="max-w-full h-auto"
                size={196}
                bgColor="#FFFFFF"
                fgColor="#071426"
                level="M"
              />
            </div>

            <a
              href={REGISTRATION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-[#FF9900] hover:bg-[#EC8B00] text-[#030B17] font-extrabold text-sm sm:text-base shadow-[0_0_28px_rgba(255,153,0,0.32)] hover:shadow-[0_0_38px_rgba(255,153,0,0.5)] transition-all hover:-translate-y-0.5"
            >
              <span>{t.registration.ctaButton}</span>
              <ArrowUpRight className="w-5 h-5" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
