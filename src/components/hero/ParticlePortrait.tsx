"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  loadPortraitImage,
  samplePortraitParticles,
  type PortraitParticleData,
} from "@/lib/particles/particleUtils";
import type {
  ParticlePhysicsConfig,
  ParticlePhysicsMode,
  PointerState,
  ShockwavePulse,
} from "@/components/hero/ParticleCanvas";
import type { DevicePerformanceProfile } from "@/hooks/useDevicePerformance";

const ParticleCanvas = dynamic(
  () => import("@/components/hero/ParticleCanvas"),
  {
    ssr: false,
  },
);

interface ParticlePortraitProps {
  revealActive: boolean;
  interactiveActive: boolean;
  reducedMotion: boolean;
  performance: DevicePerformanceProfile;
  physicsMode: ParticlePhysicsMode;
  pointerRef: React.MutableRefObject<PointerState>;
  shockwaveRef: React.MutableRefObject<ShockwavePulse | null>;
  physicsConfig?: ParticlePhysicsConfig;
  onAssembled: () => void;
}

export function ParticlePortrait({
  revealActive,
  interactiveActive,
  reducedMotion,
  performance,
  physicsMode,
  pointerRef,
  shockwaveRef,
  physicsConfig,
  onAssembled,
}: ParticlePortraitProps) {
  const [particleData, setParticleData] = useState<PortraitParticleData | null>(
    null,
  );
  const [loadFailed, setLoadFailed] = useState(false);

  const fallbackActive =
    (performance.ready && !performance.webglSupported) || loadFailed;

  useEffect(() => {
    if (!performance.ready || !performance.webglSupported) return;

    let cancelled = false;

    const sampleResolution =
      performance.tier === "low"
        ? 200
        : performance.isMobile
          ? 260
          : performance.tier === "medium"
            ? 340
            : 480;

    loadPortraitImage("/images/profile-fallback.webp")
      .then((img) => {
        if (cancelled) return;
        const data = samplePortraitParticles(img, {
          maxParticles: performance.maxParticles,
          worldHeight: 4.6,
          sampleResolution,
        });
        setParticleData(data);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadFailed(true);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [performance.ready, performance.webglSupported, performance.tier]);

  useEffect(() => {
    if (fallbackActive && revealActive) {
      const timer = window.setTimeout(onAssembled, reducedMotion ? 0 : 500);
      return () => window.clearTimeout(timer);
    }
  }, [fallbackActive, onAssembled, reducedMotion, revealActive]);

  if (fallbackActive) {
    return (
      <div
        className={`pointer-events-none absolute inset-0 flex items-center justify-center lg:justify-end lg:pr-[7vw] transition-all duration-1000 ${
          revealActive ? "opacity-95 scale-100" : "opacity-0 scale-105"
        }`}
      >
        <div className="relative h-[52vh] w-[78vw] max-w-[460px] lg:h-[82vh] lg:w-[46vw] lg:max-w-[680px] -translate-y-12 lg:translate-y-0">
          <Image
            src="/images/profile-fallback.webp"
            alt="Sammed Hunchimare monochrome portrait"
            fill
            priority
            sizes="(max-width: 1024px) 78vw, 46vw"
            className="object-contain opacity-95"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10"
      aria-hidden="true"
    >
      {particleData && (
        <ParticleCanvas
          particleData={particleData}
          revealActive={revealActive}
          interactiveActive={interactiveActive}
          reducedMotion={reducedMotion}
          isMobile={performance.isMobile}
          dpr={performance.dpr}
          physicsMode={physicsMode}
          pointerRef={pointerRef}
          shockwaveRef={shockwaveRef}
          physicsConfig={physicsConfig}
          onAssembled={onAssembled}
          onWebGLError={() => setLoadFailed(true)}
        />
      )}
    </div>
  );
}
