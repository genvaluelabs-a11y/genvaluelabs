"use client";

import Link from "next/link";
import { Manrope } from "next/font/google";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { FaGithub, FaLinkedin, FaLocationDot, FaXTwitter } from "react-icons/fa6";
import { LabsLeadForm } from "@/components/sections/labs/LabsLeadForm";
import { LiquidGlassContainer } from "@/components/ui/LiquidGlassContainer";
import { WavesShaderBackground } from "@/components/ui/waves-shader-background";
import { LABS, SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-labs",
  display: "swap",
});

type FormAnchorId = "demo-form" | "bootcamp-form";

const formAnchor =
  "scroll-mt-32 rounded-3xl transition-shadow duration-500 data-[active=true]:shadow-[0_0_0_2px_#F29A6B,0_0_60px_rgba(242,154,107,0.35)]";

export default function ContactPage() {
  const [activeForm, setActiveForm] = useState<FormAnchorId | null>(null);

  useEffect(() => {
    let timer = 0;
    const focusFromHash = () => {
      const id = window.location.hash.slice(1);
      if (id !== "demo-form" && id !== "bootcamp-form") return;
      setActiveForm(id);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const el = document.getElementById(id);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
        el?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
      }, 120);
    };
    focusFromHash();
    window.addEventListener("hashchange", focusFromHash);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", focusFromHash);
    };
  }, []);

  useEffect(() => {
    const prevColor = document.body.style.backgroundColor;
    const prevImage = document.body.style.backgroundImage;
    document.body.style.backgroundColor = "transparent";
    document.body.style.backgroundImage = "none";
    document.documentElement.style.backgroundColor = "#0a0810";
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
        "relative min-h-dvh overflow-x-hidden pb-24 font-[family-name:var(--font-labs)] text-[#FFF5EB]",
      )}
    >
      <WavesShaderBackground className="fixed inset-0 z-0" />

      <div className="relative z-10">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-6 pb-12 pt-14 sm:pt-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#F29A6B] uppercase">
              GenValue Labs · Studio Desk
            </p>
            <h1 className="mt-3 text-balance text-4xl font-semibold leading-[1.06] text-[#FFF5EB] sm:text-6xl">
              Scope a workflow, demo, or team bootcamp
            </h1>
            <p className="mt-5 text-pretty text-lg font-medium text-[#F3E6DE]">
              Tell us what your operators run every week. Our engineering leads respond within one
              business day with a clear technical plan.
            </p>
          </motion.div>
        </section>

        {/* Main Grid */}
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left Info Rail */}
            <aside className="flex flex-col gap-6 lg:col-span-4">
              <LiquidGlassContainer
                className="labs-liquid-glass rounded-3xl p-6 sm:p-8"
                options={{
                  scale: -128,
                  chroma: 8,
                  border: 0.08,
                  mapBlur: 14,
                  blur: 5,
                  saturate: 1.35,
                  fallbackBlur: 20,
                }}
              >
                <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#F29A6B] uppercase">
                  Direct Channels
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-[#FFF5EB]">Studio Information</h2>

                <dl className="mt-6 space-y-5 text-sm">
                  <div>
                    <dt className="font-mono text-xs tracking-[0.14em] text-[#EACDC2]/70 uppercase">
                      Email Partnerships
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={`mailto:${LABS.email}`}
                        className="font-semibold text-[#FFF5EB] underline decoration-[#FFF5EB]/40 underline-offset-4 hover:decoration-[#FFF5EB]"
                      >
                        {LABS.email}
                      </a>
                    </dd>
                  </div>

                  <div>
                    <dt className="font-mono text-xs tracking-[0.14em] text-[#EACDC2]/70 uppercase">
                      Lead Architect
                    </dt>
                    <dd className="mt-1 font-semibold text-[#FFF5EB]">Sathvik Putta</dd>
                  </div>

                  <div>
                    <dt className="font-mono text-xs tracking-[0.14em] text-[#EACDC2]/70 uppercase">
                      Response SLA
                    </dt>
                    <dd className="mt-1 font-semibold text-[#10B981]">
                      Replied within 24 hours
                    </dd>
                  </div>
                </dl>

                <div className="mt-8 border-t border-[#FFF5EB]/15 pt-6">
                  <p className="font-mono text-xs tracking-[0.14em] text-[#EACDC2]/70 uppercase">
                    Connect
                  </p>
                  <div className="mt-3 flex gap-3">
                    <a
                      href={SITE.socials.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GenValue Labs on LinkedIn"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FFF5EB]/20 bg-[#181818] text-[#FFF5EB] transition-transform duration-300 hover:scale-105"
                    >
                      <FaLinkedin className="h-4 w-4" />
                    </a>
                    <a
                      href="https://github.com/PuttaSathvik16"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FFF5EB]/20 bg-[#181818] text-[#FFF5EB] transition-transform duration-300 hover:scale-105"
                    >
                      <FaGithub className="h-4 w-4" />
                    </a>
                    <a
                      href="https://x.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="X"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FFF5EB]/20 bg-[#181818] text-[#FFF5EB] transition-transform duration-300 hover:scale-105"
                    >
                      <FaXTwitter className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </LiquidGlassContainer>

              <LiquidGlassContainer
                className="labs-liquid-glass overflow-hidden rounded-3xl p-6"
                options={{
                  scale: -120,
                  chroma: 6,
                  border: 0.08,
                  mapBlur: 12,
                  blur: 4,
                  saturate: 1.3,
                  fallbackBlur: 18,
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF5EB] text-[#1A1423]">
                    <FaLocationDot className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-base font-semibold text-[#FFF5EB]">Headquarters</p>
                    <p className="text-xs font-medium text-[#EACDC2]">
                      New Haven, Connecticut · Remote Worldwide
                    </p>
                  </div>
                </div>
                <div className="mt-4 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#FFF5EB]/15">
                  <iframe
                    title="Map showing New Haven, Connecticut, USA"
                    className="h-full min-h-[200px] w-full border-0 grayscale contrast-125 invert-[0.9]"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    src="https://www.google.com/maps?q=New+Haven%2C+Connecticut%2C+USA&hl=en&z=13&output=embed"
                  />
                </div>
              </LiquidGlassContainer>
            </aside>

            {/* Right Forms: Demo + Bootcamp */}
            <div className="grid gap-6 lg:col-span-8 md:grid-cols-2">
              <div id="demo-form" data-active={activeForm === "demo-form"} className={formAnchor}>
                <LabsLeadForm
                  inquiryType="demo"
                  title="Book a product demo"
                  description="Walk through live workflow agents, evaluation harnesses, and deployment architecture."
                />
              </div>
              <div
                id="bootcamp-form"
                data-active={activeForm === "bootcamp-form"}
                className={formAnchor}
              >
                <LabsLeadForm
                  inquiryType="bootcamp"
                  title="Request a team bootcamp"
                  description="Hands on enablement for operators and engineers tailored to your internal stack."
                />
              </div>
            </div>
          </div>

          <div className="mt-12 flex justify-center">
            <Link
              href="/"
              className="rounded-xl border border-[#FFF5EB]/25 bg-[#181818]/70 px-4 py-2 text-sm font-semibold text-[#FFF5EB] transition-colors duration-300 hover:border-[#FFF5EB]/50"
            >
              ← Back to GenValue Labs
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
