"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";

interface ScrollIndicatorProps {
  visible?: boolean;
  onClick?: () => void;
}

export function ScrollIndicator({
  visible = true,
  onClick,
}: ScrollIndicatorProps) {
  const handleClick = () => {
    if (onClick) {
      onClick();
      return;
    }
    const aboutEl = document.getElementById("about");
    if (aboutEl) {
      aboutEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 8 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Scroll to explore portfolio sections"
      className="group inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] text-neutral-400 transition-colors duration-300 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
    >
      <span className="relative flex h-7 w-4 items-start justify-center border border-white/25 p-1 transition-colors duration-300 group-hover:border-white/70">
        <motion.span
          animate={{ y: [0, 8, 0], opacity: [0.9, 0.25, 0.9] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
          className="h-1.5 w-[2px] bg-white"
        />
      </span>
      <span>Scroll to explore</span>
      <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
    </motion.button>
  );
}

