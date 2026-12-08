"use client";

import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

interface Parallax3DLayerProps {
  children: React.ReactNode;
  className?: string;
  offsetY?: number;
  rotateRange?: number;
}

export function Parallax3DLayer({
  children,
  className,
  offsetY = 36,
  rotateRange = 3,
}: Parallax3DLayerProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.35,
  });

  const y = useTransform(smooth, [0, 1], [offsetY, -offsetY]);
  const rotateX = useTransform(
    smooth,
    [0, 0.5, 1],
    [rotateRange, 0, -rotateRange],
  );

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={cn("perspective-1200", className)}>
      <motion.div
        style={{
          y,
          rotateX,
          transformStyle: "preserve-3d",
        }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

