"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  href?: string;
  download?: boolean | string;
  target?: string;
  rel?: string;
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  href,
  download,
  target,
  rel,
  className,
  children,
  ...props
}: ButtonProps) {
  const baseStyles =
    "group relative inline-flex items-center justify-center gap-2.5 px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/70 disabled:pointer-events-none disabled:opacity-40 cursor-pointer";

  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
      "bg-white text-black border border-white hover:bg-neutral-200 hover:border-neutral-200",
    secondary:
      "bg-transparent text-white border border-white/25 hover:border-white hover:bg-white/[0.06]",
    ghost:
      "bg-transparent text-neutral-300 border border-transparent hover:text-white",
  };

  const classes = cn(baseStyles, variants[variant], className);

  if (href) {
    return (
      <a
        href={href}
        download={download}
        target={target}
        rel={rel}
        className={classes}
      >
        {children}
      </a>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}

