"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";

export function FaqSection() {
  const { language, t } = useLanguage();
  const { data } = useClubData();
  const [openId, setOpenId] = useState<string | null>(
    data.faqs[0]?.id ?? null
  );

  const sortedFaqs = [...data.faqs].sort((a, b) => a.order - b.order);

  return (
    <section
      id="faq"
      className="relative py-24 sm:py-28 bg-white text-[#232F3E]"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-14">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FF9900]/15 text-[#8A4B00] text-xs font-bold uppercase tracking-widest">
            <HelpCircle className="w-3.5 h-3.5" />
            {t.faq.badge}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#071426]">
            {t.faq.heading}
          </h2>
          <p className="text-[#232F3E]/80 text-base sm:text-lg max-w-2xl mx-auto">
            {t.faq.subheading}
          </p>
        </div>

        <div className="space-y-3">
          {sortedFaqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className={`rounded-2xl border transition-colors ${
                  isOpen
                    ? "border-[#0972D3]/40 bg-[#F3F6F9]"
                    : "border-[#232F3E]/12 bg-white hover:border-[#232F3E]/25"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left font-bold text-[#071426] cursor-pointer"
                >
                  <span className="text-base sm:text-lg">
                    {faq.question[language]}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#FF9900] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 text-sm sm:text-base text-[#232F3E]/85 leading-relaxed">
                        {faq.answer[language]}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
