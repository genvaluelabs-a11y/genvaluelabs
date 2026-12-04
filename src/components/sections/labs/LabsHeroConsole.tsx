"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/utils";
import { LABS_MASCOTS } from "@/lib/constants";
import { CursorArrow } from "@/components/sections/labs/LabsFloatingCompanion";

type AgentId = "nova" | "forge" | "sentry";

interface Scenario {
  readonly id: string;
  readonly from: string;
  readonly tab: string;
  readonly request: string;
  readonly models: readonly string[];
  readonly pick: number;
  readonly nodes: readonly string[];
  readonly checks: readonly string[];
  readonly result: string;
  readonly latency: string;
  readonly actions: Readonly<Record<AgentId, string>>;
}

const SCENARIOS: readonly Scenario[] = [
  {
    id: "support",
    from: "Support inbox",
    tab: "Support",
    request: "“I was charged twice this month — can I get a refund?”",
    models: ["Claude", "GPT-4o", "Llama"],
    pick: 0,
    nodes: ["Read ticket", "Find contract", "Draft refund"],
    checks: ["Personal data hidden", "Under refund limit"],
    result: "Refund approved and customer replied",
    latency: "1.4s",
    actions: {
      nova: "Claude reasons best over policy text",
      forge: "Wiring ticket → contract → refund",
      sentry: "Refund is under the $5k limit ✓",
    },
  },
  {
    id: "contracts",
    from: "Legal team",
    tab: "Legal",
    request: "“Pull the key terms out of this 42-page vendor contract.”",
    models: ["Gemini", "GPT-4o", "DeepSeek"],
    pick: 1,
    nodes: ["Scan PDF", "Extract terms", "Sync to ERP"],
    checks: ["Fields match schema", "File deleted after use"],
    result: "38 contract fields synced to the ERP",
    latency: "2.1s",
    actions: {
      nova: "GPT-4o reads scanned pages well",
      forge: "Building a PDF → ERP pipeline",
      sentry: "No copy of the file is kept ✓",
    },
  },
  {
    id: "revenue",
    from: "Product analytics",
    tab: "Analytics",
    request: "“Which accounts are about to outgrow their plan?”",
    models: ["DeepSeek", "Claude", "Mistral"],
    pick: 0,
    nodes: ["Watch usage", "Score account", "Brief sales"],
    checks: ["No duplicate alerts", "Owner verified"],
    result: "Sales team alerted: +$40k expansion",
    latency: "0.9s",
    actions: {
      nova: "DeepSeek: fast and cheap for scoring",
      forge: "Connecting usage data to Slack",
      sentry: "Not alerted in the last 7 days ✓",
    },
  },
];

const STEP_MS = 2200;
const STEPS = 5;
const CURSOR_LABEL_SPACE = 215;
const ACTIVE_AGENT: readonly (AgentId | null)[] = [null, "nova", "forge", "sentry", null];

const PARK: Readonly<Record<AgentId, { x: number; y: number }>> = {
  nova: { x: 0.46, y: 0.8 },
  forge: { x: 0.62, y: 0.85 },
  sentry: { x: 0.78, y: 0.8 },
};

const AGENTS = LABS_MASCOTS.characters.map((c) => ({
  id: c.id as AgentId,
  label: c.label,
  accent: c.accent,
}));

const LANES: readonly { agent: AgentId; title: string }[] = [
  { agent: "nova", title: "Discover · pick the right AI" },
  { agent: "forge", title: "Build · wire the workflow" },
  { agent: "sentry", title: "Protect · check before it ships" },
];

interface Point {
  x: number;
  y: number;
}

export function LabsHeroConsole() {
  const reduceMotion = usePrefersReducedMotion();
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [step, setStep] = useState(reduceMotion ? STEPS - 1 : 0);
  const [paused, setPaused] = useState(false);
  const [positions, setPositions] = useState<Record<AgentId, Point> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const targetRefs = useRef<Partial<Record<AgentId, HTMLElement | null>>>({});

  const scenario = SCENARIOS[scenarioIndex];
  const activeAgent = reduceMotion ? null : ACTIVE_AGENT[step];

  useEffect(() => {
    if (reduceMotion || paused) return;
    const id = window.setTimeout(() => {
      if (step + 1 >= STEPS) {
        setStep(0);
        setScenarioIndex((i) => (i + 1) % SCENARIOS.length);
      } else {
        setStep(step + 1);
      }
    }, STEP_MS);
    return () => window.clearTimeout(id);
  }, [step, paused, reduceMotion]);

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const box = container.getBoundingClientRect();
    const next = {} as Record<AgentId, Point>;
    for (const { id } of AGENTS) {
      const target = targetRefs.current[id];
      if (id === activeAgent && target) {
        const t = target.getBoundingClientRect();
        next[id] = {
          x: Math.max(8, Math.min(t.left - box.left + t.width * 0.55, box.width - CURSOR_LABEL_SPACE)),
          y: t.top - box.top + t.height * 0.55,
        };
      } else {
        next[id] = { x: PARK[id].x * box.width, y: PARK[id].y * box.height };
      }
    }
    setPositions(next);
  }, [activeAgent]);

  useLayoutEffect(() => {
    measure();
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [measure, scenarioIndex]);

  const selectScenario = (i: number) => {
    setScenarioIndex(i);
    setStep(reduceMotion ? STEPS - 1 : 0);
  };

  return (
    <div
      className="relative mx-auto w-full max-w-5xl text-left"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <div
        className="pointer-events-none absolute -inset-1 rounded-3xl bg-gradient-to-b from-[#F29A6B]/20 via-[#12266E]/25 to-transparent opacity-60 blur-2xl"
        aria-hidden="true"
      />

      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-2xl border border-[#FFF5EB]/15 bg-[#08090D]/95 shadow-[0_24px_70px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,245,235,0.15)] backdrop-blur-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FFF5EB]/10 bg-[#0e0f15]/90 px-4 py-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-3 w-3 shrink-0 rounded-full bg-[#EF4444]" />
            <span className="h-3 w-3 shrink-0 rounded-full bg-[#F59E0B]" />
            <span className="h-3 w-3 shrink-0 rounded-full bg-[#10B981]" />
            <span className="ml-2 truncate font-mono text-xs font-semibold text-[#EACDC2]/80">
              GenValue Labs · AI Solutions
            </span>
          </div>
          <div className="flex w-full items-center gap-1 overflow-x-auto rounded-lg border border-[#FFF5EB]/10 bg-black/40 p-0.5 font-mono text-[10px] sm:w-auto sm:text-[11px]">
            {SCENARIOS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => selectScenario(i)}
                aria-label={`Show the ${s.from} example`}
                aria-pressed={i === scenarioIndex}
                className={cn(
                  "flex-1 cursor-pointer whitespace-nowrap rounded-md px-2 py-1 font-semibold transition sm:flex-none sm:px-2.5",
                  i === scenarioIndex ? "bg-[#FFF5EB] text-[#1A1423]" : "text-[#EACDC2] hover:text-[#FFF5EB]",
                )}
              >
                {s.tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 p-4 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={scenario.id}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="rounded-xl border border-[#FFF5EB]/10 bg-white/[0.03] px-4 py-3"
            >
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#F29A6B]">
                Incoming · {scenario.from}
              </p>
              <p className="mt-1 text-sm font-medium text-[#FFF5EB] sm:text-base">{scenario.request}</p>
            </motion.div>
          </AnimatePresence>

          <div className="grid gap-3 md:grid-cols-3">
            {LANES.map((lane, laneIndex) => {
              const agent = AGENTS.find((a) => a.id === lane.agent);
              const reached = step >= laneIndex + 1;
              const working = activeAgent === lane.agent;
              return (
                <div
                  key={lane.agent}
                  className={cn(
                    "flex flex-col gap-3 rounded-xl md:min-h-[150px] border p-3 transition-colors duration-500",
                    working ? "bg-white/[0.05]" : "border-[#FFF5EB]/8 bg-white/[0.02]",
                  )}
                  style={working ? { borderColor: `${agent?.accent}66` } : undefined}
                >
                  <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#EACDC2]/80">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: agent?.accent }} />
                    {lane.title}
                  </p>

                  {lane.agent === "nova" && (
                    <div className="flex flex-wrap gap-2">
                      {scenario.models.map((model, i) => {
                        const picked = reached && i === scenario.pick;
                        return (
                          <span
                            key={model}
                            ref={i === scenario.pick ? (el) => { targetRefs.current.nova = el; } : undefined}
                            className={cn(
                              "rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-all duration-500",
                              picked
                                ? "border-[#60A5FA] bg-[#60A5FA]/15 text-[#FFF5EB]"
                                : reached
                                  ? "border-[#FFF5EB]/5 text-[#EACDC2]/35 line-through"
                                  : "border-[#FFF5EB]/10 text-[#EACDC2]/80",
                            )}
                          >
                            {model}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {lane.agent === "forge" && (
                    <div className="flex flex-col gap-1.5" ref={(el) => { targetRefs.current.forge = el; }}>
                      {scenario.nodes.map((node, i) => (
                        <motion.div
                          key={`${scenario.id}-${node}`}
                          initial={false}
                          animate={{ opacity: reached ? 1 : 0.25, x: reached || reduceMotion ? 0 : -6 }}
                          transition={{ duration: 0.35, delay: reached && !reduceMotion ? i * 0.3 : 0 }}
                          className="flex items-center gap-2 text-xs text-[#FFF5EB]"
                        >
                          <span className="rounded-md border border-[#F29A6B]/40 bg-[#F29A6B]/10 px-2 py-1 font-mono">
                            {node}
                          </span>
                          {i < scenario.nodes.length - 1 && <span className="text-[#F29A6B]/60">→</span>}
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {lane.agent === "sentry" && (
                    <ul className="flex flex-col gap-1.5" ref={(el) => { targetRefs.current.sentry = el; }}>
                      {scenario.checks.map((check, i) => (
                        <motion.li
                          key={`${scenario.id}-${check}`}
                          initial={false}
                          animate={{ opacity: reached ? 1 : 0.35 }}
                          transition={{ duration: 0.3, delay: reached && !reduceMotion ? i * 0.35 : 0 }}
                          className="flex items-center gap-2 text-xs text-[#FFF5EB]"
                        >
                          <span
                            className={cn(
                              "grid h-4 w-4 place-items-center rounded-full border text-[9px] transition-colors duration-300",
                              reached ? "border-[#10B981] bg-[#10B981] text-[#08090D]" : "border-[#FFF5EB]/20 text-transparent",
                            )}
                            aria-hidden="true"
                          >
                            ✓
                          </span>
                          {check}
                        </motion.li>
                      ))}
                    </ul>
                  )}
                  </div>
              );
            })}
          </div>

          <div
                    className={cn(
              "flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 font-mono text-xs transition-all duration-500",
              step >= STEPS - 1
                ? "border-[#10B981]/40 bg-[#10B981]/10 text-[#FFF5EB]"
                : "border-[#FFF5EB]/8 bg-white/[0.02] text-[#EACDC2]/50",
            )}
            aria-live="polite"
          >
            <span className="flex items-center gap-2">
              <span
                className={cn("h-1.5 w-1.5 rounded-full", step >= STEPS - 1 ? "bg-[#10B981]" : "bg-[#EACDC2]/40 animate-pulse")}
              />
              {step >= STEPS - 1 ? scenario.result : "Agents working…"}
            </span>
            {step >= STEPS - 1 && <span className="text-[#10B981]">done in {scenario.latency}</span>}
                </div>
              </div>

        {positions && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {AGENTS.map((agent) => {
              const p = positions[agent.id];
              const working = agent.id === activeAgent;
              return (
                <motion.div
                  key={agent.id}
                  className="absolute left-0 top-0 z-10 flex flex-col items-start"
                  initial={false}
                  animate={{ x: p.x, y: p.y, opacity: working ? 1 : 0 }}
                  transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 16 }}
                >
                  <CursorArrow color={agent.accent} />
                  <div
                    className="-mt-1 ml-3.5 w-max max-w-[min(190px,70vw)] rounded-lg rounded-tl-none px-2 py-1 text-[11px] leading-snug text-[#1A1423] shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
                    style={{ backgroundColor: agent.accent }}
                  >
                    <span className="block font-semibold">{agent.label}</span>
                    {scenario.actions[agent.id]}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
