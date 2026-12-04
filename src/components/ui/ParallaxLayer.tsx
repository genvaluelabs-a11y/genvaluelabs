"use client";

import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { type ReactNode, useRef } from "react";
import { cn } from "@/lib/utils";

interface ParallaxLayerProps {
  children: ReactNode;
  /**
   * Parallax speed multiplier.
   * Positive numbers move slower (background feel, e.g. 0.2 to 0.4).
   * Negative numbers move faster (foreground feel, e.g. -0.2 to -0.4).
   */
  speed?: number;
  className?: string;
  offset?: ["start end" | "start start" | "center end", "end start" | "end end" | "center start"];
}

/**
 * Parallax wrapper that drives GPU-accelerated translateY based on element scroll position.
 * Smoothly respects `prefers-reduced-motion` with zero translation.
 */
export function ParallaxLayer({
  children,
  speed = 0.2,
  className,
  offset = ["start end", "end start"],
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset,
  });

  const range = 100 * speed;
  const rawY = useTransform(scrollYProgress, [0, 1], [-range, range]);
  const y = useSpring(rawY, { stiffness: 140, damping: 26, restDelta: 0.001 });

  return (
    <div ref={ref} className={cn("relative", className)}>
      <motion.div
        style={{ y: reduceMotion ? 0 : y }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

interface ParallaxFloatingBadgeProps {
  icon?: ReactNode;
  eyebrow?: string;
  title: string;
  metric?: string;
  speed?: number;
  className?: string;
}

/**
 * Floating frosted liquid-glass depth badge with parallax physics.
 */
export function ParallaxFloatingBadge({
  icon,
  eyebrow,
  title,
  metric,
  speed = -0.3,
  className,
}: ParallaxFloatingBadgeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const range = 120 * speed;
  const rawY = useTransform(scrollYProgress, [0, 1], [-range, range]);
  const y = useSpring(rawY, { stiffness: 120, damping: 24, restDelta: 0.001 });

  return (
    <div ref={ref} className={cn("pointer-events-none select-none", className)}>
      <motion.div
        style={{ y: reduceMotion ? 0 : y }}
        initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="inline-flex items-center gap-3 rounded-2xl border border-[#FFF5EB]/15 bg-[#06070B]/75 px-4 py-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,245,235,0.18)] backdrop-blur-xl sm:px-5 sm:py-3"
      >
        {icon && (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#FFF5EB]/10 text-[#F29A6B]">
            {icon}
          </span>
        )}
        <div className="flex flex-col text-left">
          {eyebrow && (
            <span className="font-mono text-[10px] font-semibold tracking-wider text-[#F29A6B] uppercase">
              {eyebrow}
            </span>
          )}
          <span className="text-xs font-semibold tracking-tight text-[#FFF5EB] sm:text-sm">
            {title}
          </span>
        </div>
        {metric && (
          <span className="ml-1 rounded-lg border border-[#FFF5EB]/12 bg-[#FFF5EB]/[0.06] px-2 py-0.5 font-mono text-xs font-bold text-[#FFF5EB]">
            {metric}
          </span>
        )}
      </motion.div>
    </div>
  );
}

/**
 * Atmospheric background parallax orb / glow that drifts smoothly on scroll.
 */
export function ParallaxDepthOrb({
  className,
  speed = 0.35,
  size = "w-72 h-72",
  color = "bg-[#F29A6B]/10",
}: {
  className?: string;
  speed?: number;
  size?: string;
  color?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const range = 150 * speed;
  const rawY = useTransform(scrollYProgress, [0, 1], [-range, range]);
  const y = useSpring(rawY, { stiffness: 90, damping: 28 });

  return (
    <div ref={ref} className={cn("pointer-events-none absolute -z-10 select-none", className)}>
      <motion.div
        style={{ y: reduceMotion ? 0 : y }}
        className={cn(
          "rounded-full blur-3xl will-change-transform",
          size,
          color,
        )}
        aria-hidden
      />
    </div>
  );
}
