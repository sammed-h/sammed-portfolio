"use client";

import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function ScrollProgress3D() {
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-white/[0.04]"
    >
      <motion.div
        style={{ scaleX, transformOrigin: "left" }}
        className="h-full w-full bg-gradient-to-r from-white/40 via-white/85 to-white shadow-[0_0_12px_rgba(255,255,255,0.65)]"
      />
    </div>
  );
}

