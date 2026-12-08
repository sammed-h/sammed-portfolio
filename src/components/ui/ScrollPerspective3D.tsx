"use client";

import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

interface ScrollPerspective3DProps {
  children: React.ReactNode;
  className?: string;
  intensity?: "subtle" | "medium" | "bold";
}

export function ScrollPerspective3D({
  children,
  className,
  intensity = "bold",
}: ScrollPerspective3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 24,
    mass: 0.35,
  });

  const angles =
    intensity === "bold"
      ? [15, 0, 0, -10]
      : intensity === "subtle"
        ? [7, 0, 0, -5]
        : [11, 0, 0, -7];

  const rotateX = useTransform(smoothProgress, [0, 0.24, 0.78, 1], angles);
  const scale = useTransform(
    smoothProgress,
    [0, 0.24, 0.8, 1],
    [0.9, 1, 1, 0.94],
  );
  const y = useTransform(smoothProgress, [0, 0.24, 0.8, 1], [64, 0, 0, -32]);
  const opacity = useTransform(
    smoothProgress,
    [0, 0.16, 0.86, 1],
    [0.15, 1, 1, 0.35],
  );

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={containerRef} className={cn("perspective-1200", className)}>
      <motion.div
        style={{
          rotateX,
          scale,
          y,
          opacity,
          transformStyle: "preserve-3d",
          transformOrigin: "center top",
        }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
