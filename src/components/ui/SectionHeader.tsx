"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Terminal } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
  command?: string;
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  command,
}: SectionHeaderProps) {
  const headerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: headerRef,
    offset: ["start end", "end start"],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [34, -34]);
  const numeralOpacity = useTransform(
    scrollYProgress,
    [0, 0.35, 0.85, 1],
    [0.02, 0.09, 0.09, 0.02],
  );

  return (
    <div
      ref={headerRef}
      className="relative mb-14 border-b border-white/15 pb-8 overflow-hidden"
    >
      {/* 3D Scroll-Parallax Background Numeral */}
      {!reducedMotion && (
        <motion.span
          aria-hidden="true"
          style={{ y: parallaxY, opacity: numeralOpacity }}
          className="font-display pointer-events-none absolute -top-4 right-0 select-none text-[5.5rem] sm:text-[8rem] font-semibold leading-none tracking-tighter text-white"
        >
          {index}
        </motion.span>
      )}

      <motion.div
        initial={{ opacity: 0, y: reducedMotion ? 0 : 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{
          duration: reducedMotion ? 0.01 : 0.7,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-neutral-500">
            <span className="text-neutral-200">{index}</span>
            <span aria-hidden="true">/</span>
            <span>{eyebrow}</span>
          </div>

          {command && (
            <div className="inline-flex items-center gap-2 border border-white/15 bg-black/60 px-3 py-1 font-mono text-[10px] tracking-[0.08em] text-neutral-300 backdrop-blur-md">
              <Terminal className="h-3 w-3 text-neutral-400" />
              <span className="text-neutral-500">~/portfolio $</span>
              <span className="text-white">{command}</span>
              <span
                aria-hidden="true"
                className="inline-block h-3 w-1.5 bg-white animate-pulse"
              />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="text-glossy-chrome font-display text-3xl font-medium tracking-[-0.02em] sm:text-4xl lg:text-5xl">
            {title}
          </h2>
          {description && (
            <p className="max-w-md text-sm leading-relaxed text-neutral-400">
              {description}
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
