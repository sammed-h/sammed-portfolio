"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import { Navbar } from "@/components/layout/Navbar";
import { HeroSection } from "@/components/hero/HeroSection";
import { ScrollProgress3D } from "@/components/ui/ScrollProgress3D";
import { ScrollScene3D } from "@/components/sections/ScrollScene3D";
import { CoderCassetteToggle } from "@/components/ui/CoderCassetteToggle";
import { coderAudio } from "@/lib/audio/coderAudio";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const AboutSection = dynamic(
  () =>
    import("@/components/sections/AboutSection").then((m) => m.AboutSection),
  { ssr: true },
);
const ExperienceSection = dynamic(
  () =>
    import("@/components/sections/ExperienceSection").then(
      (m) => m.ExperienceSection,
    ),
  { ssr: true },
);
const ProjectsSection = dynamic(
  () =>
    import("@/components/sections/ProjectsSection").then(
      (m) => m.ProjectsSection,
    ),
  { ssr: true },
);
const SkillsSection = dynamic(
  () =>
    import("@/components/sections/SkillsSection").then((m) => m.SkillsSection),
  { ssr: true },
);
const ContactSection = dynamic(
  () =>
    import("@/components/sections/ContactSection").then(
      (m) => m.ContactSection,
    ),
  { ssr: true },
);
const Footer = dynamic(
  () => import("@/components/layout/Footer").then((m) => m.Footer),
  { ssr: true },
);

const SECTION_LABELS: Record<string, string> = {
  home: "HERO",
  about: "01:ABOUT",
  experience: "02:EXP",
  projects: "03:BUILD",
  skills: "04:STACK",
  contact: "05:PING",
};

export default function HomePage() {
  const reducedMotion = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const lastSoundScrollYRef = useRef(0);
  const [heroStage, setHeroStage] = useState<
    "intro" | "assembling" | "interactive"
  >("intro");
  const [pastHero, setPastHero] = useState(false);

  const introLocked = !reducedMotion && heroStage === "intro";

  useEffect(() => {
    if (introLocked) {
      document.documentElement.style.overflow = "hidden";
      return () => {
        document.documentElement.style.overflow = "";
      };
    }
    document.documentElement.style.overflow = "";
  }, [introLocked]);

  useEffect(() => {
    lastSoundScrollYRef.current = window.scrollY;
    const handleScroll = () => {
      const y = window.scrollY;
      setPastHero(y > window.innerHeight * 0.45);

      const dist = Math.abs(y - lastSoundScrollYRef.current);
      if (dist >= 75) {
        lastSoundScrollYRef.current = y;
        coderAudio.playScrollKeystroke(Math.min(1, dist / 180));
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Trigger coder typing & terminal chime when scrolling into each section
  useEffect(() => {
    const ids = Object.keys(SECTION_LABELS);
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visibleEntry?.target?.id) {
          const label = SECTION_LABELS[visibleEntry.target.id] ?? "HERO";
          coderAudio.setActiveSection(label);
        }
      },
      {
        rootMargin: "-35% 0px -45% 0px",
        threshold: [0.15, 0.4],
      },
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const handleNavigate = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleBackToTop = useCallback(() => {
    coderAudio.playKeystroke(0.95);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  return (
    <main className="relative min-h-screen w-full bg-black text-white">
      <ScrollProgress3D />
      <ScrollScene3D />
      <Navbar
        visible={heroStage === "interactive"}
        onNavigate={handleNavigate}
      />
      <HeroSection
        onStageChange={setHeroStage}
        onNavigate={handleNavigate}
      />
      <AboutSection />
      <ExperienceSection />
      <ProjectsSection />
      <SkillsSection />
      <ContactSection />
      <Footer onBackToTop={handleBackToTop} />
      <CoderCassetteToggle visible={heroStage === "interactive" && pastHero} />
    </main>
  );
}
