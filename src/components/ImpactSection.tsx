"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import {
  Users,
  Terminal,
  CalendarCheck,
  FolderGit2,
  Award,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { CommunityMetric } from "@/types/club";

function AnimatedCounter({
  target,
  suffix = "",
}: {
  target: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    let startTime: number | null = null;
    const duration = 1200;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    const id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [isInView, target]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

function MetricIcon({ metricKey }: { metricKey: CommunityMetric["key"] }) {
  const cls = "w-6 h-6 text-[#00CFFF]";
  switch (metricKey) {
    case "members":
      return <Users className={cls} />;
    case "workshops":
      return <Terminal className={cls} />;
    case "events":
      return <CalendarCheck className={cls} />;
    case "projects":
      return <FolderGit2 className={cls} />;
    case "achievements":
      return <Award className={cls} />;
  }
}

export function ImpactSection() {
  const { language, t } = useLanguage();
  const { data } = useClubData();

  const verifiedMetrics = data.metrics.filter(
    (m) => m.verified && m.value > 0
  );

  return (
    <section
      id="impact"
      className="relative py-20 sm:py-24 bg-[#030B17] text-white overflow-hidden border-y border-white/10"
    >
      {/* Subtle Network Background */}
      <div className="absolute inset-0 bg-aws-grid opacity-45 pointer-events-none" />
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[720px] h-[280px] bg-[#0972D3]/15 blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0972D3]/15 border border-[#0972D3]/30 text-[#00CFFF] text-xs font-bold uppercase tracking-widest">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FF9900]" />
            {t.impact.badge}
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {t.impact.heading}
          </h2>
          <p className="text-[#B6C2D1] text-base sm:text-lg">
            {t.impact.subheading}
          </p>
        </div>

        {verifiedMetrics.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {verifiedMetrics.map((metric, idx) => (
              <motion.div
                key={metric.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="p-6 rounded-2xl bg-[#071426]/90 border border-white/10 hover:border-[#00CFFF]/40 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-[#0972D3]/15 border border-[#0972D3]/30 flex items-center justify-center">
                  <MetricIcon metricKey={metric.key} />
                </div>
                <div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    <AnimatedCounter
                      target={metric.value}
                      suffix={metric.suffix}
                    />
                  </div>
                  <div className="text-sm font-medium text-[#B6C2D1] mt-1">
                    {metric.label[language]}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="max-w-2xl mx-auto p-8 rounded-2xl bg-[#071426]/85 border border-white/10 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-xl bg-[#FF9900]/15 border border-[#FF9900]/30 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-[#FF9900]" />
            </div>
            <h3 className="text-lg font-bold text-white">
              {t.impact.pendingNoticeTitle}
            </h3>
            <p className="text-sm text-[#B6C2D1] leading-relaxed">
              {t.impact.pendingNoticeDesc}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
