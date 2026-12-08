"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { createIntroTimeline } from "@/lib/animations/introTimeline";
import { PORTFOLIO_DATA } from "@/data/portfolio";

const WORD = "PORTFOLIO";

interface IntroAnimationProps {
  reducedMotion: boolean;
  onExitStart: () => void;
  onComplete: () => void;
}

export function IntroAnimation({
  reducedMotion,
  onExitStart,
  onComplete,
}: IntroAnimationProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wordWrapperRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLSpanElement | null>(null);
  const dotHaloRef = useRef<HTMLSpanElement | null>(null);
  const glossyRingRef = useRef<HTMLDivElement | null>(null);
  const hairlineRef = useRef<HTMLSpanElement | null>(null);
  const sheenBeamRef = useRef<HTMLSpanElement | null>(null);
  const subtitleRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLParagraphElement | null>(null);
  const letterRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const completedRef = useRef(false);

  const finishImmediately = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    timelineRef.current?.kill();
    onExitStart();
    if (containerRef.current) {
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 0.3,
        ease: "power2.out",
        onComplete,
      });
    } else {
      onComplete();
    }
  };

  useEffect(() => {
    if (reducedMotion) {
      onExitStart();
      onComplete();
      return;
    }

    const container = containerRef.current;
    const wordWrapper = wordWrapperRef.current;
    const dot = dotRef.current;
    const dotHalo = dotHaloRef.current;
    const glossyRing = glossyRingRef.current;
    const hairline = hairlineRef.current;
    const sheenBeam = sheenBeamRef.current;
    const subtitle = subtitleRef.current;
    const counter = counterRef.current;
    const letters = letterRefs.current.filter(
      (el): el is HTMLSpanElement => el !== null,
    );

    if (
      !container ||
      !wordWrapper ||
      !dot ||
      !dotHalo ||
      !glossyRing ||
      !hairline ||
      !sheenBeam ||
      !subtitle ||
      !counter ||
      letters.length !== WORD.length
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      timelineRef.current = createIntroTimeline(
        {
          container,
          wordWrapper,
          dot,
          dotHalo,
          glossyRing,
          hairline,
          sheenBeam,
          letters,
          subtitle,
          counter,
        },
        {
          onExitStart,
          onComplete: () => {
            if (!completedRef.current) {
              completedRef.current = true;
              onComplete();
            }
          },
        },
      );
    }, container);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        finishImmediately();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  if (reducedMotion) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Portfolio Introduction"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/50 backdrop-blur-[1.5px] px-6 select-none overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0.02)_26%,transparent_60%)]"
      />

      <div className="pointer-events-none relative flex items-center justify-center">
        <span
          ref={hairlineRef}
          className="absolute h-px w-72 sm:w-[440px] bg-gradient-to-r from-transparent via-white/85 to-transparent"
        />
        <div
          ref={glossyRingRef}
          className="absolute h-28 w-28 sm:h-36 sm:w-36 rounded-full border border-white/25 bg-white/[0.02] shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_0_40px_rgba(255,255,255,0.12)] backdrop-blur-sm"
        />
        <span
          ref={dotHaloRef}
          className="absolute h-8 w-8 rounded-full bg-white/40 blur-md"
        />
        <span
          ref={dotRef}
          className="absolute h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_24px_rgba(255,255,255,1)]"
        />

        <div
          ref={wordWrapperRef}
          className="relative overflow-hidden py-2 px-4 will-change-[transform,opacity,filter]"
        >
          <span
            ref={sheenBeamRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent blur-sm"
          />

          <h1
            aria-label={WORD}
            className="font-display relative flex items-center justify-center gap-[0.14em] sm:gap-[0.22em] text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold tracking-[0.16em]"
          >
            {WORD.split("").map((char, index) => (
              <span
                key={`${char}-${index}`}
                ref={(el) => {
                  letterRefs.current[index] = el;
                }}
                aria-hidden="true"
                className="text-glossy-chrome inline-block will-change-[transform,opacity,filter]"
              >
                {char}
              </span>
            ))}
          </h1>
        </div>
      </div>

      <div
        ref={subtitleRef}
        className="glossy-surface mt-7 border border-white/20 px-4 py-1.5 backdrop-blur-md will-change-[transform,opacity,filter]"
      >
        <p className="text-center text-[10px] sm:text-xs uppercase tracking-[0.36em] text-neutral-200">
          {PORTFOLIO_DATA.personal.name} · {PORTFOLIO_DATA.personal.role}
        </p>
      </div>

      <p
        ref={counterRef}
        className="mt-3 text-center text-[9px] uppercase tracking-[0.34em] text-neutral-400"
      >
        Interactive Particle Experience
      </p>

      <button
        type="button"
        onClick={finishImmediately}
        className="glossy-surface absolute bottom-8 right-6 sm:right-10 border border-white/15 px-3 py-1.5 text-[10px] uppercase tracking-[0.26em] text-neutral-300 backdrop-blur-md transition-colors duration-200 hover:border-white/50 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
      >
        Skip Intro
      </button>
    </div>
  );
}
