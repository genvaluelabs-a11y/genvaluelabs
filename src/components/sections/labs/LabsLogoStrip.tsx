"use client";

import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { LABS } from "@/lib/constants";

export function LabsLogoStrip() {
  const reduceMotion = usePrefersReducedMotion();
  const items = [...LABS.logoStrip, ...LABS.logoStrip, ...LABS.logoStrip, ...LABS.logoStrip];

  return (
    <div
      className="mt-14 border-y border-[#FFF5EB]/10 py-6 overflow-hidden"
      aria-label="Teams we build for"
    >
      <p className="text-center font-mono text-xs font-semibold tracking-[0.2em] text-[#F29A6B] uppercase">
        Built for operators across
      </p>

      {/* Horizontal Continuous Motion Ticker */}
      <div className="relative mt-5 flex w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent_0%,black_12%,black_88%,transparent_100%)]">
        <motion.div
          className="flex shrink-0 items-center gap-6 sm:gap-8 will-change-transform"
          animate={reduceMotion ? undefined : { x: ["0%", "-50%"] }}
          transition={
            reduceMotion
              ? undefined
              : {
                  duration: 28,
                  ease: "linear",
                  repeat: Infinity,
                }
          }
        >
          {items.map((label, idx) => (
            <div
              key={`${label}-${idx}`}
              className="flex shrink-0 items-center gap-6 sm:gap-8"
            >
              <span className="text-sm font-semibold tracking-wide text-[#FFF5EB]/85 transition-colors duration-300 hover:text-[#F29A6B] sm:text-base cursor-default">
                {label}
              </span>
              <span
                className="text-xs text-[#F29A6B]/50 select-none font-sans"
                aria-hidden="true"
              >
                ✦
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
