"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Maximize2, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { GALLERY_CATEGORIES } from "@/lib/constants";
import { GalleryItem } from "@/types/club";

export function GallerySection() {
  const { language, t } = useLanguage();
  const { data } = useClubData();
  const [filter, setFilter] = useState<string>("All");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const publishedMedia = useMemo(
    () => data.gallery.filter((g) => g.published),
    [data.gallery]
  );

  const filteredMedia = useMemo(() => {
    if (filter === "All") return publishedMedia;
    return publishedMedia.filter((g) => g.category === filter);
  }, [publishedMedia, filter]);

  if (!publishedMedia.length) return null;

  return (
    <section
      id="gallery"
      className="relative py-24 sm:py-28 bg-[#F3F6F9] text-[#232F3E]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-10">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#0972D3]/10 text-[#0972D3] text-xs font-bold uppercase tracking-widest">
            {t.gallery.badge}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#071426]">
            {t.gallery.heading}
          </h2>
          <p className="text-[#232F3E]/80 text-base sm:text-lg">
            {t.gallery.subheading}
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          <button
            type="button"
            onClick={() => setFilter("All")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
              filter === "All"
                ? "bg-[#071426] text-white"
                : "bg-white text-[#232F3E]/75 border border-[#232F3E]/10 hover:border-[#0972D3]"
            }`}
          >
            {t.gallery.allFilter}
          </button>
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                filter === cat
                  ? "bg-[#071426] text-white"
                  : "bg-white text-[#232F3E]/75 border border-[#232F3E]/10 hover:border-[#0972D3]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Masonry Gallery or Authentic Empty State */}
        {filteredMedia.length === 0 ? (
          <div className="max-w-2xl mx-auto p-10 sm:p-14 rounded-2xl bg-white border border-[#232F3E]/10 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#071426] flex items-center justify-center">
              <Camera className="w-7 h-7 text-[#00CFFF]" />
            </div>
            <h3 className="text-xl font-bold text-[#071426]">
              {t.gallery.emptyTitle}
            </h3>
            <p className="text-sm sm:text-base text-[#232F3E]/75 leading-relaxed">
              {t.gallery.emptyDesc}
            </p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filteredMedia.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="break-inside-avoid rounded-2xl overflow-hidden bg-white border border-[#232F3E]/10 shadow-xs group relative cursor-pointer"
                onClick={() => setLightboxItem(item)}
              >
                {item.mediaType === "video" ? (
                  <video
                    src={item.mediaUrl}
                    className="w-full h-auto block"
                    muted
                    playsInline
                  />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.mediaUrl}
                    alt={item.title[language]}
                    loading="lazy"
                    className="w-full h-auto block transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                )}
                <div className="p-4 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-[#0972D3]">
                      {item.category}
                    </div>
                    <div className="text-sm font-bold text-[#071426]">
                      {item.title[language]}
                    </div>
                  </div>
                  <Maximize2 className="w-4 h-4 text-[#232F3E]/50 group-hover:text-[#FF9900]" />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#030B17]/95 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setLightboxItem(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="absolute top-6 right-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Close preview"
            >
              <X className="w-6 h-6" />
            </button>
            <div
              className="max-w-5xl max-h-[85vh] flex flex-col items-center gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              {lightboxItem.mediaType === "video" ? (
                <video
                  src={lightboxItem.mediaUrl}
                  controls
                  autoPlay
                  className="max-h-[75vh] rounded-xl"
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={lightboxItem.mediaUrl}
                  alt={lightboxItem.title[language]}
                  className="max-h-[75vh] w-auto rounded-xl object-contain"
                />
              )}
              <div className="text-center text-white">
                <div className="text-xs font-bold text-[#FF9900]">
                  {lightboxItem.category}
                </div>
                <div className="text-base font-bold">
                  {lightboxItem.title[language]}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
