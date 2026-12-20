"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Compass, ExternalLink, Search } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { ProgramDifficulty } from "@/types/club";

const LEARNING_PATHS: Array<{
  level: ProgramDifficulty;
  color: string;
  title: { en: string; id: string };
  steps: { en: string[]; id: string[] };
}> = [
  {
    level: "Beginner",
    color: "#FF9900",
    title: {
      en: "Cloud Foundations Path",
      id: "Jalur Fondasi Cloud",
    },
    steps: {
      en: [
        "1. Start with AWS Educate Cloud 101",
        "2. Complete AWS Skill Builder Cloud Practitioner Essentials",
        "3. Launch your first S3 static site via Hands-On Tutorials",
      ],
      id: [
        "1. Mulai dengan AWS Educate Cloud 101",
        "2. Selesaikan AWS Skill Builder Cloud Practitioner Essentials",
        "3. Luncurkan situs statis S3 pertama Anda via Tutorial Praktik",
      ],
    },
  },
  {
    level: "Intermediate",
    color: "#00CFFF",
    title: {
      en: "Building a serverless API",
      id: "Membuat API serverless",
    },
    steps: {
      en: [
        "1. Create a Lambda function and connect it to API Gateway",
        "2. Save the request data in DynamoDB",
        "3. Test the API and review the logs in CloudWatch",
      ],
      id: [
        "1. Buat fungsi Lambda dan hubungkan ke API Gateway",
        "2. Simpan data permintaan di DynamoDB",
        "3. Uji API dan periksa log di CloudWatch",
      ],
    },
  },
  {
    level: "Advanced",
    color: "#8C4FFF",
    title: {
      en: "Solutions Architect & DevOps Path",
      id: "Jalur Solutions Architect & DevOps",
    },
    steps: {
      en: [
        "1. Read the AWS guides for VPC, ECS and CDK",
        "2. Deploy a web application with a separate database",
        "3. Review the Solutions Architect exam guide",
      ],
      id: [
        "1. Pelajari Dokumentasi AWS untuk VPC, ECS & CDK",
        "2. Jalankan aplikasi web dengan basis data terpisah",
        "3. Baca panduan ujian Solutions Architect",
      ],
    },
  },
];

const idCategory: Record<string,string> = {
  "Student Platform":"Platform mahasiswa", "Digital Learning":"Pembelajaran digital",
  "Community Hub":"Komunitas", "Hands-On Labs":"Lab praktik",
  "Reference":"Referensi", "Certifications":"Sertifikasi",
};

export function ResourcesSection() {
  const { language, t } = useLanguage();
  const { data } = useClubData();
  const [query, setQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<
    "All" | ProgramDifficulty
  >("All");

  const filteredResources = useMemo(() => {
    return data.resources.filter((r) => {
      const matchesLevel = levelFilter === "All" || r.level === levelFilter || r.level === "All Levels";
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.description[language].toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        (language === "id" && idCategory[r.category]?.toLowerCase().includes(q));
      return matchesLevel && matchesQuery;
    });
  }, [data.resources, query, levelFilter, language]);

  return (
    <section
      id="resources"
      className="relative py-24 sm:py-28 bg-[#071426] text-white overflow-hidden"
    >
      <div className="absolute inset-0 bg-aws-grid opacity-35 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#0972D3]/20 border border-[#0972D3]/40 text-[#00CFFF] text-xs font-bold uppercase tracking-widest">
              {t.resources.badge}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              {t.resources.heading}
            </h2>
            <p className="text-[#B6C2D1] text-base sm:text-lg">
              {t.resources.subheading}
            </p>
          </div>

          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-[#B6C2D1] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                aria-label={t.resources.searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.resources.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#030B17] border border-white/15 text-sm text-white placeholder:text-[#B6C2D1]/85 focus:outline-none focus:border-[#00CFFF]"
              />
            </div>
            <select
              value={levelFilter}
              onChange={(e) =>
                setLevelFilter(
                  e.target.value as "All" | ProgramDifficulty
                )
              }
              aria-label={language === "id" ? "Pilih tingkat" : "Filter by level"}
              className="px-4 py-2.5 rounded-xl bg-[#030B17] border border-white/15 text-sm text-white focus:outline-none focus:border-[#00CFFF]"
            >
              <option value="All">{t.resources.allLevels}</option>
              <option value="Beginner">{t.programs.levels.Beginner}</option>
              <option value="Intermediate">{t.programs.levels.Intermediate}</option>
              <option value="Advanced">{t.programs.levels.Advanced}</option>
            </select>
          </div>
        </div>

        {/* Official Platforms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {!filteredResources.length && <p className="col-span-full py-4 text-[#B6C2D1]" role="status">
            {language === "id" ? "Tidak ada hasil. Coba kata kunci atau tingkat lain." : "No matches. Try a different topic or level."}
          </p>}
          {filteredResources.map((res, idx) => (
            <motion.a
              key={res.id}
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              whileHover={{ y: -4 }}
              className="group p-6 rounded-2xl bg-[#030B17]/90 border border-white/10 hover:border-[#FF9900]/50 flex flex-col justify-between gap-5 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-[#0972D3]/20 text-[#00CFFF] text-[11px] font-bold uppercase">
                    {language === "id" ? idCategory[res.category] || res.category : res.category}
                  </span>
                  <span className="text-[11px] font-semibold text-[#B6C2D1]">
                    {res.level === "All Levels" ? t.resources.allLevels : t.programs.levels[res.level]}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-5 h-5 text-[#FF9900] shrink-0" />
                  <h3 className="text-lg font-bold text-white group-hover:text-[#FF9900] transition-colors">
                    {res.title}
                  </h3>
                </div>
                <p className="text-sm text-[#B6C2D1] leading-relaxed">
                  {res.description[language]}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-bold text-[#FF9900]">
                <span>{t.resources.visitPlatform}</span>
                <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </motion.a>
          ))}
        </div>

        {/* Suggested Learning Paths */}
        <div className="space-y-6">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-[#FF9900]" />
            <h3 className="text-xl font-extrabold text-white">
              {t.resources.pathsTitle}
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {LEARNING_PATHS.map((path) => (
              <div
                key={t.programs.levels[path.level]}
                className="p-6 rounded-2xl bg-[#030B17]/80 border border-white/10 space-y-4"
              >
                <span
                  className="inline-block px-3 py-1 rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: `${path.color}20`,
                    color: path.color,
                  }}
                >
                  {t.programs.levels[path.level]}
                </span>
                <h4 className="text-lg font-bold text-white">
                  {path.title[language]}
                </h4>
                <ul className="space-y-2.5 text-sm text-[#B6C2D1]">
                  {path.steps[language].map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
