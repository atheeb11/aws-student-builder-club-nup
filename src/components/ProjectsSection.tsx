"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Code2,
  ExternalLink,
  FolderGit2,
  Layers,
  Users,
  X,
} from "lucide-react";
import { GitHubIcon } from "./BrandIcons";
import { useLanguage } from "@/context/LanguageContext";
import { useClubData } from "@/context/ClubDataContext";
import { PROJECT_CATEGORIES } from "@/lib/constants";
import { ProjectCategory, StudentProject } from "@/types/club";

export function ProjectsSection() {
  const { language, t } = useLanguage();
  const { data } = useClubData();
  const [activeCategory, setActiveCategory] = useState<
    "All" | ProjectCategory
  >("All");
  const [selectedProject, setSelectedProject] =
    useState<StudentProject | null>(null);

  const publishedProjects = useMemo(
    () => data.projects.filter((p) => p.published),
    [data.projects]
  );

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return publishedProjects;
    return publishedProjects.filter((p) => p.category === activeCategory);
  }, [publishedProjects, activeCategory]);

  return (
    <section
      id="projects"
      className="relative py-24 sm:py-28 bg-[#030B17] text-white overflow-hidden"
    >
      <div className="absolute inset-0 bg-aws-grid opacity-35 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-4 mb-10">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#00CFFF]/15 border border-[#00CFFF]/30 text-[#00CFFF] text-xs font-bold uppercase tracking-widest">
            {t.projects.badge}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            {t.projects.heading}
          </h2>
          <p className="text-[#B6C2D1] text-base sm:text-lg">
            {t.projects.subheading}
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-12">
          <button
            type="button"
            onClick={() => setActiveCategory("All")}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeCategory === "All"
                ? "bg-[#FF9900] text-[#030B17]"
                : "bg-[#071426] text-[#B6C2D1] border border-white/10 hover:border-white/30 hover:text-white"
            }`}
          >
            {t.projects.allCategories}
          </button>
          {PROJECT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeCategory === cat
                  ? "bg-[#FF9900] text-[#030B17]"
                  : "bg-[#071426] text-[#B6C2D1] border border-white/10 hover:border-white/30 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Projects Grid or Honest Empty State */}
        {filteredProjects.length === 0 ? (
          <div className="max-w-2xl mx-auto p-10 sm:p-14 rounded-2xl bg-[#071426]/90 border border-white/10 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#0972D3]/15 border border-[#0972D3]/30 flex items-center justify-center">
              <FolderGit2 className="w-7 h-7 text-[#00CFFF]" />
            </div>
            <h3 className="text-xl font-bold text-white">
              {t.projects.emptyTitle}
            </h3>
            <p className="text-sm sm:text-base text-[#B6C2D1] leading-relaxed">
              {t.projects.emptyDesc}
            </p>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {filteredProjects.map((project) => (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-2xl bg-[#071426] border border-white/10 hover:border-[#00CFFF]/40 overflow-hidden flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="h-44 bg-[#030B17] relative flex items-center justify-center overflow-hidden">
                      {project.thumbnailUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={project.thumbnailUrl}
                          alt={project.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Code2 className="w-12 h-12 text-[#0972D3]/60" />
                      )}
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#030B17]/85 border border-white/15 text-[11px] font-bold text-[#00CFFF]">
                        {project.category}
                      </span>
                    </div>

                    <div className="p-6 space-y-3">
                      <h3 className="text-xl font-bold text-white">
                        {project.title}
                      </h3>
                      <p className="text-sm text-[#B6C2D1] line-clamp-3">
                        {project.description[language]}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {project.awsServices.slice(0, 3).map((svc) => (
                          <span
                            key={svc}
                            className="px-2 py-0.5 rounded bg-[#FF9900]/15 text-[#FF9900] text-[11px] font-semibold"
                          >
                            {svc}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="text-sm font-bold text-[#00CFFF] hover:text-white cursor-pointer"
                    >
                      {t.projects.viewDetails}
                    </button>
                    <div className="flex items-center gap-2">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-white/5 hover:bg-white/15 text-white"
                          aria-label={t.projects.viewGithub}
                        >
                          <GitHubIcon className="w-4 h-4" />
                        </a>
                      )}
                      {project.liveDemoUrl && (
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-[#FF9900] text-[#030B17] hover:bg-[#EC8B00]"
                          aria-label={t.projects.viewDemo}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#030B17]/85 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl bg-[#071426] border border-white/15 p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="px-2.5 py-1 rounded-md bg-[#00CFFF]/15 text-[#00CFFF] text-xs font-bold">
                    {selectedProject.category}
                  </span>
                  <h3 className="text-2xl font-extrabold text-white mt-2">
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="p-2 rounded-lg text-[#B6C2D1] hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-[#B6C2D1] leading-relaxed">
                {selectedProject.description[language]}
              </p>

              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FF9900] flex items-center gap-1.5">
                  <Layers className="w-4 h-4" />
                  {t.projects.awsServices}
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.awsServices.map((s) => (
                    <span
                      key={s}
                      className="px-3 py-1 rounded-lg bg-[#030B17] border border-white/10 text-xs font-semibold text-white"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#00CFFF]">
                  {t.projects.techStack}
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded-lg bg-white/5 text-xs text-[#B6C2D1]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-white/80 flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  {t.projects.teamMembers}
                </div>
                <p className="text-sm text-[#B6C2D1]">
                  {selectedProject.teamMembers.join(", ")}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap gap-3 justify-end">
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-sm font-semibold text-white"
                  >
                    <GitHubIcon className="w-4 h-4" />
                    <span>{t.projects.viewGithub}</span>
                  </a>
                )}
                {selectedProject.liveDemoUrl && (
                  <a
                    href={selectedProject.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF9900] text-[#030B17] text-sm font-bold"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{t.projects.viewDemo}</span>
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
