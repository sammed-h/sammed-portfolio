"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Download, MapPin } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { Button } from "@/components/ui/Button";
import { ScrollIndicator } from "@/components/ui/ScrollIndicator";
import type { ParticlePhysicsMode } from "@/components/hero/ParticleCanvas";
import { cn } from "@/lib/utils";

interface HeroContentProps {
  visible: boolean;
  interactiveActive: boolean;
  reducedMotion: boolean;
  physicsMode: ParticlePhysicsMode;
  onPhysicsModeChange: (mode: ParticlePhysicsMode) => void;
  onExploreWork: () => void;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const PHYSICS_MODES: Array<{ id: ParticlePhysicsMode; label: string }> = [
  { id: "repel", label: "Repel" },
  { id: "vortex", label: "Vortex" },
  { id: "attract", label: "Magnetic" },
];

export function HeroContent({
  visible,
  interactiveActive,
  reducedMotion,
  physicsMode,
  onPhysicsModeChange,
  onExploreWork,
}: HeroContentProps) {
  const { personal } = PORTFOLIO_DATA;

  const itemVariants = {
    hidden: { opacity: 0, y: reducedMotion ? 0 : 18 },
    show: (delay: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: reducedMotion ? 0.01 : 0.85,
        delay: reducedMotion ? 0 : delay,
        ease: EASE_EDITORIAL,
      },
    }),
  };

  return (
    <div className="relative z-20 mx-auto flex h-full w-full max-w-[1440px] flex-col justify-end pb-10 pt-24 px-6 sm:px-10 lg:justify-center lg:py-0 lg:px-16 pointer-events-none">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black via-black/75 to-transparent lg:inset-y-0 lg:left-0 lg:right-auto lg:h-auto lg:w-[46%] lg:bg-gradient-to-r lg:from-black/90 lg:via-black/45 lg:to-transparent"
      />

      <div className="relative max-w-xl lg:max-w-[540px] pointer-events-auto">
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate={visible ? "show" : "hidden"}
          custom={0.05}
          className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] uppercase tracking-[0.24em] text-neutral-400"
        >
          <span className="inline-flex items-center gap-2 text-neutral-300">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
            </span>
            Available for opportunities
          </span>
          <span className="inline-flex items-center gap-1.5 text-neutral-400">
            <MapPin className="h-3 w-3 text-neutral-500" />
            {personal.shortLocation}
          </span>
        </motion.div>

        <motion.h1
          variants={itemVariants}
          initial="hidden"
          animate={visible ? "show" : "hidden"}
          custom={0.14}
          className="font-display text-4xl font-semibold uppercase tracking-[-0.025em] text-white sm:text-5xl md:text-6xl lg:text-[4.25rem] lg:leading-[0.98]"
        >
          {personal.firstName}
          <span className="block font-light text-neutral-200">
            {personal.lastName}
          </span>
        </motion.h1>

        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate={visible ? "show" : "hidden"}
          custom={0.24}
          className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-l border-white/25 pl-4"
        >
          <span className="text-sm font-medium uppercase tracking-[0.2em] text-white sm:text-base">
            Frontend Developer
          </span>
          <span className="text-neutral-600" aria-hidden="true">
            /
          </span>
          <span className="text-xs uppercase tracking-[0.18em] text-neutral-400 sm:text-sm">
            {personal.headlineStack}
          </span>
        </motion.div>

        <motion.p
          variants={itemVariants}
          initial="hidden"
          animate={visible ? "show" : "hidden"}
          custom={0.34}
          className="mt-5 max-w-md text-sm leading-relaxed text-neutral-400 sm:text-[15px]"
        >
          {personal.heroTagline}
        </motion.p>

        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate={visible ? "show" : "hidden"}
          custom={0.44}
          className="mt-7 flex flex-wrap items-center gap-3.5"
        >
          <Button variant="primary" onClick={onExploreWork}>
            <span>Explore My Work</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Button>
          <Button
            variant="secondary"
            href={personal.resumePath}
            download="Sammed-Hunchimare-Resume.pdf"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Resume</span>
          </Button>
        </motion.div>
      </div>

      <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 lg:absolute lg:inset-x-16 lg:bottom-8 lg:mt-0 pointer-events-auto">
        <ScrollIndicator visible={visible} onClick={onExploreWork} />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: interactiveActive ? 1 : 0 }}
          transition={{ duration: 0.7 }}
          className="flex flex-wrap items-center gap-3"
        >
          <span className="hidden md:inline text-[10px] uppercase tracking-[0.24em] text-neutral-500">
            Hover & click portrait ·
          </span>
          <div
            role="group"
            aria-label="Particle interaction mode"
            className="inline-flex items-center border border-white/15 bg-black/70 backdrop-blur-sm"
          >
            {PHYSICS_MODES.map((mode) => {
              const active = physicsMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPhysicsModeChange(mode.id);
                  }}
                  className={cn(
                    "px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] transition-colors cursor-pointer",
                    active
                      ? "bg-white text-black font-medium"
                      : "text-neutral-400 hover:text-white",
                  )}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
