"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { LABS } from "@/lib/constants";
import { InteractiveGlyphField } from "@/components/ui/InteractiveGlyphField";
import { LabsHeroConsole } from "@/components/sections/labs/LabsHeroConsole";
import { LabsLogoStrip } from "@/components/sections/labs/LabsLogoStrip";
import { ParallaxFloatingBadge, ParallaxDepthOrb } from "@/components/ui/ParallaxLayer";
import { UiverseTactileButton } from "@/components/ui/UiverseTactileButton";

const HEADLINE_WORDS = [
  "Autonomous",
  "AI",
  "systems",
  "built",
  "for",
  "real operators",
] as const;

export function LabsHero() {
  const reduced = usePrefersReducedMotion();
  const [introReady, setIntroReady] = useState(false);

  useEffect(() => {
    // If the preloader was already dismissed or isn't active, start entrance immediately
    if (
      typeof document !== "undefined" &&
      !document.documentElement.classList.contains("labs-intro-active")
    ) {
      setIntroReady(true);
      return;
    }

    const onComplete = () => {
      setIntroReady(true);
    };

    window.addEventListener("labs-intro-complete", onComplete, { once: true });
    // Safety fallback so the hero is never permanently hidden
    const safety = setTimeout(() => setIntroReady(true), 4200);

    return () => {
      window.removeEventListener("labs-intro-complete", onComplete);
      clearTimeout(safety);
    };
  }, []);

  const shouldAnimate = introReady || reduced;

  return (
    <section className="relative flex min-h-[calc(100dvh-6rem)] flex-col justify-end overflow-hidden pb-16 pt-16 sm:pt-24 lg:pt-32">
      {/* Interactive Glyph Canvas Layer from Onward Template */}
      <InteractiveGlyphField
        className="z-0"
        glyph="plus"
        lightColor="rgba(255, 245, 235, 0.35)"
        accentColor="rgba(242, 154, 107, 0.65)"
      />

      {/* Ambient Parallax Orbs */}
      <ParallaxDepthOrb className="-top-12 left-1/4" speed={0.4} size="w-96 h-96" color="bg-[#12266E]/25" />
      <ParallaxDepthOrb className="top-1/3 -right-24" speed={0.2} size="w-80 h-80" color="bg-[#F29A6B]/10" />

      {/* Floating Parallax Telemetry Badges */}
      <ParallaxFloatingBadge
        className="absolute right-8 top-20 hidden lg:block z-20"
        speed={-0.35}
        eyebrow="Router Active"
        title="Operator Copilot Engine"
        metric="99.8% Accuracy"
        icon={
          <svg className="h-4 w-4 text-[#10B981]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        }
      />

      <ParallaxFloatingBadge
        className="absolute left-8 top-1/2 hidden md:block z-20"
        speed={-0.22}
        eyebrow="Latency"
        title="Multi-Model Routing"
        metric="142ms"
        icon={
          <svg className="h-4 w-4 text-[#F29A6B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
        }
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 lg:px-12 text-center">
        {/* Top Announcement Kicker Badge */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: -20, filter: "blur(6px)" }}
          animate={shouldAnimate ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-[#FFF5EB]/15 bg-[#0a0810]/80 px-4 py-2 shadow-lg backdrop-blur-xl"
        >
          <span className="flex h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
          <span className="whitespace-nowrap font-mono text-[10px] font-semibold tracking-wider text-[#EACDC2] uppercase sm:text-xs">
            Enterprise Agent Systems
          </span>
          <span className="hidden text-[#FFF5EB]/30 sm:inline">·</span>
          <Link
            href="#inquire"
            className="hidden whitespace-nowrap text-xs font-semibold text-[#F29A6B] transition-colors hover:text-[#FFF5EB] sm:inline"
          >
            Now Shipping for Q1 →
          </Link>
        </motion.div>

        {/* Hero Title with Word-by-Word Rise & Blur In */}
        <h1
          className="mx-auto max-w-5xl text-balance text-[clamp(2.75rem,7.8vw,7.8rem)] font-semibold leading-[0.96] tracking-[-0.04em] text-[#FFF5EB] [text-shadow:0_4px_40px_rgba(0,0,0,0.5)]"
          aria-label="Autonomous AI systems built for real operators"
        >
          {HEADLINE_WORDS.map((word, i) => {
            const isAccent = word === "real operators";
            return (
              <motion.span
                key={word}
                initial={reduced ? false : { opacity: 0, y: 32, filter: "blur(10px)" }}
                animate={shouldAnimate ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
                transition={{
                  duration: 0.75,
                  delay: i * 0.08 + 0.1,
                  ease: [0.2, 0.8, 0.2, 1],
                }}
                className={`inline-block mr-[0.24em] ${
                  isAccent
                    ? "bg-gradient-to-r from-[#F29A6B] via-[#f7b794] to-[#F29A6B] bg-clip-text text-transparent [text-shadow:none]"
                    : "text-[#FFF5EB]"
                }`}
              >
                {word}
              </motion.span>
            );
          })}
        </h1>

        {/* Subtitle Value Proposition */}
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 20, filter: "blur(6px)" }}
          animate={shouldAnimate ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
          transition={{ duration: 0.7, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-8 max-w-2xl text-pretty text-lg font-medium leading-relaxed text-[#FFF5EB]/90 [text-shadow:0_2px_20px_rgba(0,0,0,0.5)] sm:text-xl"
        >
          {LABS.description}
        </motion.p>

        {/* Dual Primary & Secondary Action CTAs */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={shouldAnimate ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.65, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-5"
        >
          <UiverseTactileButton
            href="#inquire"
            ariaLabel="Work with Labs — choose a bootcamp or demo"
          >
            Work with Labs →
          </UiverseTactileButton>
          <UiverseTactileButton
            href="#showcase"
            variant="dark"
            ariaLabel="Explore the Labs showcase"
          >
            Explore showcase
          </UiverseTactileButton>
        </motion.div>

        {/* Trust & Deployment Proof Indicators */}
        <motion.div
          initial={reduced ? false : { opacity: 0 }}
          animate={shouldAnimate ? { opacity: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.75 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-[#EACDC2]/80"
        >
          <span className="flex items-center gap-1.5">
            <span className="text-[#F29A6B]">✦</span> 4-6 Week Production Deployment
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-[#F29A6B]">✦</span> Zero Data Retention Privacy
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-[#F29A6B]">✦</span> 100% Repositories Owned
          </span>
        </motion.div>

        {/* Interactive AI SaaS Orchestration Console Window */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 44, scale: 0.98 }}
          animate={shouldAnimate ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ duration: 0.9, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="mt-16 w-full"
        >
          <LabsHeroConsole />
        </motion.div>

        {/* Infinite Horizontal Team Ticker */}
        <LabsLogoStrip />
      </div>
    </section>
  );
}
