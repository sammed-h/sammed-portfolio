"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

interface GlossyCard3DProps {
  children: React.ReactNode;
  className?: string;
  tiltStrength?: number;
  reticles?: boolean;
}

export function GlossyCard3D({
  children,
  className,
  tiltStrength = 8,
  reticles = true,
}: GlossyCard3DProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawScale = useMotionValue(1);
  const rawGlareX = useMotionValue(50);
  const rawGlareY = useMotionValue(50);
  const rawGlareOpacity = useMotionValue(0);

  const springConfig = { stiffness: 250, damping: 22, mass: 0.48 };
  const rotateX = useSpring(rawRotateX, springConfig);
  const rotateY = useSpring(rawRotateY, springConfig);
  const scale = useSpring(rawScale, springConfig);
  const glareX = useSpring(rawGlareX, springConfig);
  const glareY = useSpring(rawGlareY, springConfig);
  const glareOpacity = useSpring(rawGlareOpacity, { stiffness: 210, damping: 26 });

  const glareBackground = useMotionTemplate`radial-gradient(460px circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.04) 38%, transparent 72%)`;
  const borderGlowBackground = useMotionTemplate`radial-gradient(280px circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0.12) 45%, transparent 75%)`;

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    rawRotateY.set((px - 0.5) * 2 * tiltStrength);
    rawRotateX.set(-(py - 0.5) * 2 * tiltStrength);
    rawScale.set(1.016);
    rawGlareX.set(px * 100);
    rawGlareY.set(py * 100);
    rawGlareOpacity.set(1);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawScale.set(1);
    rawGlareOpacity.set(0);
  };

  return (
    <div className="perspective-1200 h-full">
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          reducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                scale,
                transformStyle: "preserve-3d",
              }
        }
        className={cn(
          "glossy-surface group relative h-full border border-white/18 transition-colors duration-300 hover:border-white/35 will-change-transform",
          className,
        )}
      >
        {/* Cursor-illuminated glowing 1px border spotlight */}
        {!reducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{
              background: borderGlowBackground,
              opacity: glareOpacity,
              padding: "1px",
              WebkitMask:
                "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
            }}
            className="pointer-events-none absolute -inset-px z-10"
          />
        )}

        {/* Dynamic cursor specular glass sheen */}
        {!reducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{
              background: glareBackground,
              opacity: glareOpacity,
            }}
            className="pointer-events-none absolute inset-0 z-10"
          />
        )}

        {/* Top glossy specular rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
        />

        {/* Futuristic architectural corner reticles */}
        {reticles && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t border-l border-white/40 transition-colors duration-300 group-hover:border-white"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 border-t border-r border-white/40 transition-colors duration-300 group-hover:border-white"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-white/40 transition-colors duration-300 group-hover:border-white"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-white/40 transition-colors duration-300 group-hover:border-white"
            />
          </>
        )}

        <div
          className="relative z-20 h-full"
          style={reducedMotion ? undefined : { transform: "translateZ(18px)" }}
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
}
