"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ScrollPerspective3D } from "@/components/ui/ScrollPerspective3D";
import { GlossyCard3D } from "@/components/ui/GlossyCard3D";
import { Parallax3DLayer } from "@/components/ui/Parallax3DLayer";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { coderAudio } from "@/lib/audio/coderAudio";

export function ProjectsSection() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="projects"
      className="relative z-10 border-t border-white/12 bg-black/25 py-24 sm:py-32 px-6 sm:px-10 lg:px-16 overflow-x-clip"
    >
      <ScrollPerspective3D className="mx-auto max-w-[1440px]">
        <SectionHeader
          index="03"
          eyebrow="Projects"
          command="ls -la ./builds"
          title="Selected builds & platforms."
          description="Flagship production applications delivered across fintech, SaaS, and e-commerce alongside independent full-stack work."
        />

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
          {PORTFOLIO_DATA.projects.map((project, idx) => (
            <Parallax3DLayer
              key={project.id}
              offsetY={idx % 2 === 0 ? 16 : 34}
              rotateRange={2.5}
              className="h-full"
            >
              <motion.div
                onMouseEnter={() => coderAudio.playHoverTick()}
                initial={{
                  opacity: 0,
                  y: reducedMotion ? 0 : 42,
                  rotateX: reducedMotion ? 0 : 14,
                  rotateY: reducedMotion ? 0 : idx % 2 === 0 ? 7 : -7,
                  scale: reducedMotion ? 1 : 0.92,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                  rotateX: 0,
                  rotateY: 0,
                  scale: 1,
                }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{
                  duration: reducedMotion ? 0.01 : 0.85,
                  delay: reducedMotion ? 0 : idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="perspective-1200 h-full"
              >
                <GlossyCard3D tiltStrength={8} className="p-8 sm:p-10">
                  <article className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-[0.24em] text-neutral-400">
                        <span className="inline-flex items-center gap-2">
                          <span className="font-mono text-white/60">
                            0{idx + 1}
                          </span>
                          <span aria-hidden="true">/</span>
                          <span>{project.category}</span>
                        </span>
                        <span>{project.year}</span>
                      </div>

                      <div className="mt-5 flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-glossy-chrome font-display text-2xl font-medium sm:text-3xl">
                            {project.title}
                          </h3>
                          <p className="mt-1 text-xs uppercase tracking-[0.18em] text-neutral-400">
                            {project.context}
                          </p>
                        </div>

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => coderAudio.playKeystroke(1.1)}
                            aria-label={`Visit ${project.title} live deployment`}
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-white/30 bg-white/[0.06] text-white backdrop-blur-md transition-all duration-300 hover:border-white hover:bg-white hover:text-black"
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </a>
                        )}
                      </div>

                      <p className="mt-5 text-sm leading-relaxed text-neutral-200 sm:text-[15px]">
                        {project.summary}
                      </p>

                      <ul className="mt-5 space-y-2.5 border-t border-white/12 pt-5">
                        {project.details.map((detail, dIdx) => (
                          <li
                            key={dIdx}
                            className="flex items-start gap-3 text-xs leading-relaxed text-neutral-300 sm:text-sm"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1 w-1 shrink-0 bg-white/60"
                            />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5">
                      <div className="flex flex-wrap gap-2">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="border border-white/20 bg-white/[0.04] px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-neutral-200 backdrop-blur-sm"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {project.liveUrl && project.liveLabel && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => coderAudio.playKeystroke(1.1)}
                          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-white transition-opacity hover:opacity-75"
                        >
                          <span>{project.liveLabel}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </article>
                </GlossyCard3D>
              </motion.div>
            </Parallax3DLayer>
          ))}
        </div>
      </ScrollPerspective3D>
    </section>
  );
}
