"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Download, Mail, Phone } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ScrollPerspective3D } from "@/components/ui/ScrollPerspective3D";
import { GlossyCard3D } from "@/components/ui/GlossyCard3D";
import { Parallax3DLayer } from "@/components/ui/Parallax3DLayer";
import { Button } from "@/components/ui/Button";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { coderAudio } from "@/lib/audio/coderAudio";

export function ContactSection() {
  const reducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const { personal } = PORTFOLIO_DATA;

  const handleCopyEmail = async () => {
    coderAudio.playKeystroke(1.15);
    try {
      await navigator.clipboard.writeText(personal.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${personal.email}`;
    }
  };

  return (
    <section
      id="contact"
      className="relative z-10 border-t border-white/12 bg-black/35 py-24 sm:py-32 px-6 sm:px-10 lg:px-16 overflow-x-clip"
    >
      <ScrollPerspective3D className="mx-auto max-w-[1440px]">
        <SectionHeader
          index="05"
          eyebrow="Contact"
          command="ping sammed.dev --connect"
          title="Let's build something intentional."
          description="Available for Front-End Engineering opportunities in Bengaluru, remote teams, and high-craft product collaborations."
        />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: reducedMotion ? 0 : 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: reducedMotion ? 0.01 : 0.75,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:col-span-7"
          >
            <GlossyCard3D tiltStrength={5} className="p-8 sm:p-10">
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-neutral-400">
                <span className="inline-flex items-center gap-2 text-neutral-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                  <span>STATUS: ONLINE // ACCEPTING ROLES</span>
                </span>
                <span>BLR · IST</span>
              </div>

              <p className="text-[11px] uppercase tracking-[0.26em] text-neutral-400">
                Direct Email
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <a
                  href={`mailto:${personal.email}`}
                  onMouseEnter={() => coderAudio.playHoverTick()}
                  className="text-glossy-chrome font-display text-2xl font-medium tracking-[-0.01em] transition-opacity hover:opacity-80 sm:text-4xl break-all"
                >
                  {personal.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="border border-white/25 bg-white/[0.05] inline-flex items-center gap-2 px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-neutral-200 backdrop-blur-md transition-colors hover:border-white hover:bg-white hover:text-black cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Button
                  variant="primary"
                  href={`mailto:${personal.email}`}
                  onClick={() => coderAudio.playKeystroke()}
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Send Email</span>
                </Button>
                <Button
                  variant="secondary"
                  href={personal.resumePath}
                  download="Sammed-Hunchimare-Resume.pdf"
                  onClick={() => coderAudio.playKeystroke()}
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Resume</span>
                </Button>
              </div>
            </GlossyCard3D>
          </motion.div>

          <Parallax3DLayer
            offsetY={28}
            rotateRange={3}
            className="lg:col-span-5"
          >
            <GlossyCard3D tiltStrength={7}>
              <div className="divide-y divide-white/12">
                <a
                  href={`tel:${personal.phone.replace(/\s+/g, "")}`}
                  onMouseEnter={() => coderAudio.playHoverTick()}
                  className="flex items-center justify-between p-6 sm:p-7 transition-colors hover:bg-white/[0.04]"
                >
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.24em] text-neutral-400">
                      Phone
                    </p>
                    <p className="mt-1.5 text-base text-white">{personal.phone}</p>
                  </div>
                  <Phone className="h-4 w-4 text-neutral-300" />
                </a>

                <a
                  href={personal.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => coderAudio.playHoverTick()}
                  className="flex items-center justify-between p-6 sm:p-7 transition-colors hover:bg-white/[0.04]"
                >
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.24em] text-neutral-400">
                      LinkedIn
                    </p>
                    <p className="mt-1.5 text-base text-white">
                      {personal.linkedinDisplay}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-neutral-300" />
                </a>

                <div className="p-6 sm:p-7">
                  <p className="text-[11px] uppercase tracking-[0.24em] text-neutral-400">
                    Location
                  </p>
                  <p className="mt-1.5 text-base text-neutral-100">
                    {personal.location}
                  </p>
                </div>
              </div>
            </GlossyCard3D>
          </Parallax3DLayer>
        </div>
      </ScrollPerspective3D>
    </section>
  );
}
