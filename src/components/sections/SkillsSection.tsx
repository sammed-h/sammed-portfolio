"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Cpu, Terminal } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ScrollPerspective3D } from "@/components/ui/ScrollPerspective3D";
import { GlossyCard3D } from "@/components/ui/GlossyCard3D";
import { Parallax3DLayer } from "@/components/ui/Parallax3DLayer";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { coderAudio } from "@/lib/audio/coderAudio";
import { cn } from "@/lib/utils";

const MODULE_TAGS: Record<string, string> = {
  Frontend: "@core/ui-runtime",
  "State & Libraries": "@state/flow-graph",
  "UI & Styling": "@design/system-tokens",
  "Backend / Database": "@api/persistence",
  "Tools & Practices": "@ops/git-delivery",
};

const SKILL_NOTES: Record<string, string> = {
  "React.js": "Component architecture, hooks, performance profiling across Fintech & SaaS.",
  "Next.js": "App Router, SSR/SSG landing pages, production SEO & route optimization.",
  "JavaScript (ES6+)": "Async data pipelines, modern ES modules, clean browser runtime logic.",
  TypeScript: "Strict typed interfaces, API contracts, reusable UI component props.",
  "React Native": "Cross-platform mobile experiences shipped for Conferbot & Copilotly.",
  HTML5: "Semantic, accessible markup and Canvas/WebGL integration.",
  "CSS3 / SASS": "Modular SASS theming, responsive layouts, custom visual polish.",
  Redux: "Predictable global state management for complex application flows.",
  "React Router v6": "Fast client-side routing & protected user/admin access flows.",
  ReactFlow: "Visual drag-and-drop no-code chatbot builder shipped at Netraga.",
  "Tailwind CSS": "Rapid utility-driven design systems across BuddyLoan & Petcare.",
  Bootstrap: "Responsive grid & legacy UI maintenance.",
  "Ant Design": "Data-dense enterprise SaaS interfaces and form workflows.",
  "shadcn/ui": "Accessible, composable headless UI primitives in Petcare Management.",
  "Responsive Design": "Mobile-first precision across desktop, tablet, and handheld viewports.",
  "REST APIs": "Real-time credit score fetching, loan lifecycle & third-party integrations.",
  Axios: "Typed HTTP clients, interceptors, and error-resilient request layers.",
  MongoDB: "Full-stack document persistence & API data modeling for Petcare.",
  Git: "Clean branching, conflict resolution, and release workflows.",
  GitHub: "Open-source & personal full-stack project repositories.",
  GitLab: "Collaborative CI/CD and enterprise team workflows.",
  Bitbucket: "Peer code reviews & production quality gates at ValueLeaf.",
  Agile: "Iterative sprint delivery alongside backend and product teams.",
  Debugging: "Production root-cause diagnostics, load-time tuning, and stability fixes.",
};

export function SkillsSection() {
  const reducedMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [inspectedSkill, setInspectedSkill] = useState<string>("React.js");

  const categories = ["ALL", ...PORTFOLIO_DATA.skills.map((g) => g.category)];
  const visibleGroups =
    selectedCategory === "ALL"
      ? PORTFOLIO_DATA.skills
      : PORTFOLIO_DATA.skills.filter((g) => g.category === selectedCategory);

  return (
    <section
      id="skills"
      className="relative z-10 border-t border-white/12 bg-black/30 py-24 sm:py-32 px-6 sm:px-10 lg:px-16 overflow-x-clip"
    >
      <ScrollPerspective3D className="mx-auto max-w-[1440px]">
        <SectionHeader
          index="04"
          eyebrow="Skills"
          command="npx stack --inspect --3d"
          title="Core technical architecture."
          description="Modern frontend engineering stack honed across responsive web applications, visual builders, and production API integrations."
        />

        {/* Interactive Category Filter Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter skills by category"
            className="flex flex-wrap gap-2"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    coderAudio.playKeystroke(1.08);
                  }}
                  className={cn(
                    "relative border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors cursor-pointer",
                    active
                      ? "border-white bg-white text-black font-semibold"
                      : "border-white/20 bg-white/[0.03] text-neutral-300 hover:border-white/50 hover:text-white",
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-neutral-400">
            <Cpu className="h-3.5 w-3.5 text-neutral-300" />
            <span>
              {PORTFOLIO_DATA.skills.reduce((acc, g) => acc + g.items.length, 0)}{" "}
              Verified Modules
            </span>
          </div>
        </div>

        {/* 3D Glass Skills Matrix */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8 perspective-1200">
            {visibleGroups.map((group, idx) => (
              <motion.div
                key={group.category}
                layout
                initial={{
                  opacity: 0,
                  y: reducedMotion ? 0 : 28,
                  rotateX: reducedMotion ? 0 : 14,
                  scale: reducedMotion ? 1 : 0.96,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                  rotateX: 0,
                  scale: 1,
                }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: reducedMotion ? 0.01 : 0.7,
                  delay: reducedMotion ? 0 : idx * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <GlossyCard3D tiltStrength={4.5} className="p-6 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[11px] text-neutral-400">
                        0{idx + 1}
                      </span>
                      <h3 className="text-glossy-chrome font-display text-lg font-medium uppercase tracking-[0.12em] sm:text-xl">
                        {group.category}
                      </h3>
                    </div>
                    <span className="font-mono text-[10px] tracking-[0.12em] text-neutral-400">
                      {MODULE_TAGS[group.category] ?? "@stack/module"}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {group.items.map((skill) => {
                      const isInspected = inspectedSkill === skill;
                      return (
                        <motion.button
                          key={skill}
                          type="button"
                          onMouseEnter={() => {
                            setInspectedSkill(skill);
                            coderAudio.playHoverTick();
                          }}
                          onFocus={() => setInspectedSkill(skill)}
                          onClick={() => {
                            setInspectedSkill(skill);
                            coderAudio.playKeystroke();
                          }}
                          whileHover={
                            reducedMotion ? undefined : { y: -3, scale: 1.07 }
                          }
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 22,
                          }}
                          className={cn(
                            "border px-3.5 py-2 text-xs uppercase tracking-[0.16em] backdrop-blur-md transition-colors duration-200 cursor-pointer",
                            isInspected
                              ? "border-white bg-white text-black font-medium shadow-[0_0_22px_rgba(255,255,255,0.38)]"
                              : "border-white/20 bg-white/[0.04] text-neutral-100 hover:border-white",
                          )}
                        >
                          {skill}
                        </motion.button>
                      );
                    })}
                  </div>
                </GlossyCard3D>
              </motion.div>
            ))}
          </div>

          {/* Right Column: 3D Parallax Live Terminal Module Inspector */}
          <Parallax3DLayer
            offsetY={26}
            rotateRange={3}
            className="lg:col-span-4"
          >
            <div className="lg:sticky lg:top-24">
              <GlossyCard3D tiltStrength={8} className="p-7">
                <div className="flex items-center justify-between border-b border-white/12 pb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-neutral-400">
                  <span className="inline-flex items-center gap-2 text-white">
                    <Terminal className="h-3.5 w-3.5" />
                    <span>Module Inspector</span>
                  </span>
                  <span>LIVE</span>
                </div>

                <div className="mt-5 font-mono text-xs space-y-4">
                  <div className="text-neutral-400">
                    <span className="text-neutral-500">&gt; inspect(</span>
                    <span className="text-white">&quot;{inspectedSkill}&quot;</span>
                    <span className="text-neutral-500">)</span>
                  </div>

                  <p className="text-glossy-chrome font-display text-2xl font-medium tracking-tight">
                    {inspectedSkill}
                  </p>

                  <p className="font-sans text-sm leading-relaxed text-neutral-200">
                    {SKILL_NOTES[inspectedSkill] ??
                      "Production-tested across responsive frontend builds."}
                  </p>

                  <div className="border-t border-white/12 pt-4 text-[10px] uppercase tracking-[0.2em] text-neutral-400 space-y-1.5">
                    <div className="flex justify-between">
                      <span>Environment</span>
                      <span className="text-neutral-200">Production Web</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Experience</span>
                      <span className="text-neutral-200">
                        {PORTFOLIO_DATA.personal.experienceYears} Years
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Interaction</span>
                      <span className="text-neutral-200">Hover / Click Pill</span>
                    </div>
                  </div>
                </div>
              </GlossyCard3D>
            </div>
          </Parallax3DLayer>
        </div>
      </ScrollPerspective3D>
    </section>
  );
}
