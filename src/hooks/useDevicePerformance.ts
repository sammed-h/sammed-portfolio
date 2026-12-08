"use client";

import { useEffect, useState } from "react";

export type PerformanceTier = "high" | "medium" | "low";

export interface DevicePerformanceProfile {
  tier: PerformanceTier;
  isMobile: boolean;
  isTablet: boolean;
  dpr: number;
  maxParticles: number;
  webglSupported: boolean;
  ready: boolean;
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") ||
          canvas.getContext("webgl") ||
          canvas.getContext("experimental-webgl")),
    );
  } catch {
    return false;
  }
}

export function useDevicePerformance(): DevicePerformanceProfile {
  const [profile, setProfile] = useState<DevicePerformanceProfile>({
    tier: "high",
    isMobile: false,
    isTablet: false,
    dpr: 1.5,
    maxParticles: 24000,
    webglSupported: true,
    ready: false,
  });

  useEffect(() => {
    const evaluate = () => {
      const width = window.innerWidth;
      const isMobile = width < 768;
      const isTablet = width >= 768 && width < 1024;
      const cores = navigator.hardwareConcurrency ?? 4;
      const memory =
        (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
      const webglSupported = detectWebGLSupport();

      let tier: PerformanceTier = "high";
      if (isMobile || cores <= 4 || memory <= 4) {
        tier = cores <= 2 || memory <= 2 ? "low" : "medium";
      } else if (isTablet) {
        tier = "medium";
      }

      const dpr =
        tier === "low"
          ? 1
          : Math.min(window.devicePixelRatio || 1, tier === "medium" ? 1.5 : 2);

      const maxParticles =
        tier === "low"
          ? 12000
          : isMobile
            ? 22000
            : tier === "medium"
              ? 42000
              : 82000;

      setProfile({
        tier,
        isMobile,
        isTablet,
        dpr,
        maxParticles,
        webglSupported,
        ready: true,
      });
    };

    evaluate();
    window.addEventListener("resize", evaluate, { passive: true });
    return () => window.removeEventListener("resize", evaluate);
  }, []);

  return profile;
}
