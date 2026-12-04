"use client";

import { Manrope } from "next/font/google";
import { motion, useScroll, useSpring } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useEffect } from "react";
import { LABS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { WavesShaderBackground } from "@/components/ui/waves-shader-background";
import { LabsTaglineReveal } from "@/components/sections/labs/LabsTaglineReveal";
import { LabsCapabilityTabs } from "@/components/sections/labs/LabsCapabilityTabs";
import { LabsHero } from "@/components/sections/labs/LabsHero";
import { LabsCoverflowShowcase } from "@/components/sections/labs/LabsCoverflowShowcase";
import { LabsFAQ } from "@/components/sections/labs/LabsFAQ";
import { LabsProcessBento } from "@/components/sections/labs/LabsProcessBento";
import {
  ParallaxDepthOrb,
  ParallaxFloatingBadge,
  ParallaxLayer,
} from "@/components/ui/ParallaxLayer";
import { UiverseNoiseCard } from "@/components/ui/UiverseNoiseCard";
import { UiverseOrbitCard } from "@/components/ui/UiverseOrbitCard";
import { UiverseTactileButton } from "@/components/ui/UiverseTactileButton";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-labs",
  display: "swap",
});

const reveal = {
  hidden: { opacity: 0, y: 32 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const BENEFITS = [
  {
    title: "Faster delivery",
    body: "Working prototypes in weeks, with a path to production your engineering and ops teams own.",
    palette: "amber" as const,
    badge: "Velocity",
  },
  {
    title: "Grounded in your data",
    body: "Pipelines scoped to the documents, tickets, and internal APIs you already trust.",
    palette: "cobalt" as const,
    badge: "Security",
  },
  {
    title: "Governance built in",
    body: "Role aware access, audit trails, and human review gates where high stakes decisions happen.",
    palette: "emerald" as const,
    badge: "Compliance",
  },
  {
    title: "Measurable outcomes",
    body: "Baseline metrics and evaluation suites defined up front so every deployment proves its value.",
    palette: "violet" as const,
    badge: "Verification",
  },
] as const;

const INQUIRY_TRACKS = [
  {
    eyebrow: "Team Bootcamp",
    title: "Conduct a team bootcamp",
    body: "Intensive workshops for product, ops, and engineering teams tailored to your workflows and governance.",
    highlights: ["2–5 Days", "Custom Workflows", "Repo Handoff"],
    cta: "Request a bootcamp",
    href: "/contact#bootcamp-form",
  },
  {
    eyebrow: "Live Demo",
    title: "Book a live demo",
    body: "Walk through working agent architectures, evaluation pipelines, and custom deployment options.",
    highlights: ["30 Min Session", "Live Architecture", "SOC2 & VPC Ready"],
    cta: "Book a demo",
    href: "/contact#demo-form",
  },
] as const;

function Section({
  id,
  children,
  className,
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const reduce = usePrefersReducedMotion();
  return (
    <motion.section
      id={id}
      className={cn("scroll-mt-28", className)}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      variants={reveal}
    >
      {children}
    </motion.section>
  );
}

export function LabsLanding() {
  const reduceMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    const prevColor = document.body.style.backgroundColor;
    const prevImage = document.body.style.backgroundImage;
    document.body.style.backgroundColor = "transparent";
    document.body.style.backgroundImage = "none";
    document.documentElement.style.backgroundColor = "#000000";
    return () => {
      document.body.style.backgroundColor = prevColor;
      document.body.style.backgroundImage = prevImage;
      document.documentElement.style.backgroundColor = "";
    };
  }, []);

  return (
    <div
      className={cn(
        manrope.variable,
        "relative min-h-svh min-h-dvh overflow-x-hidden font-[family-name:var(--font-labs)] text-[#FFF5EB]",
      )}
    >
      {/* Top smooth scroll progress bar */}
      {!reduceMotion && (
        <motion.div
          style={{ scaleX }}
          className="fixed left-0 right-0 top-0 z-[70] h-[2px] origin-left bg-[#F29A6B]"
          aria-hidden
        />
      )}

      <WavesShaderBackground className="fixed inset-0 z-0" />
      {/* Fixed so the tint has no edge under the navbar */}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(90deg,rgba(4,5,10,0.78)_0%,rgba(4,5,10,0.55)_40%,rgba(4,5,10,0.15)_70%,transparent_100%)]"
        aria-hidden
      />

      <div className="relative z-10">
        {/* Real AI Solutions SaaS Hero Section */}
        <LabsHero />

        {/* Tagline Reveal with Ambient Parallax Depth */}
        <div className="relative">
          <ParallaxDepthOrb className="top-1/2 left-1/3 -translate-y-1/2" speed={0.3} size="w-80 h-80" color="bg-[#F29A6B]/8" />
          <LabsTaglineReveal />
        </div>

        {/* 3D Coverflow Showcase */}
        <LabsCoverflowShowcase />

        {/* Capabilities */}
        <Section className="relative bg-[#000000]/75 px-6 py-24 backdrop-blur-md" id="capabilities">
          <ParallaxDepthOrb className="top-10 -left-20" speed={0.35} size="w-96 h-96" color="bg-[#12266E]/20" />
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#F29A6B] uppercase">
                  Core Capabilities
                </p>
                <h2 className="mt-3 text-3xl font-semibold text-[#FFF5EB] sm:text-5xl">
                  Where GenValue Labs delivers
                </h2>
                <p className="mt-4 max-w-2xl text-base font-medium text-[#EACDC2]">
                  Pick a lane. We scope one high impact workflow, ship a slice you can measure, then scale
                  with your team in command.
                </p>
              </div>
              <ParallaxFloatingBadge
                className="hidden sm:block shrink-0"
                speed={-0.25}
                eyebrow="Guardrails"
                title="Zero-Retention Pipeline"
                metric="Verified"
                icon={
                  <svg className="h-4 w-4 text-[#60A5FA]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                }
              />
            </div>
            <div className="mt-10">
              <LabsCapabilityTabs />
            </div>
          </div>
        </Section>

        {/* Benefits — Staggered Column Parallax */}
        <Section className="relative border-t border-[#FFF5EB]/10 bg-[#0a0810]/80 px-6 py-24 backdrop-blur-md" id="benefits">
          <ParallaxDepthOrb className="top-1/3 right-10" speed={0.25} size="w-72 h-72" color="bg-[#F29A6B]/8" />
          <div className="mx-auto max-w-6xl">
            <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#EACDC2] uppercase">
              Engineering Standards
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-[#FFF5EB] sm:text-5xl">What you get</h2>
            <ul className="mt-12 grid gap-6 sm:grid-cols-2">
              {BENEFITS.map((item, idx) => (
                <ParallaxLayer
                  key={item.title}
                  speed={idx % 2 === 0 ? -0.12 : 0.12}
                  className="h-full"
                >
                  <motion.li
                    initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{
                      duration: 0.55,
                      delay: idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="h-full"
                  >
                    <UiverseNoiseCard
                      badge={item.badge}
                      palette={item.palette}
                      seed={idx + 1}
                      title={
                        <>
                          {item.title.split(" ")[0]}
                          <br />
                          {item.title.split(" ").slice(1).join(" ")}
                        </>
                      }
                      description={item.body}
                      className="min-h-[260px] sm:min-h-[280px]"
                    />
                  </motion.li>
                </ParallaxLayer>
              ))}
            </ul>
          </div>
        </Section>

        {/* Process — 3-Step Cascading Parallax */}
        <Section className="relative bg-[#000000]/85 px-6 py-24 backdrop-blur-md" id="process">
          <ParallaxDepthOrb className="top-1/2 -left-10" speed={0.3} size="w-80 h-80" color="bg-[#12266E]/20" />
          <div className="mx-auto max-w-6xl">
            <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#F29A6B] uppercase">
              Execution Model
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-[#FFF5EB] sm:text-5xl">How it works</h2>
            <LabsProcessBento />
          </div>
        </Section>

        {/* Work with Labs — Forms Section with Staggered Parallax */}
        <Section
          className="relative border-t border-[#FFF5EB]/12 bg-[#0a0810]/88 px-6 py-24 backdrop-blur-lg"
          id="inquire"
        >
          <ParallaxDepthOrb className="top-10 right-1/4" speed={0.35} size="w-96 h-96" color="bg-[#F29A6B]/8" />
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#F29A6B] uppercase">
                  Start an Engagement
                </p>
                <h2 className="mt-3 text-3xl font-semibold text-[#FFF5EB] sm:text-5xl">
                  Work with GenValue Labs
                </h2>
                <p className="mt-4 text-base font-medium text-[#EACDC2]">
                  Run a hands on AI bootcamp for your team or book a live product demo with our
                  architects. Pick the track that matches your goal.
                </p>
              </div>

              <ParallaxFloatingBadge
                className="hidden md:block shrink-0"
                speed={-0.2}
                eyebrow="Security"
                title="Enterprise Security Review"
                metric="SOC2 Ready"
                icon={
                  <svg className="h-4 w-4 text-[#F29A6B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                }
              />
            </div>

            <div className="mt-12 grid gap-8 lg:grid-cols-2">
              {INQUIRY_TRACKS.map((track, idx) => (
                <ParallaxLayer
                  key={track.href}
                  speed={idx === 0 ? -0.08 : 0.08}
                  className="h-full"
                >
                  <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.55, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full"
                  >
                    <UiverseOrbitCard
                      eyebrow={track.eyebrow}
                      title={track.title}
                      description={track.body}
                      highlights={track.highlights}
                      action={
                        <UiverseTactileButton
                          href={track.href}
                          ariaLabel={`${track.cta} — open the ${track.eyebrow.toLowerCase()} form`}
                        >
                          {track.cta} →
                        </UiverseTactileButton>
                      }
                    />
                  </motion.div>
                </ParallaxLayer>
              ))}
            </div>
          </div>
        </Section>

        {/* FAQ — Interactive 2-Column Liquid-Glass Experience */}
        <Section className="relative border-t border-[#FFF5EB]/10 bg-[#000000] px-6 py-24 sm:py-32" id="faq">
          <ParallaxDepthOrb className="top-1/4 left-10" speed={0.3} size="w-96 h-96" color="bg-[#12266E]/20" />
          <ParallaxDepthOrb className="bottom-10 right-10" speed={0.2} size="w-80 h-80" color="bg-[#F29A6B]/8" />
          <LabsFAQ />
        </Section>
      </div>
    </div>
  );
}
