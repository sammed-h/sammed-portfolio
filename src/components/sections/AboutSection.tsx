"use client";

import React from "react";
import { motion } from "framer-motion";
import { GraduationCap, Globe, MapPin, Briefcase } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ScrollPerspective3D } from "@/components/ui/ScrollPerspective3D";
import { GlossyCard3D } from "@/components/ui/GlossyCard3D";
import { Parallax3DLayer } from "@/components/ui/Parallax3DLayer";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { coderAudio } from "@/lib/audio/coderAudio";

export function AboutSection() {
  const reducedMotion = useReducedMotion();
  const { personal, education, languages } = PORTFOLIO_DATA;

  return (
    <section
      id="about"
      className="relative z-10 border-t border-white/12 bg-black/35 py-24 sm:py-32 px-6 sm:px-10 lg:px-16 overflow-x-clip"
    >
      <ScrollPerspective3D className="mx-auto max-w-[1440px]">
        <SectionHeader
          index="01"
          eyebrow="About"
          command="cat profile.ts"
          title="Engineering interfaces with clarity & velocity."
        />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{
              opacity: 0,
              y: reducedMotion ? 0 : 24,
              rotateX: reducedMotion ? 0 : 8,
            }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: reducedMotion ? 0.01 : 0.75,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:col-span-7 flex flex-col justify-between gap-8"
          >
            <div className="glossy-surface border border-white/15 p-7 sm:p-9">
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                <span>const developer = &#123; status: &quot;active&quot; &#125;</span>
                <span>4+ YRS</span>
              </div>
              <p className="text-lg leading-relaxed text-neutral-100 sm:text-xl sm:leading-relaxed">
                {personal.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  label: "Experience",
                  value: `${personal.experienceYears} Years`,
                  chrome: true,
                },
                { label: "Core Focus", value: "React · Next.js", chrome: false },
                {
                  label: "Domains",
                  value: "Fintech · SaaS · Commerce",
                  chrome: false,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  onMouseEnter={() => coderAudio.playHoverTick()}
                >
                  <GlossyCard3D tiltStrength={9} className="p-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-neutral-400">
                      {stat.label}
                    </p>
                    <p
                      className={`font-display mt-2.5 text-xl font-medium ${
                        stat.chrome
                          ? "text-glossy-chrome text-2xl sm:text-3xl"
                          : "text-white"
                      }`}
                    >
                      {stat.value}
                    </p>
                  </GlossyCard3D>
                </div>
              ))}
            </div>
          </motion.div>

          <Parallax3DLayer
            offsetY={32}
            rotateRange={3}
            className="lg:col-span-5"
          >
            <GlossyCard3D tiltStrength={7}>
              <div className="flex h-full flex-col divide-y divide-white/12">
                <div className="p-6 sm:p-7">
                  <div className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.24em] text-neutral-400">
                    <Briefcase className="h-3.5 w-3.5 text-neutral-300" />
                    <span>Current Role</span>
                  </div>
                  <p className="mt-2.5 text-base font-medium text-white">
                    Front-End Developer — ValueLeaf Pvt. Ltd.
                  </p>
                  <p className="mt-1 text-sm text-neutral-300">
                    BuddyLoan Fintech Platform · Nov 2024 – Present
                  </p>
                </div>

                <div className="p-6 sm:p-7">
                  <div className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.24em] text-neutral-400">
                    <GraduationCap className="h-3.5 w-3.5 text-neutral-300" />
                    <span>Education</span>
                  </div>
                  <p className="mt-2.5 text-base font-medium text-white">
                    {education.degree}
                  </p>
                  <p className="mt-1 text-sm text-neutral-300">
                    {education.institution}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-neutral-400">
                    {education.period} · {education.score}
                  </p>
                </div>

                <div className="p-6 sm:p-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-neutral-400">
                      <MapPin className="h-3.5 w-3.5 text-neutral-300" />
                      <span>Based In</span>
                    </div>
                    <p className="mt-2 text-sm text-neutral-100">
                      {personal.location}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-neutral-400">
                      <Globe className="h-3.5 w-3.5 text-neutral-300" />
                      <span>Languages</span>
                    </div>
                    <p className="mt-2 text-sm text-neutral-100">
                      {languages.map((l) => l.name).join(" · ")}
                    </p>
                  </div>
                </div>
              </div>
            </GlossyCard3D>
          </Parallax3DLayer>
        </div>
      </ScrollPerspective3D>
    </section>
  );
}
