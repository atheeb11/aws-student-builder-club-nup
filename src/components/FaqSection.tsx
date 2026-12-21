"use client";

import { HelpCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";

export function FaqSection() {
  const { language, t } = useLanguage();
  const { data } = useClubData();
  const sortedFaqs = [...data.faqs].sort((a, b) => a.order - b.order);

  return (
    <section
      id="faq"
      className="relative py-14 sm:py-20 bg-white text-[#232F3E]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-9 sm:mb-12">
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

        <div className="grid gap-x-14 md:grid-cols-2">
          {sortedFaqs.map(faq => (
            <article key={faq.id} className="border-t border-slate-200 py-5 sm:py-6">
              <h3 className="text-base font-bold leading-snug text-[#071426] sm:text-lg">
                {faq.question[language]}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">
                {faq.answer[language]}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
