"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Play, Square, Volume2, VolumeX } from "lucide-react";
import { coderAudio } from "@/lib/audio/coderAudio";
import { cn } from "@/lib/utils";

interface CoderCassetteToggleProps {
  visible?: boolean;
}

const EQ_BARS = [0.42, 0.85, 0.62, 0.95, 0.52];

export function CoderCassetteToggle({ visible = true }: CoderCassetteToggleProps) {
  const [audioState, setAudioState] = useState(() => coderAudio.getSnapshot());

  useEffect(() => {
    const unsub = coderAudio.subscribe(setAudioState);

    const handleVisibility = () => {
      coderAudio.setPaused(document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      unsub();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const { enabled, activityLevel, activeSection } = audioState;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 20 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40",
        visible ? "pointer-events-auto" : "pointer-events-none",
      )}
    >
      <div className="glossy-surface relative w-[238px] sm:w-[264px] border border-white/25 p-3 shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
        {/* Corner hardware screw dots */}
        <span
          aria-hidden="true"
          className="absolute top-1.5 left-1.5 h-1 w-1 rounded-full bg-white/30"
        />
        <span
          aria-hidden="true"
          className="absolute top-1.5 right-1.5 h-1 w-1 rounded-full bg-white/30"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-1.5 left-1.5 h-1 w-1 rounded-full bg-white/30"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-1.5 right-1.5 h-1 w-1 rounded-full bg-white/30"
        />

        {/* Top Cassette Label Strip */}
        <div className="mb-2 flex items-center justify-between border-b border-white/15 pb-1.5 text-[9px] font-mono uppercase tracking-[0.22em] text-neutral-300">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full transition-colors duration-300",
                enabled
                  ? "bg-white shadow-[0_0_8px_rgba(255,255,255,0.95)] animate-pulse"
                  : "bg-neutral-600",
              )}
            />
            <span>DEV.TAPE-01</span>
          </span>
          <span className="text-neutral-400">
            {enabled ? `CH // ${activeSection}` : "STANDBY"}
          </span>
        </div>

        {/* Cassette Window + Dual Reels + Live Equalizer */}
        <div className="flex items-center justify-between gap-2.5 bg-black/70 border border-white/15 px-2.5 py-2">
          {/* Dual Spinning Cassette Reels */}
          <div className="flex items-center gap-2">
            {[0, 1].map((reelIdx) => (
              <div
                key={reelIdx}
                className={cn(
                  "relative flex h-6 w-6 items-center justify-center rounded-full border border-white/40 bg-neutral-950",
                  enabled && "animate-[spin_2.8s_linear_infinite]",
                )}
                style={{
                  animationDuration:
                    enabled && activityLevel > 0.3 ? "1.1s" : "2.8s",
                }}
              >
                <span className="h-2 w-2 rounded-full border border-white/70 bg-black" />
                <span className="absolute h-full w-px bg-white/30" />
                <span className="absolute h-px w-full bg-white/30" />
              </div>
            ))}
          </div>

          {/* Tape bridge readout */}
          <div className="flex flex-1 flex-col items-center">
            <div className="flex h-5 items-end gap-[3px]">
              {EQ_BARS.map((base, idx) => {
                const barScale = enabled
                  ? Math.max(0.22, Math.min(1, base * (0.4 + activityLevel * 0.85)))
                  : 0.16;
                return (
                  <span
                    key={idx}
                    style={{
                      transform: `scaleY(${barScale})`,
                      transformOrigin: "bottom",
                    }}
                    className={cn(
                      "h-4 w-[3px] transition-transform duration-150",
                      enabled ? "bg-white" : "bg-neutral-600",
                    )}
                  />
                );
              })}
            </div>
          </div>

          {/* Mechanical Play / Mute Button */}
          <button
            type="button"
            onClick={() => coderAudio.toggle()}
            aria-label={
              enabled ? "Mute developer typing audio" : "Play developer typing audio"
            }
            aria-pressed={enabled}
            className={cn(
              "inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-[0.18em] transition-all duration-200 cursor-pointer",
              enabled
                ? "border-white bg-white text-black font-semibold shadow-[0_0_14px_rgba(255,255,255,0.4)]"
                : "border-white/30 bg-white/[0.05] text-white hover:border-white hover:bg-white/[0.12]",
            )}
          >
            {enabled ? (
              <>
                <Square className="h-2.5 w-2.5 fill-current" />
                <Volume2 className="h-3 w-3" />
              </>
            ) : (
              <>
                <Play className="h-2.5 w-2.5 fill-current" />
                <VolumeX className="h-3 w-3" />
              </>
            )}
          </button>
        </div>

        {/* Bottom micro caption */}
        <p className="mt-1.5 flex items-center justify-between text-[8px] font-mono uppercase tracking-[0.2em] text-neutral-500">
          <span>MECH-SFX // SYNTH</span>
          <span>{enabled ? "AUDIO ON" : "CLICK PLAY"}</span>
        </p>
      </div>
    </motion.div>
  );
}

