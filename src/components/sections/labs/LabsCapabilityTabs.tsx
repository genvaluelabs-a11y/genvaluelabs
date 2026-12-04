"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { AsciiArtTerrain } from "@/components/ui/AsciiArtTerrain";
import { cn } from "@/lib/utils";

interface CapabilityItem {
  readonly id: string;
  readonly tabNumber: string;
  readonly tabTitle: string;
  readonly category: string;
  readonly title: string;
  readonly body: string;
  readonly bullets: readonly string[];
}

const CAPABILITIES: readonly CapabilityItem[] = [
  {
    id: "copilot",
    tabNumber: "01",
    tabTitle: "Internal copilots",
    category: "Internal copilots",
    title: "Give teams answers without opening five tabs",
    body: "We connect your handbook, tickets, and internal tools so staff get sourced replies with clear escalation paths.",
    bullets: ["Role aware access", "Citation backed answers", "Human review queues"],
  },
  {
    id: "documents",
    tabNumber: "02",
    tabTitle: "Document intelligence",
    category: "Document intelligence",
    title: "Turn static files into structured decisions",
    body: "Extraction, classification, and routing for contracts, forms, and operations PDFs at the volume you actually receive.",
    bullets: ["Template aware parsing", "Exception routing", "Audit friendly logs"],
  },
  {
    id: "customer",
    tabNumber: "03",
    tabTitle: "Customer workflows",
    category: "Customer workflows",
    title: "Resolve repetitive requests before they hit a inbox",
    body: "Triage, draft, and policy check customer messages while keeping your brand voice and escalation rules intact.",
    bullets: ["Policy guardrails", "CRM handoff", "Quality sampling"],
  },
  {
    id: "automation",
    tabNumber: "04",
    tabTitle: "Ops automation",
    category: "Ops automation",
    title: "Chain model steps into dependable runbooks",
    body: "Scheduled or event driven flows that call APIs, update records, and notify owners when something needs a person.",
    bullets: ["Idempotent steps", "Retries and alerts", "Owner dashboards"],
  },
] as const;

const AUTO_ROTATE_INTERVAL = 5500; // 5.5 seconds per tab

export function LabsCapabilityTabs() {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const reduceMotion = usePrefersReducedMotion();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const activeCapability = CAPABILITIES[selectedIndex] ?? CAPABILITIES[0];

  const handleNextTab = useCallback(() => {
    setSelectedIndex((prev) => (prev + 1) % CAPABILITIES.length);
  }, []);

  // Automatic tab rotation with pause on hover
  useEffect(() => {
    if (isPaused || reduceMotion) return;

    timerRef.current = setTimeout(() => {
      handleNextTab();
    }, AUTO_ROTATE_INTERVAL);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [selectedIndex, isPaused, reduceMotion, handleNextTab]);

  return (
    <div
      className="w-full text-left"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Horizontal Numbered Tab Bar with Active Underline and Auto-Progress */}
      <div className="flex overflow-x-auto border-b border-white/10 [scrollbar-width:none] sm:grid sm:grid-cols-2 lg:grid-cols-4">
        {CAPABILITIES.map((item, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedIndex(idx);
              }}
              className={cn(
                "relative flex shrink-0 items-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-medium transition-colors duration-200 text-left border-r border-white/10 last:border-r-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#F29A6B]",
                isSelected
                  ? "text-[#FFF5EB] font-semibold"
                  : "text-[#EACDC2]/60 hover:text-[#FFF5EB] hover:bg-white/[0.02]",
              )}
              aria-selected={isSelected}
              role="tab"
            >
              <span className="font-mono text-[11px] text-[#F29A6B]/80 font-bold">
                {item.tabNumber}
              </span>
              <span className="whitespace-nowrap sm:truncate">{item.tabTitle}</span>

              {/* Active Tab Underline Indicator with Progress Fill */}
              {isSelected && (
                <div className="absolute bottom-0 inset-x-0 h-[2px] bg-white/20">
                  <motion.div
                    key={`progress-${selectedIndex}`}
                    initial={{ width: "0%" }}
                    animate={{ width: isPaused ? "100%" : "100%" }}
                    transition={{
                      duration: isPaused ? 0.3 : AUTO_ROTATE_INTERVAL / 1000,
                      ease: "linear",
                    }}
                    className="h-full bg-[#FFF5EB] shadow-[0_0_12px_rgba(255,245,235,0.9)]"
                  />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Walkthrough Screen Canvas with ASCII Art Background */}
      <div className="relative mt-6 overflow-hidden rounded-2xl border border-white/15 bg-[#090d0b] shadow-[0_30px_90px_rgba(0,0,0,0.85)]">
        {/* Dynamic Living ASCII Art Terrain Background */}
        <div className="relative min-h-[480px] sm:min-h-[520px] md:min-h-[560px] w-full overflow-hidden flex items-center justify-center p-4 sm:p-6 md:p-8">
          <AsciiArtTerrain className="absolute inset-0 h-full w-full" />

          {/* Vignette Gradients for Natural Screen Depth */}
          <div
            className="pointer-events-none absolute inset-0 opacity-75"
            style={{
              background:
                "radial-gradient(ellipse at 50% 50%, transparent 30%, rgba(9, 13, 11, 0.75) 75%, #090d0b 100%)",
            }}
            aria-hidden="true"
          />

          {/* Top Subtle Screen Horizon Glare */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#090d0b]/80 to-transparent"
            aria-hidden="true"
          />

          {/* Center Floating Glass Monitor Dashboard Widget — Changes per Tab */}
          <div className="relative z-10 w-full max-w-[580px]">
            <AnimatePresence mode="wait">
              {selectedIndex === 0 && <InternalCopilotWidget key="copilot-widget" />}
              {selectedIndex === 1 && <DocumentIntelligenceWidget key="doc-widget" />}
              {selectedIndex === 2 && <CustomerWorkflowWidget key="customer-widget" />}
              {selectedIndex === 3 && <OpsAutomationWidget key="ops-widget" />}
            </AnimatePresence>
          </div>
        </div>

        {/* Portraying the Website's Existing Content Underneath the Monitor Canvas */}
        <div className="border-t border-white/10 bg-[#0c0d12]/95 p-6 sm:p-8 text-left">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl">
              <span className="font-mono text-xs font-semibold tracking-wider text-[#F29A6B] uppercase">
                {activeCapability.category}
              </span>
              <h3 className="mt-1 text-xl sm:text-2xl font-semibold text-[#FFF5EB]">
                {activeCapability.title}
              </h3>
              <p className="mt-2 text-sm sm:text-base font-medium leading-relaxed text-[#EACDC2]">
                {activeCapability.body}
              </p>
            </div>

            {/* Bullets Pills from Existing Website */}
            <div className="flex flex-wrap gap-2 lg:max-w-md lg:justify-end">
              {activeCapability.bullets.map((bullet) => (
                <span
                  key={bullet}
                  className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 font-mono text-xs font-medium text-[#FFF5EB]"
                >
                  {bullet}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// TAB 01: Internal Copilots Screen Widget
// Related to: "Give teams answers without opening five tabs"
// -----------------------------------------------------------------------------
function InternalCopilotWidget() {
  const reduceMotion = usePrefersReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -16, scale: 0.98 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-2xl border border-white/15 bg-[#12131A]/92 p-4 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.15)] backdrop-blur-2xl text-left"
    >
      {/* Floating Alert Pill in Top-Right Corner */}
      <div className="absolute -top-3.5 right-4 sm:right-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/20 px-3 py-1 font-mono text-[11px] font-bold text-[#10B981] shadow-lg backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse" />
          RBAC POLICY ENFORCED
        </span>
      </div>

      {/* Header */}
      <div className="mb-4">
        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
          Internal Copilot Runtime
        </h3>
        <p className="mt-0.5 font-mono text-xs text-white/50">
          Staff Query Hub · Slack & Notion Ingest
        </p>
      </div>

      {/* Staff Query & Retrieval Inspection Box */}
      <div className="rounded-xl border border-white/10 bg-black/40 p-3 sm:p-3.5 mb-3.5">
        <div className="flex items-center gap-2 mb-2 font-mono text-[11px] text-[#F29A6B]">
          <span>💬 STAFF INQUIRY</span>
          <span className="text-white/30">·</span>
          <span className="text-white/50">Engineering & Support Hub</span>
        </div>
        <p className="text-xs sm:text-sm text-white/95 font-medium leading-relaxed">
          &quot;What is our SLA escalation policy for tier-1 refund requests over $4,000?&quot;
        </p>
      </div>

      {/* Live Grounded Sourced Answer */}
      <div className="rounded-xl border border-[#10B981]/20 bg-[#10B981]/[0.04] p-3 sm:p-3.5 mb-3.5">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="font-mono text-[10px] font-bold text-[#10B981] uppercase tracking-wider">
            Verified Sourced Answer (No Tab Swapping)
          </span>
          <span className="font-mono text-[10px] text-white/40">1.8s resolution</span>
        </div>
        <p className="text-xs text-white/90 leading-relaxed">
          Refund requests exceeding 24h SLA are auto-approved up to <strong>$5,000</strong> without VP sign-off.
          Audit trail automatically synchronized to Jira & S3.
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2 text-[10px] font-mono">
          <span className="rounded bg-white/10 px-2 py-0.5 text-white/80">
            📖 Ops Handbook §4.2
          </span>
          <span className="rounded bg-white/10 px-2 py-0.5 text-white/80">
            📑 Master Service Agreement v3
          </span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3 font-mono text-left">
        <div>
          <span className="text-[10px] text-white/50 block">Active Staff</span>
          <span className="text-base sm:text-lg font-bold text-white">3,842</span>
          <span className="block text-[11px] text-[#10B981] sm:ml-1.5 sm:inline">↑ 14%</span>
        </div>
        <div>
          <span className="text-[10px] text-white/50 block">Tab Swaps</span>
          <span className="text-base sm:text-lg font-bold text-white">-82%</span>
          <span className="block text-[11px] text-[#10B981] sm:ml-1.5 sm:inline">↓ 4.8x</span>
        </div>
        <div>
          <span className="text-[10px] text-white/50 block">Resolution</span>
          <span className="text-base sm:text-lg font-bold text-white">1.8s</span>
          <span className="block text-[11px] text-[#10B981] sm:ml-1.5 sm:inline">↓ 340ms</span>
        </div>
      </div>
    </motion.div>
  );
}

// -----------------------------------------------------------------------------
// TAB 02: Document Intelligence Screen Widget
// Related to: "Turn static files into structured decisions"
// -----------------------------------------------------------------------------
function DocumentIntelligenceWidget() {
  const reduceMotion = usePrefersReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -16, scale: 0.98 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-2xl border border-white/15 bg-[#12131A]/92 p-4 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.15)] backdrop-blur-2xl text-left"
    >
      {/* Floating Alert Pill in Top-Right Corner */}
      <div className="absolute -top-3.5 right-4 sm:right-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#60A5FA]/40 bg-[#60A5FA]/20 px-3 py-1 font-mono text-[11px] font-bold text-[#60A5FA] shadow-lg backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#60A5FA] animate-pulse" />
          42-PAGE MSA PARSED
        </span>
      </div>

      {/* Header */}
      <div className="mb-4">
        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
          Document Intelligence Pipeline
        </h3>
        <p className="mt-0.5 font-mono text-xs text-white/50">
          Template-Aware Extraction · Schema Validated
        </p>
      </div>

      {/* Active File Ingest Bar */}
      <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 mb-3.5 text-xs font-mono">
        <div className="flex items-center gap-2 truncate">
          <span className="text-[#60A5FA]">📄</span>
          <span className="text-white/90 truncate">Enterprise_MSA_Master_Agreement_2026.pdf</span>
        </div>
        <span className="text-[#10B981] font-semibold shrink-0">99.6% Match</span>
      </div>

      {/* Extracted Structured Key-Value Fields */}
      <div className="rounded-xl border border-white/10 bg-black/30 p-3 mb-3.5 font-mono text-xs">
        <div className="flex items-center justify-between text-[10px] text-[#F29A6B] font-bold mb-2">
          <span>EXTRACTED ZOD SCHEMA FIELDS</span>
          <span className="text-white/40">38 fields verified</span>
        </div>
        <div className="grid grid-cols-1 gap-2 text-[11px] min-[400px]:grid-cols-2 [&_span]:break-words">
          <div className="rounded bg-white/[0.03] p-1.5">
            <span className="text-white/50 block">governing_law:</span>
            <span className="text-white font-medium">&quot;State of Delaware&quot;</span>
          </div>
          <div className="rounded bg-white/[0.03] p-1.5">
            <span className="text-white/50 block">liability_cap:</span>
            <span className="text-white font-medium">&quot;$10,000,000 USD&quot;</span>
          </div>
          <div className="rounded bg-white/[0.03] p-1.5">
            <span className="text-white/50 block">notice_period:</span>
            <span className="text-white font-medium">&quot;60 Days Written&quot;</span>
          </div>
          <div className="rounded bg-white/[0.03] p-1.5">
            <span className="text-white/50 block">zero_retention_purged:</span>
            <span className="text-[#10B981] font-medium">true ✓</span>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3 font-mono text-left">
        <div>
          <span className="text-[10px] text-white/50 block">Docs / hr</span>
          <span className="text-base sm:text-lg font-bold text-white">8,920</span>
          <span className="block text-[11px] text-[#10B981] sm:ml-1.5 sm:inline">↑ 22%</span>
        </div>
        <div>
          <span className="text-[10px] text-white/50 block">Accuracy</span>
          <span className="text-base sm:text-lg font-bold text-white">99.6%</span>
          <span className="block text-[11px] text-[#10B981] sm:ml-1.5 sm:inline">↑ 0.4%</span>
        </div>
        <div>
          <span className="text-[10px] text-white/50 block">Parse Latency</span>
          <span className="text-base sm:text-lg font-bold text-white">94ms</span>
          <span className="block text-[11px] text-[#10B981] sm:ml-1.5 sm:inline">↓ 12ms</span>
        </div>
      </div>
    </motion.div>
  );
}

// -----------------------------------------------------------------------------
// TAB 03: Customer Workflows Screen Widget
// Related to: "Resolve repetitive requests before they hit a inbox"
// -----------------------------------------------------------------------------
function CustomerWorkflowWidget() {
  const reduceMotion = usePrefersReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -16, scale: 0.98 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-2xl border border-white/15 bg-[#12131A]/92 p-4 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.15)] backdrop-blur-2xl text-left"
    >
      {/* Floating Alert Pill in Top-Right Corner */}
      <div className="absolute -top-3.5 right-4 sm:right-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/20 px-3 py-1 font-mono text-[11px] font-bold text-[#F59E0B] shadow-lg backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
          AUTO-RESOLVED · 1.2s
        </span>
      </div>

      {/* Header */}
      <div className="mb-4">
        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
          Customer Workflow Engine
        </h3>
        <p className="mt-0.5 font-mono text-xs text-white/50">
          Inbound Triage & Policy Checked Dispatch
        </p>
      </div>

      {/* Customer Inbound Message Ticket */}
      <div className="rounded-xl border border-white/10 bg-black/40 p-3 sm:p-3.5 mb-3.5 text-xs">
        <div className="flex items-center justify-between text-[11px] font-mono text-white/50 mb-1">
          <span>Sarah Jenkins (Tier-1 Account)</span>
          <span className="text-[#10B981]">Zendesk / Intercom</span>
        </div>
        <p className="text-white/95 font-medium leading-relaxed">
          &quot;We were double billed for 50 seats on our monthly invoice #8841. Can this be refunded?&quot;
        </p>
      </div>

      {/* Policy Checked Automated Action */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 mb-3.5 text-xs font-mono">
        <div className="flex items-center justify-between text-[10px] text-[#F29A6B] font-bold mb-1.5">
          <span>DISPATCHED ACTION</span>
          <span className="text-[#10B981]">Policy Check Passed ✓</span>
        </div>
        <p className="text-white/80 text-[11px] leading-relaxed">
          stripe.refunds.create({`{ charge: 'ch_881', amount: 4200.00 }`}) — Auto-credited to card.
          CRM status updated to Closed (Resolved).
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3 font-mono text-left">
        <div>
          <span className="text-[10px] text-white/50 block">Inbound Volume</span>
          <span className="text-base sm:text-lg font-bold text-white">24.1K</span>
          <span className="block text-[11px] text-[#10B981] sm:ml-1.5 sm:inline">↑ 18%</span>
        </div>
        <div>
          <span className="text-[10px] text-white/50 block">Deflection</span>
          <span className="text-base sm:text-lg font-bold text-white">84.2%</span>
          <span className="block text-[11px] text-[#10B981] sm:ml-1.5 sm:inline">↑ 6.5%</span>
        </div>
        <div>
          <span className="text-[10px] text-white/50 block">SLA Response</span>
          <span className="text-base sm:text-lg font-bold text-white">1.2s</span>
          <span className="block text-[11px] text-[#10B981] sm:ml-1.5 sm:inline">↓ 40%</span>
        </div>
      </div>
    </motion.div>
  );
}

// -----------------------------------------------------------------------------
// TAB 04: Ops Automation Screen Widget
// Related to: "Chain model steps into dependable runbooks" (Matches reference image!)
// -----------------------------------------------------------------------------
function OpsAutomationWidget() {
  const reduceMotion = usePrefersReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -16, scale: 0.98 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-2xl border border-white/15 bg-[#12131A]/92 p-4 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.15)] backdrop-blur-2xl text-left"
    >
      {/* Floating Alert Pill in Top-Right Corner (Exact match to reference image) */}
      <div className="absolute -top-3.5 right-4 sm:right-6">
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#EF4444] px-3 py-1 font-mono text-[10px] font-bold text-white shadow-lg shadow-[#EF4444]/40 animate-pulse sm:text-[11px]">
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          ALERT<span className="hidden min-[400px]:inline"> High latency detected</span>
        </span>
      </div>

      {/* Monitor Card Header */}
      <div className="mb-4 pt-2 sm:pt-0">
        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
          System Monitor
        </h3>
        <p className="mt-0.5 font-mono text-xs text-white/50">
          Last updated 2s ago
        </p>
      </div>

      {/* 3-Column Telemetry Metrics Row (Exact match to reference image) */}
      <div className="grid grid-cols-3 gap-2 border-y border-white/10 py-3.5 my-3.5 font-mono">
        <div>
          <span className="text-[11px] text-white/50 block">API Calls</span>
          <div className="mt-1 flex flex-col items-start sm:flex-row sm:items-baseline sm:gap-1.5">
            <span className="text-lg sm:text-xl font-bold text-white">12.4K</span>
            <span className="text-xs font-semibold text-[#10B981]">↑ 8.2%</span>
          </div>
        </div>
        <div>
          <span className="text-[11px] text-white/50 block">Errors</span>
          <div className="mt-1 flex flex-col items-start sm:flex-row sm:items-baseline sm:gap-1.5">
            <span className="text-lg sm:text-xl font-bold text-white">23</span>
            <span className="text-xs font-semibold text-white/90">↑ 12%</span>
          </div>
        </div>
        <div>
          <span className="text-[11px] text-white/50 block">Latency</span>
          <div className="mt-1 flex flex-col items-start sm:flex-row sm:items-baseline sm:gap-1.5">
            <span className="text-lg sm:text-xl font-bold text-white">142ms</span>
            <span className="text-xs font-semibold text-[#10B981]">↓ 4%</span>
          </div>
        </div>
      </div>

      {/* Animated Glowing Sparkline Graph */}
      <div className="my-3 h-10 w-full">
        <svg className="h-full w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 24">
          <defs>
            <linearGradient id="ops-sparkline-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path
            d="M 0,18 L 10,14 L 20,19 L 30,16 L 40,9 L 50,12 L 60,8 L 70,14 L 80,6 L 90,11 L 100,5 L 100,24 L 0,24 Z"
            fill="url(#ops-sparkline-grad)"
          />
          <path
            d="M 0,18 L 10,14 L 20,19 L 30,16 L 40,9 L 50,12 L 60,8 L 70,14 L 80,6 L 90,11 L 100,5"
            fill="none"
            stroke="#10B981"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="filter drop-shadow-[0_0_6px_rgba(16,185,129,0.7)]"
          />
        </svg>
      </div>

      {/* RECENT ALERTS Section (Exact match to reference image) */}
      <div className="mt-4 text-left">
        <h4 className="font-mono text-[10px] font-bold tracking-wider text-white/50 uppercase mb-2">
          Recent Alerts
        </h4>
        <div className="flex flex-col gap-2 font-mono">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-white/[0.02] px-2.5 py-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="rounded bg-[#EF4444]/20 border border-[#EF4444]/40 px-1.5 py-0.5 text-[9px] font-bold text-[#EF4444]">
                HIGH
              </span>
              <span className="text-xs font-medium text-white/90 truncate font-sans">
                Database connection timeout
              </span>
            </div>
            <span className="text-[10px] text-white/40 shrink-0">2m ago</span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-white/[0.02] px-2.5 py-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="rounded bg-[#F59E0B]/20 border border-[#F59E0B]/40 px-1.5 py-0.5 text-[9px] font-bold text-[#F59E0B]">
                MEDIUM
              </span>
              <span className="text-xs font-medium text-white/90 truncate font-sans">
                API rate limit at 85%
              </span>
            </div>
            <span className="text-[10px] text-white/40 shrink-0">8m ago</span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-white/[0.02] px-2.5 py-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="rounded bg-[#10B981]/20 border border-[#10B981]/40 px-1.5 py-0.5 text-[9px] font-bold text-[#10B981]">
                LOW
              </span>
              <span className="text-xs font-medium text-white/90 truncate font-sans">
                Scheduled backup completed
              </span>
            </div>
            <span className="text-[10px] text-white/40 shrink-0">1h ago</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
