"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useCallback, useEffect, useState } from "react";

interface ShowcaseItem {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly image: string;
  readonly imageAlt: string;
  readonly timeline: string;
  readonly architecture: string;
  readonly impact: string;
}

const SHOWCASE_ITEMS: readonly ShowcaseItem[] = [
  {
    id: "triage-agent",
    title: "Autonomous Triage",
    category: "Customer Operations",
    image:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Warm abstract liquid sculpture representing autonomous customer routing",
    timeline: "5 weeks",
    architecture: "RAG + Policy Guard",
    impact: "68.4% auto resolved",
  },
  {
    id: "doc-foundry",
    title: "Contract Foundry",
    category: "Document Intelligence",
    image:
      "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Iridescent dark glass geometry representing structured document parsing",
    timeline: "6 weeks",
    architecture: "Vision + Schema Eval",
    impact: "4.2 min per packet",
  },
  {
    id: "tidewater-copilot",
    title: "Operator Copilot",
    category: "Internal Knowledge",
    image:
      "https://images.unsplash.com/photo-1557682250-33bd709cbe85?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Editorial warm artwork representing unified internal operator intelligence",
    timeline: "4 weeks",
    architecture: "Hybrid Search + RBAC",
    impact: "94.2% cited accuracy",
  },
  {
    id: "rev-signal",
    title: "Deal Signal Engine",
    category: "Revenue Systems",
    image:
      "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Vibrant neon horizon representing real time revenue signal extraction",
    timeline: "5 weeks",
    architecture: "Event Stream + CRM",
    impact: "3.1x pipeline prep",
  },
  {
    id: "bootcamp-studio",
    title: "Builder Bootcamp",
    category: "Team Enablement",
    image:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
    imageAlt: "Atmospheric mountain landscape representing clarity in team AI adoption",
    timeline: "3 days live",
    architecture: "Live Sandboxes",
    impact: "100% shipped workflows",
  },
] as const;

export function LabsCoverflowShowcase() {
  const [active, setActive] = useState(2);
  const reduceMotion = usePrefersReducedMotion();
  const total = SHOWCASE_ITEMS.length;

  const step = useCallback(
    (delta: number) => {
      setActive((prev) => (prev + delta + total) % total);
    },
    [total],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  const current = SHOWCASE_ITEMS[active];

  return (
    <section
      id="showcase"
      aria-labelledby="labs-showcase-heading"
      className="relative overflow-hidden bg-[#000000] py-24 text-[#FFF5EB] sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#EACDC2] uppercase">
              Selected deployments
            </p>
            <h2
              id="labs-showcase-heading"
              className="mt-3 text-balance text-3xl font-semibold text-[#FFF5EB] sm:text-5xl"
            >
              Built in GenValue Labs
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous deployment"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#FFF5EB]/20 bg-[#181818] text-[#FFF5EB] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#FFF5EB]/50 hover:scale-105 active:scale-95 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#EACDC2]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M15 18l-6-6 6-6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next deployment"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#FFF5EB]/20 bg-[#181818] text-[#FFF5EB] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#FFF5EB]/50 hover:scale-105 active:scale-95 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#EACDC2]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M9 6l6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* 3D Coverflow Stage */}
      <div
        className="relative mx-auto mt-14 flex h-[320px] max-w-6xl items-center justify-center sm:h-[390px]"
        style={{ perspective: "1400px" }}
      >
        {SHOWCASE_ITEMS.map((item, idx) => {
          let offset = idx - active;
          if (offset > Math.floor(total / 2)) offset -= total;
          if (offset < -Math.floor(total / 2)) offset += total;

          const abs = Math.abs(offset);
          const isCenter = offset === 0;

          const translateX = offset * 220;
          const rotateY = offset === 0 ? 0 : offset < 0 ? 28 : -28;
          const scale = isCenter ? 1 : Math.max(0.72, 0.88 - (abs - 1) * 0.12);
          const zIndex = 20 - abs * 4;
          const opacity = abs > 2 ? 0 : isCenter ? 1 : 0.78 - (abs - 1) * 0.22;

          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`Inspect ${item.title}`}
              aria-pressed={isCenter}
              initial={false}
              animate={
                reduceMotion
                  ? { opacity: isCenter ? 1 : 0.4, scale: isCenter ? 1 : 0.85, x: offset * 180 }
                  : {
                      x: translateX,
                      rotateY,
                      scale,
                      opacity,
                    }
              }
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              style={{
                zIndex,
                transformStyle: "preserve-3d",
              }}
              className="absolute h-[250px] w-[250px] cursor-pointer overflow-hidden rounded-3xl border border-[#FFF5EB]/15 bg-[#181818] shadow-[0_30px_80px_rgba(0,0,0,0.85)] focus:outline focus:outline-2 focus:outline-offset-4 focus:outline-[#EACDC2] sm:h-[330px] sm:w-[330px]"
            >
              <Image
                src={item.image}
                alt={item.imageAlt}
                width={660}
                height={660}
                className="h-full w-full object-cover"
              />
              <div
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                  isCenter ? "bg-black/5" : "bg-black/35"
                }`}
              />
            </motion.button>
          );
        })}
      </div>

      {/* Centered Title + 2-Column Metadata (Tidewater reference style) */}
      <div className="mx-auto mt-10 max-w-md px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="text-center">
              <h3 className="text-2xl font-semibold text-[#FFF5EB]">{current.title}</h3>
              <p className="mt-1 text-sm font-medium text-[#EACDC2]/75">{current.category}</p>
            </div>

            <dl className="mx-auto mt-8 max-w-xs space-y-3 border-t border-[#FFF5EB]/10 pt-6 text-sm">
              <div className="flex items-center justify-between">
                <dt className="font-medium text-[#EACDC2]/65">Delivery</dt>
                <dd className="font-semibold text-[#FFF5EB]">{current.timeline}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-medium text-[#EACDC2]/65">Architecture</dt>
                <dd className="font-semibold text-[#FFF5EB]">{current.architecture}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-medium text-[#EACDC2]/65">Measured lift</dt>
                <dd className="font-semibold text-[#FFF5EB]">{current.impact}</dd>
              </div>
            </dl>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
