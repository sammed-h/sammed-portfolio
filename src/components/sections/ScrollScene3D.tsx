"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";

const ScrollSceneCanvas = dynamic(
  () => import("@/components/sections/ScrollSceneCanvas"),
  { ssr: false },
);

export function ScrollScene3D() {
  const reducedMotion = useReducedMotion();
  const performance = useDevicePerformance();

  const [visible, setVisible] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (reducedMotion) return;

    const handleScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        docHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / docHeight)) : 0;
      scrollProgressRef.current = progress;

      // Activate below-the-fold 3D backdrop smoothly as user leaves the Hero
      const pastHero = window.scrollY > window.innerHeight * 0.52;
      setVisible(pastHero);
    };

    const handlePointer = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    const handleVisibility = () => {
      setTabHidden(document.hidden);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pointermove", handlePointer, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointermove", handlePointer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [reducedMotion]);

  if (
    reducedMotion ||
    !performance.ready ||
    !performance.webglSupported ||
    performance.tier === "low"
  ) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-700 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <ScrollSceneCanvas
        active={visible && !tabHidden}
        dpr={Math.min(performance.dpr, 1.5)}
        isMobile={performance.isMobile}
        scrollProgressRef={scrollProgressRef}
        pointerRef={pointerRef}
      />
    </div>
  );
}

