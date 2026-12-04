"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface FAQItem {
  readonly id: string;
  readonly q: string;
  readonly a: string;
  readonly category: "Solutions" | "Bootcamps" | "Architecture" | "Timeline" | "Security";
  readonly highlight?: string;
}

const FAQ_ITEMS: readonly FAQItem[] = [
  {
    id: "solutions",
    category: "Solutions",
    q: "What kinds of AI solutions does GenValue Labs build?",
    a: "We engineer production-grade internal operator copilots, multi-modal document intelligence pipelines, autonomous support triage agents, real-time revenue signal workflows, and custom tool-calling systems. Every build integrates directly into your existing APIs, databases, and operational dashboards.",
    highlight: "Custom Tool Calling & Internal Copilots",
  },
  {
    id: "bootcamps",
    category: "Bootcamps",
    q: "Do you run private bootcamps for engineering and ops teams?",
    a: "Yes. Alongside custom system builds, we lead intensive 3-to-5 day hands-on team bootcamps using your organization's actual workflows, schemas, and governance rules. Your engineers and product operators leave with working repositories and deployable agent pipelines.",
    highlight: "100% Shipped Workflows in Private Sandboxes",
  },
  {
    id: "architecture",
    category: "Architecture",
    q: "Do you train foundation models from scratch?",
    a: "Rarely needed. We pair frontier reasoning models (Anthropic Claude, OpenAI, Gemini) and open-weights models (Llama, DeepSeek) with high-precision hybrid retrieval (RAG), structured tool calling, deterministic validation rules, and rigorous automated evaluation harnesses.",
    highlight: "Frontier + Open-Weights Model Routing",
  },
  {
    id: "timeline",
    category: "Timeline",
    q: "How long does a typical Labs engagement take?",
    a: "Discovery and architectural mapping takes 1 to 2 weeks. A production-ready slice with evaluation benchmarks typically ships in 4 to 6 weeks. Team bootcamps run across 3 to 5 intensive days with 30 days of follow-up office hours.",
    highlight: "Production Slices in 4 to 6 Weeks",
  },
  {
    id: "security",
    category: "Security",
    q: "Can you clear enterprise security and data privacy reviews?",
    a: "Yes. We document zero-retention model endpoints, role-based access control (RBAC), private VPC sandboxes, and audit trails before touching any sensitive production records. Your proprietary training and customer data is never used for third-party model retraining.",
    highlight: "Zero Data Retention & VPC Isolation",
  },
  {
    id: "start",
    category: "Solutions",
    q: "How do we start an engagement?",
    a: "Click Work with Labs below to schedule a 30-minute live architecture demo or request a tailored bootcamp syllabus. We will review your target workflow, assess data readiness, and provide a clear timeline and scoping proposal within 48 hours.",
    highlight: "48-Hour Scoping & Architecture Review",
  },
] as const;

const CATEGORIES = ["All", "Solutions", "Security", "Bootcamps", "Architecture", "Timeline"] as const;
type CategoryFilter = (typeof CATEGORIES)[number];

export function LabsFAQ() {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("All");
  const [openIds, setOpenIds] = useState<Set<string>>(new Set(["solutions", "security"]));
  const reduceMotion = usePrefersReducedMotion();

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const filteredItems =
    activeCategory === "All"
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left Sticky Column */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
          <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#F29A6B] uppercase">
            FAQ · Transparency
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#FFF5EB] sm:text-5xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-4 text-base font-medium leading-relaxed text-[#EACDC2]">
            Everything product teams, engineering leaders, and operations executives ask before building with GenValue Labs.
          </p>

          {/* Category Filter Pills */}
          <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="FAQ categories">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all duration-300",
                    active
                      ? "bg-[#FFF5EB] text-[#1A1423] shadow-md"
                      : "border border-[#FFF5EB]/15 bg-[#181818]/60 text-[#EACDC2] hover:border-[#FFF5EB]/35 hover:text-[#FFF5EB]",
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Quick Help Card */}
          <div className="mt-10 rounded-2xl border border-[#FFF5EB]/12 bg-[#0a0810]/80 p-6 shadow-[0_16px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F29A6B]/15 text-[#F29A6B]">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </span>
              <p className="text-sm font-semibold text-[#FFF5EB]">Have a custom architecture question?</p>
            </div>
            <p className="mt-2.5 text-xs font-medium leading-relaxed text-[#EACDC2]/80">
              Speak directly with a Labs engineer about your data schemas, security boundaries, and evaluation targets.
            </p>
            <Link
              href="#inquire"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F29A6B] transition-colors hover:text-[#FFF5EB]"
            >
              Book an architecture walkthrough →
            </Link>
          </div>
        </div>

        {/* Right Interactive Accordion Column */}
        <div className="lg:col-span-7">
          <div className="flex flex-col gap-4">
            {filteredItems.map((item, index) => {
              const isOpen = openIds.has(item.id);
              const numStr = String(index + 1).padStart(2, "0");

              return (
                <div
                  key={item.id}
                  className={cn(
                    "rounded-2xl border transition-all duration-300 backdrop-blur-xl overflow-hidden",
                    isOpen
                      ? "border-[#F29A6B]/35 bg-[#14121a]/95 shadow-[0_16px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(242,154,107,0.15)]"
                      : "border-[#FFF5EB]/10 bg-[#0a0810]/75 hover:border-[#FFF5EB]/25 hover:bg-[#121118]/80",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-start justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F29A6B]"
                  >
                    <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
                      <span className="mt-0.5 font-mono text-xs font-bold text-[#F29A6B]/90 shrink-0">
                        {numStr}
                      </span>
                      <div className="min-w-0">
                        <span className="inline-block rounded-md border border-[#FFF5EB]/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#EACDC2] uppercase mb-1.5">
                          {item.category}
                        </span>
                        <h3 className="text-base font-semibold text-[#FFF5EB] sm:text-lg leading-snug">
                          {item.q}
                        </h3>
                      </div>
                    </div>

                    {/* Animated Chevron / Plus Indicator */}
                    <div
                      className={cn(
                        "mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-all duration-300",
                        isOpen
                          ? "border-[#F29A6B]/40 bg-[#F29A6B]/15 text-[#F29A6B] rotate-45"
                          : "border-[#FFF5EB]/15 bg-white/[0.04] text-[#EACDC2] hover:text-[#FFF5EB]",
                      )}
                      aria-hidden="true"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key={`content-${item.id}`}
                        initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[#FFF5EB]/10 px-5 pb-6 pt-4 sm:px-6 sm:pb-6">
                          <p className="text-sm font-medium leading-relaxed text-[#EACDC2] sm:text-base">
                            {item.a}
                          </p>

                          {item.highlight && (
                            <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#F29A6B]/20 bg-[#F29A6B]/[0.06] px-3.5 py-2">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#F29A6B]" />
                              <span className="font-mono text-xs font-semibold text-[#FFF5EB]">
                                Key Architecture: {item.highlight}
                              </span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
