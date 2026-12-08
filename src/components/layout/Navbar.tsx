"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Disc3, Menu, Volume2, VolumeX, X } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { coderAudio } from "@/lib/audio/coderAudio";
import { cn } from "@/lib/utils";

interface NavbarProps {
  visible?: boolean;
  onNavigate?: (sectionId: string) => void;
}

export function Navbar({ visible = true, onNavigate }: NavbarProps) {
  const [activeId, setActiveId] = useState<string>("home");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);

  useEffect(() => {
    return coderAudio.subscribe((snap) => setAudioEnabled(snap.enabled));
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const sectionIds = PORTFOLIO_DATA.navigation.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visibleEntry?.target?.id) {
          setActiveId(visibleEntry.target.id);
        }
      },
      {
        rootMargin: "-35% 0px -45% 0px",
        threshold: [0.1, 0.35, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    event.preventDefault();
    setMobileOpen(false);
    setActiveId(id);
    coderAudio.playKeystroke(1.05);

    if (onNavigate) {
      onNavigate(id);
      return;
    }

    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : -12 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-colors duration-500",
        visible ? "pointer-events-auto" : "pointer-events-none",
        scrolled
          ? "bg-black/75 backdrop-blur-md border-b border-white/[0.08]"
          : "bg-transparent",
      )}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 sm:px-10 lg:px-16"
      >
        <a
          href="#home"
          onClick={(e) => handleLinkClick(e, "home")}
          className="font-display text-xs font-medium uppercase tracking-[0.28em] text-white transition-opacity duration-200 hover:opacity-75"
        >
          SH<span className="text-neutral-500">.</span>
        </a>

        <div className="hidden md:flex items-center gap-8">
          <ul className="flex items-center gap-8">
            {PORTFOLIO_DATA.navigation.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item.id)}
                    onMouseEnter={() => coderAudio.playHoverTick()}
                    className={cn(
                      "relative py-1.5 text-[11px] uppercase tracking-[0.22em] transition-colors duration-300",
                      isActive
                        ? "text-white"
                        : "text-neutral-400 hover:text-white",
                    )}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-indicator"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 34,
                        }}
                        className="absolute inset-x-0 -bottom-0.5 h-px bg-white"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Compact Cassette Audio Switch in Nav */}
          <button
            type="button"
            onClick={() => coderAudio.toggle()}
            aria-label={
              audioEnabled ? "Mute coder audio" : "Enable coder audio"
            }
            aria-pressed={audioEnabled}
            className={cn(
              "inline-flex items-center gap-2 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] transition-all cursor-pointer",
              audioEnabled
                ? "border-white bg-white text-black font-semibold"
                : "border-white/25 bg-white/[0.04] text-neutral-300 hover:border-white hover:text-white",
            )}
          >
            <Disc3
              className={cn(
                "h-3 w-3",
                audioEnabled && "animate-[spin_2.6s_linear_infinite]",
              )}
            />
            <span>{audioEnabled ? "SFX: ON" : "SFX: OFF"}</span>
          </button>
        </div>

        <div className="flex items-center gap-3 md:hidden">
          <button
            type="button"
            onClick={() => coderAudio.toggle()}
            aria-label={
              audioEnabled ? "Mute coder audio" : "Enable coder audio"
            }
            className={cn(
              "inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] cursor-pointer",
              audioEnabled
                ? "border-white bg-white text-black"
                : "border-white/25 text-neutral-300",
            )}
          >
            {audioEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center p-2 text-white transition-opacity hover:opacity-75 cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-white/10 bg-black/95 backdrop-blur-lg md:hidden"
          >
            <ul className="flex flex-col px-6 py-6 gap-4">
              {PORTFOLIO_DATA.navigation.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      onClick={(e) => handleLinkClick(e, item.id)}
                      className={cn(
                        "flex items-center justify-between py-1 text-xs uppercase tracking-[0.24em] transition-colors",
                        isActive ? "text-white" : "text-neutral-400",
                      )}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="h-1 w-1 rounded-full bg-white" />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
