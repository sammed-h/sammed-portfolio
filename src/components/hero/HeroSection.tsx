"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { IntroAnimation } from "@/components/hero/IntroAnimation";
import { ParticlePortrait } from "@/components/hero/ParticlePortrait";
import { HeroContent } from "@/components/hero/HeroContent";
import type {
  ParticlePhysicsMode,
  PointerState,
  ShockwavePulse,
} from "@/components/hero/ParticleCanvas";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useDevicePerformance } from "@/hooks/useDevicePerformance";

type HeroStage = "intro" | "assembling" | "interactive";

interface HeroSectionProps {
  onStageChange?: (stage: HeroStage) => void;
  onNavigate?: (sectionId: string) => void;
}

export function HeroSection({ onStageChange, onNavigate }: HeroSectionProps) {
  const reducedMotion = useReducedMotion();
  const performance = useDevicePerformance();

  const [stage, setStage] = useState<HeroStage>("intro");
  const [introMounted, setIntroMounted] = useState(true);
  const [contentVisible, setContentVisible] = useState(false);
  const [physicsMode, setPhysicsMode] = useState<ParticlePhysicsMode>("repel");

  const sectionRef = useRef<HTMLElement | null>(null);
  const pointerRef = useRef<PointerState>({
    ndcX: 0,
    ndcY: 0,
    active: false,
  });
  const shockwaveRef = useRef<ShockwavePulse | null>(null);
  const pulseIdRef = useRef(0);

  useEffect(() => {
    onStageChange?.(stage);
  }, [onStageChange, stage]);

  const handleIntroExitStart = useCallback(() => {
    setStage((prev) => (prev === "intro" ? "assembling" : prev));
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroMounted(false);
    setStage((prev) => (prev === "intro" ? "assembling" : prev));
  }, []);

  const handlePortraitAssembled = useCallback(() => {
    setStage("interactive");
    setContentVisible(true);
  }, []);

  const getNdcFromClient = useCallback((clientX: number, clientY: number) => {
    const el = sectionRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      ndcX: ((clientX - rect.left) / rect.width) * 2 - 1,
      ndcY: -(((clientY - rect.top) / rect.height) * 2 - 1),
    };
  }, []);

  const updatePointerFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const coords = getNdcFromClient(clientX, clientY);
      if (!coords) return;
      pointerRef.current.ndcX = coords.ndcX;
      pointerRef.current.ndcY = coords.ndcY;
      pointerRef.current.active = true;
    },
    [getNdcFromClient],
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (stage !== "interactive") return;
      updatePointerFromClient(event.clientX, event.clientY);
    },
    [stage, updatePointerFromClient],
  );

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (stage !== "interactive") return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("button, a")) return;
      const coords = getNdcFromClient(event.clientX, event.clientY);
      if (!coords) return;
      pulseIdRef.current += 1;
      shockwaveRef.current = {
        id: pulseIdRef.current,
        ndcX: coords.ndcX,
        ndcY: coords.ndcY,
      };
    },
    [getNdcFromClient, stage],
  );

  const handleTouchMove = useCallback(
    (event: React.TouchEvent<HTMLElement>) => {
      if (stage !== "interactive" || event.touches.length === 0) return;
      const touch = event.touches[0];
      updatePointerFromClient(touch.clientX, touch.clientY);
    },
    [stage, updatePointerFromClient],
  );

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.active = false;
  }, []);

  const handleExploreWork = useCallback(() => {
    if (onNavigate) {
      onNavigate("projects");
      return;
    }
    const target =
      document.getElementById("projects") || document.getElementById("about");
    target?.scrollIntoView({ behavior: "smooth" });
  }, [onNavigate]);

  return (
    <section
      id="home"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerLeave}
      onTouchMove={handleTouchMove}
      onTouchEnd={handlePointerLeave}
      onTouchCancel={handlePointerLeave}
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-black text-white select-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/[0.06]"
      />

      {introMounted && (
        <IntroAnimation
          reducedMotion={reducedMotion}
          onExitStart={handleIntroExitStart}
          onComplete={handleIntroComplete}
        />
      )}

      <ParticlePortrait
        revealActive={stage !== "intro"}
        interactiveActive={stage === "interactive"}
        reducedMotion={reducedMotion}
        performance={performance}
        physicsMode={physicsMode}
        pointerRef={pointerRef}
        shockwaveRef={shockwaveRef}
        onAssembled={handlePortraitAssembled}
      />

      <HeroContent
        visible={contentVisible}
        interactiveActive={stage === "interactive"}
        reducedMotion={reducedMotion}
        physicsMode={physicsMode}
        onPhysicsModeChange={setPhysicsMode}
        onExploreWork={handleExploreWork}
      />
    </section>
  );
}
