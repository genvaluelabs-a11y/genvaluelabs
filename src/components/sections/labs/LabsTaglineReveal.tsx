"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const TAGLINE =
  "We build AI systems that fit how your team already works, not the other way around";

export function LabsTaglineReveal() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCount, setActiveCount] = useState(0);
  const words = TAGLINE.split(" ");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setActiveCount(words.length);
      return;
    }

    const section = sectionRef.current;
    if (!section) return;

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const trigger = window.innerHeight * 0.62;
        const progress = Math.min(
          1,
          Math.max(0, (trigger - rect.top) / Math.max(rect.height, 1)),
        );
        setActiveCount(Math.floor(progress * words.length));
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [words.length]);

  return (
    <section
      ref={sectionRef}
      className="relative px-6 py-24 sm:py-32"
      aria-labelledby="labs-tagline"
    >
      <div className="mx-auto max-w-[680px]">
        <h2 id="labs-tagline" className="text-balance text-4xl font-semibold leading-tight sm:text-5xl">
          {words.map((word, index) => (
            <span
              key={`${word}-${index}`}
              className={cn(
                "mr-[0.28em] inline-block transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                index < activeCount ? "text-[#FFF5EB]" : "text-[#FFF5EB]/30",
              )}
            >
              {word}
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}