"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { GenValueGlassReveal } from "@/components/ui/liquid-glass-logo-reveal";
import { WavesShaderBackground } from "@/components/ui/waves-shader-background";

/**
 * The reveal plays each time the site is opened or refreshed. This component lives in the
 * root layout, so its state survives in-app navigation and the intro does not replay then.
 */
export function BrandPreloader() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [dismissed, setDismissed] = useState(false);
  const showIntro = isHome && !dismissed;

  useEffect(() => {
    if (showIntro) {
      document.documentElement.classList.add("labs-intro-active");
    } else {
      document.documentElement.classList.remove("labs-intro-active");
    }
    return () => document.documentElement.classList.remove("labs-intro-active");
  }, [showIntro]);

  const dismissIntro = useCallback(() => {
    setDismissed(true);
    document.body.style.overflow = "";
    document.documentElement.classList.remove("labs-intro-active");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("labs-intro-complete"));
    }
  }, []);

  useEffect(() => {
    if (!showIntro) return;
    document.documentElement.style.backgroundColor = "#0a0810";
    document.body.style.backgroundColor = "transparent";
    document.body.style.backgroundImage = "none";
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const safety = window.setTimeout(dismissIntro, 6500);
    return () => {
      window.clearTimeout(safety);
      document.body.style.overflow = prev;
      document.documentElement.style.backgroundColor = "";
    };
  }, [showIntro, dismissIntro]);

  if (!isHome) return null;

  return (
    <AnimatePresence mode="wait">
      {showIntro ? (
        <motion.div
          key="labs-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[99999] flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#06070B]"
        >
          <WavesShaderBackground className="fixed inset-0 z-0" />
          {/* Dark vignette overlay: softens background brightness so the liquid glass logo and typography pop crisply */}
          <div
            className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_center,rgba(6,7,11,0.62)_0%,rgba(6,7,11,0.92)_100%)]"
            aria-hidden
          />
          <div className="relative z-10 flex w-full flex-col items-center justify-center px-6 text-center">
            <GenValueGlassReveal
              blend
              play="mount"
              duration={3400}
              onComplete={dismissIntro}
              className="h-[min(72vmin,400px)] w-[min(72vmin,400px)] max-w-none [filter:drop-shadow(0_16px_36px_rgba(0,0,0,0.65))]"
            />
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 text-sm font-semibold tracking-[0.24em] text-[#FFF5EB] [text-shadow:0_2px_14px_rgba(0,0,0,0.85)] uppercase"
            >
              GenValue Labs
            </motion.p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}