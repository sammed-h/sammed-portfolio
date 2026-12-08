"use client";

import React from "react";
import { ArrowUp } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";

interface FooterProps {
  onBackToTop?: () => void;
}

export function Footer({ onBackToTop }: FooterProps) {
  const handleTop = () => {
    if (onBackToTop) {
      onBackToTop();
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative z-10 border-t border-white/12 bg-black/50 backdrop-blur-md py-10 px-6 sm:px-10 lg:px-16">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div className="text-xs uppercase tracking-[0.22em] text-neutral-500">
          <span className="text-neutral-300">{PORTFOLIO_DATA.personal.name}</span>
          <span className="mx-2" aria-hidden="true">
            ·
          </span>
          <span>{PORTFOLIO_DATA.personal.shortLocation}</span>
        </div>

        <button
          type="button"
          onClick={handleTop}
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-neutral-400 transition-colors hover:text-white cursor-pointer"
        >
          <span>Back to top</span>
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
      </div>
    </footer>
  );
}

