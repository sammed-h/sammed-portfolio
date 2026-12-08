"use client";

import React, { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { GitCommitHorizontal } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ScrollPerspective3D } from "@/components/ui/ScrollPerspective3D";
import { GlossyCard3D } from "@/components/ui/GlossyCard3D";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { coderAudio } from "@/lib/audio/coderAudio";

const COMMIT_TAGS = ["HEAD -> main", "v2.0 // saas", "v1.0 // init"];

export function ExperienceSection() {
  const reducedMotion = useReducedMotion();
  const timelineRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 65%"],
  });

  const spineScaleY = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
  });

  return (
    <section
      id="experience"
      className="relative z-10 border-t border-white/12 bg-black/30 py-24 sm:py-32 px-6 sm:px-10 lg:px-16 overflow-x-clip"
    >
      <ScrollPerspective3D className="mx-auto max-w-[1440px]">
        <SectionHeader
          index="02"
          eyebrow="Experience"
          command="git log --graph --stat"
          title="Four years shipping production web products."
          description="Owning frontend architecture end-to-end across high-traffic fintech, no-code SaaS, and e-commerce platforms."
        />

        <div ref={timelineRef} className="relative pl-6 sm:pl-10">
          <div
            aria-hidden="true"
            className="absolute left-0 top-2 bottom-2 w-px bg-white/15"
          />
          {!reducedMotion && (
            <motion.div
              aria-hidden="true"
              style={{ scaleY: spineScaleY, transformOrigin: "top" }}
              className="absolute left-0 top-2 bottom-2 w-px bg-gradient-to-b from-white via-white/90 to-white/40 shadow-[0_0_16px_rgba(255,255,255,0.75)]"
            />
          )}

          <div className="space-y-8">
            {PORTFOLIO_DATA.experience.map((item, idx) => (
              <motion.article
                key={item.id}
                onMouseEnter={() => coderAudio.playHoverTick()}
                initial={{
                  opacity: 0,
                  y: reducedMotion ? 0 : 40,
                  rotateX: reducedMotion ? 0 : 12,
                  rotateY: reducedMotion ? 0 : -4,
                  scale: reducedMotion ? 1 : 0.94,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                  rotateX: 0,
                  rotateY: 0,
                  scale: 1,
                }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: reducedMotion ? 0.01 : 0.85,
                  delay: reducedMotion ? 0 : idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative perspective-1200"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[27px] sm:-left-[43px] top-8 flex h-3 w-3 items-center justify-center rounded-full border border-white/75 bg-black shadow-[0_0_14px_rgba(255,255,255,0.65)]"
                >
                  <span className="h-1 w-1 rounded-full bg-white animate-pulse" />
                </span>

                <GlossyCard3D tiltStrength={4.5} className="p-7 sm:p-10">
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
                    <div className="lg:col-span-4">
                      <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                        <GitCommitHorizontal className="h-3.5 w-3.5 text-neutral-300" />
                        <span>{COMMIT_TAGS[idx] ?? `commit-0${idx + 1}`}</span>
                      </div>

                      <p className="mt-3 text-[11px] uppercase tracking-[0.26em] text-neutral-300">
                        {item.period}
                      </p>
                      <h3 className="text-glossy-chrome font-display mt-2.5 text-2xl font-medium">
                        {item.company}
                      </h3>
                      <p className="mt-1 text-sm text-neutral-200">
                        {item.role} · {item.employmentType}
                      </p>
                      <div className="mt-4 inline-block border border-white/25 bg-white/[0.05] px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-neutral-100 backdrop-blur-md">
                        {item.product} — {item.domain}
                      </div>
                    </div>

                    <div className="lg:col-span-8">
                      <ul className="space-y-3.5">
                        {item.highlights.map((bullet, bulletIdx) => (
                          <li
                            key={bulletIdx}
                            className="flex items-start gap-3.5 text-sm leading-relaxed text-neutral-200 sm:text-[15px]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2.5 h-px w-3 shrink-0 bg-neutral-400"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-7 flex flex-wrap gap-2">
                        {item.technologies.map((tech) => (
                          <span
                            key={tech}
                            onMouseEnter={() => coderAudio.playHoverTick()}
                            className="border border-white/20 bg-white/[0.04] px-2.5 py-1 text-[11px] uppercase tracking-[0.16em] text-neutral-200 backdrop-blur-sm transition-colors hover:border-white hover:bg-white hover:text-black"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </GlossyCard3D>
              </motion.article>
            ))}
          </div>
        </div>
      </ScrollPerspective3D>
    </section>
  );
}
