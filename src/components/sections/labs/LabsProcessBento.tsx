"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";

interface ProcessColumn {
  readonly step: string;
  readonly timeline: string;
  readonly title: string;
  readonly body: string;
  readonly deliverables: readonly string[];
  readonly accentColor: string;
  readonly glowGradient: string;
}

const PROCESS_COLUMNS: readonly ProcessColumn[] = [
  {
    step: "01",
    timeline: "Week 1–2",
    title: "Discover",
    body: "We map one high leverage workflow, data boundaries, and clear success criteria.",
    deliverables: ["Workflow Scope", "Data Boundaries", "Success KPIs"],
    accentColor: "#F29A6B",
    glowGradient: "radial-gradient(circle at 50% 0%, rgba(242, 154, 107, 0.16), transparent 70%)",
  },
  {
    step: "02",
    timeline: "Week 3–4",
    title: "Architect",
    body: "We prototype the agent interface, model routing, and safety evaluations with your team.",
    deliverables: ["Agent Interface", "Model Routing", "Safety Evals"],
    accentColor: "#60A5FA",
    glowGradient: "radial-gradient(circle at 50% 0%, rgba(96, 165, 250, 0.16), transparent 70%)",
  },
  {
    step: "03",
    timeline: "Week 5–6",
    title: "Ship & Enable",
    body: "We deploy to production and run hands on bootcamps so your team extends it independently.",
    deliverables: ["Production Deploy", "Repo Ownership", "Team Bootcamps"],
    accentColor: "#10B981",
    glowGradient: "radial-gradient(circle at 50% 0%, rgba(16, 185, 129, 0.16), transparent 70%)",
  },
] as const;

export function LabsProcessBento() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const reduceMotion = usePrefersReducedMotion();

  return (
    <div
      className="mt-12 flex flex-col gap-4 md:h-[360px] md:flex-row"
      role="tablist"
      aria-label="Execution model steps"
    >
      {PROCESS_COLUMNS.map((col, idx) => {
        const isActive = idx === activeIndex;

        return (
          <button
            key={col.step}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => setActiveIndex(idx)}
            onMouseEnter={() => setActiveIndex(idx)}
            className={cn(
              "group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-6 sm:p-7 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F29A6B]",
              "transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              isActive
                ? "md:flex-[2.2] border-[#FFF5EB]/25 bg-[#121119]/95 shadow-[0_24px_60px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,245,235,0.12)]"
                : "md:flex-[1] border-[#FFF5EB]/10 bg-[#0d0c12]/80 hover:border-[#FFF5EB]/20 hover:bg-[#111018]/90",
            )}
          >
            {/* Subtle Top Accent Spotlight Glow when Active */}
            <div
              className={cn(
                "pointer-events-none absolute inset-0 transition-opacity duration-500",
                isActive ? "opacity-100" : "opacity-0",
              )}
              style={{ background: col.glowGradient }}
              aria-hidden="true"
            />

            {/* Top Row: Step Number & Timeline Pill */}
            <div className="relative z-10 flex w-full items-start justify-between gap-3">
              <span
                className="font-mono text-4xl sm:text-5xl font-bold tracking-tight transition-colors duration-300"
                style={{
                  color: isActive ? col.accentColor : "rgba(234, 205, 194, 0.22)",
                }}
              >
                {col.step}
              </span>

              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider uppercase transition-all duration-300",
                  isActive
                    ? "border-white/20 bg-white/[0.06] text-[#FFF5EB]"
                    : "border-white/10 bg-white/[0.02] text-[#EACDC2]/50",
                )}
              >
                {isActive && (
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: col.accentColor }}
                  />
                )}
                {col.timeline}
              </span>
            </div>

            {/* Bottom Content: Title + Expanded Details */}
            <div className="relative z-10 mt-8 md:mt-0">
              <div className="flex items-center justify-between gap-2">
                <h3
                  className={cn(
                    "font-semibold tracking-tight transition-all duration-300",
                    isActive
                      ? "text-2xl sm:text-3xl text-[#FFF5EB]"
                      : "text-xl text-[#FFF5EB]/75 group-hover:text-[#FFF5EB]",
                  )}
                >
                  {col.title}
                </h3>

                {!isActive && (
                  <span
                    className="hidden md:inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-xs text-[#EACDC2]/60 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-[#FFF5EB]"
                    aria-hidden="true"
                  >
                    →
                  </span>
                )}
              </div>

              <AnimatePresence initial={false}>
                {isActive && (
                  <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: 6 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-3"
                  >
                    <p className="max-w-md text-sm sm:text-base font-medium leading-relaxed text-[#EACDC2]">
                      {col.body}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {col.deliverables.map((item) => (
                        <span
                          key={item}
                          className="rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] font-medium text-[#FFF5EB]/90"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </button>
        );
      })}
    </div>
  );
}
