"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { LabsAnnouncement } from "@/components/layout/LabsAnnouncement";
import { LABS } from "@/lib/constants";
import { applyLiquidGlass } from "@/lib/liquid-glass";
import { UiverseTactileButton } from "@/components/ui/UiverseTactileButton";

export function LabsNavbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);
  const reduceMotion = usePrefersReducedMotion();
  const menuId = useId();
  const navContainerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setMousePos(null);
  }, []);

  useEffect(() => {
    if (!isHome) {
      setIntroReady(true);
      return;
    }
    // If the preloader was already dismissed or isn't active, reveal immediately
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
    const safety = window.setTimeout(() => setIntroReady(true), 4200);

    return () => {
      window.removeEventListener("labs-intro-complete", onComplete);
      window.clearTimeout(safety);
    };
  }, [isHome]);

  const updateScroll = useCallback(() => {
    setScrolled(window.scrollY > 24);
  }, []);

  useEffect(() => {
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, [updateScroll]);

  useEffect(() => {
    const el = navContainerRef.current;
    if (!el) return;
    const instance = applyLiquidGlass(el, {
      scale: -132,
      chroma: 8,
      border: 0.08,
      mapBlur: 14,
      blur: 3,
      saturate: 1.45,
      fallbackBlur: 18,
    });
    instance.refresh();
    const timer = window.setTimeout(() => instance.refresh(), 850);
    return () => {
      window.clearTimeout(timer);
      instance.destroy();
    };
  }, [introReady]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const shouldAnimate = introReady || reduceMotion;

  return (
    <motion.header
      className="sticky top-0 z-50"
      initial={reduceMotion || !isHome ? false : { opacity: 0, y: -28, filter: "blur(8px)" }}
      animate={shouldAnimate || !isHome ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
      transition={{
        duration: 0.75,
        delay: 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <LabsAnnouncement />
      <div className="px-4 pt-3 sm:px-6">
        <div
          ref={navContainerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className={`labs-liquid-glass-navbar liquid-glass-navbar relative mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full px-3 py-2 transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-5 sm:py-2.5 ${
            scrolled ? "shadow-[0_14px_40px_rgba(0,0,0,0.45)]" : "shadow-md"
          }`}
        >
          {/* Top Specular Glass Horizon / Bevel Sheen */}
          <div
            className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent"
            aria-hidden="true"
          />

          {/* Prismatic Dispersion Aberration Fringe */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full opacity-60 bg-gradient-to-r from-[#F29A6B]/20 via-transparent to-[#60A5FA]/20 mix-blend-overlay"
            aria-hidden="true"
          />

          {/* Dynamic Caustic Refraction Glare Follower */}
          <div
            className="pointer-events-none absolute -inset-px rounded-full transition-opacity duration-300"
            style={{
              opacity: mousePos ? 0.85 : 0.5,
              background: mousePos
                ? `radial-gradient(240px circle at ${mousePos.x}px ${mousePos.y}px, rgba(255, 255, 255, 0.3) 0%, rgba(242, 154, 107, 0.16) 35%, transparent 70%)`
                : `radial-gradient(420px circle at 50% 0px, rgba(255, 255, 255, 0.22) 0%, rgba(242, 154, 107, 0.1) 40%, transparent 80%)`,
            }}
            aria-hidden="true"
          />

          {/* Internal Lens Depth Vignette */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_24px_rgba(255,255,255,0.06),inset_0_-8px_16px_rgba(0,0,0,0.4)]"
            aria-hidden="true"
          />

          <Link
            href="/"
            className="relative z-10 flex min-w-0 shrink items-center gap-2.5 rounded-full focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#EACDC2]"
            aria-label={`${LABS.name} home`}
          >
            <span className="relative h-8 w-8 shrink-0 sm:h-9 sm:w-9">
              <Image
                src="/Genvalue Dark.svg"
                alt=""
                fill
                className="object-contain"
                priority
              />
            </span>
            <span className="truncate whitespace-nowrap text-base font-semibold tracking-tight text-[#FFF5EB] sm:text-lg">
              GenValue <span className="font-medium text-[#EACDC2]">Labs</span>
            </span>
          </Link>

          <nav
            className="relative z-10 hidden items-center gap-6 text-sm font-medium text-[#EACDC2] lg:flex"
            aria-label="Primary"
          >
            {LABS.nav.map((item) => (
              <Link
                key={item.href}
                href={pathname === "/" ? item.href : `/${item.href}`}
                className="transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[#FFF5EB]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="relative z-10 flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/contact"
              className="hidden text-sm font-medium text-[#EACDC2] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[#FFF5EB] md:inline"
            >
              Contact
            </Link>
            <span className="hidden sm:inline-flex">
              <UiverseTactileButton
                href={pathname === "/" ? "#inquire" : "/#inquire"}
                size="sm"
                ariaLabel="Work with Labs inquiry forms"
              >
                Work with Labs
              </UiverseTactileButton>
            </span>
            <button
              type="button"
              className="inline-flex rounded-xl border border-[#FFF5EB]/25 p-2 text-[#FFF5EB] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/10 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#EACDC2] lg:hidden"
              aria-expanded={mobileOpen}
              aria-controls={menuId}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" />
                </svg>
              ) : (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id={menuId}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-b border-[#FFF5EB]/10 bg-[#181818]/95 px-4 backdrop-blur-xl lg:hidden"
          >
            <nav className="mx-auto flex max-w-6xl flex-col gap-1 py-4" aria-label="Mobile primary">
              {LABS.nav.map((item, index) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: index * 0.06,
                    duration: 0.4,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <Link
                    href={pathname === "/" ? item.href : `/${item.href}`}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-xl px-3 py-2 text-base font-medium text-[#EACDC2] hover:bg-white/5 hover:text-[#FFF5EB]"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="mt-2 block rounded-xl px-3 py-2 text-base font-medium text-[#EACDC2]"
              >
                Contact
              </Link>
              <UiverseTactileButton
                href={pathname === "/" ? "#inquire" : "/#inquire"}
                size="sm"
                fullWidth
                onClick={() => setMobileOpen(false)}
                className="mt-2"
              >
                Work with Labs
              </UiverseTactileButton>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
}