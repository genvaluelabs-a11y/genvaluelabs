"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LabsMascotAnimation } from "@/components/layout/LabsMascots";
import { LABS_MASCOTS, type LabsMascot } from "@/lib/constants";

type CompanionId = LabsMascot["id"];

const TAP_REACTION_MS = 1400;
const TOUR_STEP_MS = 4600;
const TOUR_LABEL_WIDTH = 260;
const SCROLL_FALLBACK_MS = 1100;
const LABS_INTRO_TARGET = "main h1";

interface TourStep {
  title: string;
  text: string;
  target: string;
  index: number;
}

function findTarget(selector: string, index: number): Element | null {
  return document.querySelectorAll(selector)[index] ?? null;
}

export function CursorArrow({ color }: { color: string }) {
  return (
    <svg width="18" height="20" viewBox="0 0 18 20" fill="none" aria-hidden className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
      <path d="M1.5 1.5L16 10.2L9.2 11.6L5.8 18L1.5 1.5Z" fill={color} stroke="#09080D" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

interface MascotCursorTourProps {
  mascot: LabsMascot;
  reduceMotion: boolean;
  onDone: () => void;
}

function MascotCursorTour({ mascot, reduceMotion, onDone }: MascotCursorTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [steps] = useState<TourStep[]>(() => {
    const all: TourStep[] = [
      {
        title: `${mascot.label} · About GenValue Labs`,
        text: LABS_MASCOTS.intro,
        target: LABS_INTRO_TARGET,
        index: 0,
      },
      ...mascot.tour.map((stop) => ({
        title: `${mascot.label} · ${mascot.role}`,
        text: stop.text,
        target: stop.target,
        index: stop.index,
      })),
    ];
    const onPage = all.filter((s) => findTarget(s.target, s.index));
    return onPage.length > 0 ? onPage : all;
  });
  const [point, setPoint] = useState(() => ({
    x: window.innerWidth - 120,
    y: window.innerHeight - 220,
    width: window.innerWidth,
  }));

  const step = steps[stepIndex];

  useEffect(() => {
    const element = findTarget(step.target, step.index);
    if (!element) return;
    const r = element.getBoundingClientRect();
    const start = window.scrollY;
    const top = Math.max(0, start + r.top - Math.max(96, (window.innerHeight - Math.min(r.height, 320)) / 2));
    window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
    const fallback = window.setTimeout(() => {
      if (Math.abs(window.scrollY - start) < 4 && Math.abs(window.scrollY - top) > 40) {
        window.scrollTo({ top, behavior: "auto" });
      }
    }, SCROLL_FALLBACK_MS);
    return () => window.clearTimeout(fallback);
  }, [step, reduceMotion]);

  useEffect(() => {
    let frame = 0;
    const track = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const labelWidth = Math.min(TOUR_LABEL_WIDTH, vw - 48);
      let x = vw * 0.3;
      let y = vh * 0.35;
      const element = findTarget(step.target, step.index);
      if (element) {
        const r = element.getBoundingClientRect();
        x = r.left + Math.min(r.width * 0.5, 200);
        y = r.top + Math.min(r.height * 0.6, 120);
      }
      x = Math.max(12, Math.min(x, vw - labelWidth - 24));
      y = Math.max(72, Math.min(y, vh - 160));
      setPoint((p) =>
        Math.abs(p.x - x) < 1 && Math.abs(p.y - y) < 1 && p.width === vw ? p : { x, y, width: vw },
      );
      frame = requestAnimationFrame(track);
    };
    frame = requestAnimationFrame(track);
    return () => cancelAnimationFrame(frame);
  }, [step]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (stepIndex + 1 >= steps.length) onDone();
      else setStepIndex(stepIndex + 1);
    }, TOUR_STEP_MS);
    return () => window.clearTimeout(id);
  }, [stepIndex, steps.length, onDone]);

  const labelWidth = Math.min(TOUR_LABEL_WIDTH, point.width - 48);
  const { x, y } = point;

  return createPortal(
    <motion.div
      aria-live="polite"
      className="pointer-events-none fixed left-0 top-0 z-[70] flex flex-col items-start"
      initial={{ opacity: 0, x, y }}
      animate={{ opacity: 1, x, y }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
      transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 110, damping: 20 }}
    >
      <CursorArrow color={mascot.accent} />
      <motion.div
          key={stepIndex}
          initial={reduceMotion ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="-mt-1 ml-3.5 rounded-xl rounded-tl-none px-3 py-2 text-xs leading-snug text-[#1A1423] shadow-[0_14px_32px_rgba(0,0,0,0.5)]"
          style={{ backgroundColor: mascot.accent, width: labelWidth }}
        >
          <span className="mb-0.5 flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wide">
            {step.title}
            <span className="font-mono opacity-70">
              {stepIndex + 1}/{steps.length}
            </span>
          </span>
          {step.text}
      </motion.div>
    </motion.div>,
    document.body,
  );
}

interface DinoCompanionProps {
  mascot: LabsMascot;
  onTap: () => void;
  onError: () => void;
}

function DinoCompanion({ mascot, onTap, onError }: DinoCompanionProps) {
  const reduceMotion = usePrefersReducedMotion();
  const [pointerOver, setPointerOver] = useState(false);
  const [tapped, setTapped] = useState(false);
  const tapTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(tapTimer.current), []);

  const tap = () => {
    onTap();
    setTapped(true);
    window.clearTimeout(tapTimer.current);
    tapTimer.current = window.setTimeout(() => setTapped(false), TAP_REACTION_MS);
  };

  return (
    <button
      type="button"
      onClick={tap}
      onPointerEnter={() => setPointerOver(true)}
      onPointerLeave={() => setPointerOver(false)}
      onPointerCancel={() => setPointerOver(false)}
      aria-label={`Tap ${mascot.label} to learn what GenValue Labs agents do`}
      className="relative h-full w-full cursor-pointer rounded-3xl select-none focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EACDC2]"
    >
      <span className="absolute inset-0 drop-shadow-[0_18px_30px_rgba(0,0,0,0.55)]">
        <LabsMascotAnimation
          mascot={mascot}
          hovered={pointerOver || tapped}
          reduceMotion={reduceMotion}
          onError={onError}
        />
      </span>
    </button>
  );
}

export function LabsFloatingCompanion() {
  const reduceMotion = usePrefersReducedMotion();
  const [active, setActive] = useState<CompanionId>("nova");
  const [msgIndex, setMsgIndex] = useState(0);
  const [minimized, setMinimized] = useState(false);
  const [tourKey, setTourKey] = useState(0);
  const [tourVisible, setTourVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const current = LABS_MASCOTS.characters.find((c) => c.id === active) ?? LABS_MASCOTS.characters[0];
  const hideTour = useCallback(() => setTourVisible(false), []);

  if (failed) return null;

  const startTour = () => {
    setTourKey((k) => k + 1);
    setTourVisible(true);
  };

  const handleTap = () => {
    setMsgIndex((i) => (i + 1) % current.messages.length);
    startTour();
  };

  const selectCompanion = (id: CompanionId) => {
    setActive(id);
    setMsgIndex(0);
    startTour();
  };

  return (
    <motion.aside
      aria-label="GenValue Labs companion"
      initial={reduceMotion ? false : { opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed bottom-4 right-3 z-[60] flex flex-col items-end gap-2 sm:bottom-6 sm:right-6"
    >
      <AnimatePresence initial={false} mode="wait">
        {!minimized && (
          <motion.div
            key="stage"
            initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 16, scale: 0.9 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex origin-bottom-right flex-col items-end gap-2"
          >
            <AnimatePresence>
              {tourVisible && (
                <MascotCursorTour
                  key={`${current.id}-${tourKey}`}
                  mascot={current}
                  reduceMotion={reduceMotion}
                  onDone={hideTour}
                />
              )}
            </AnimatePresence>

            {!tourVisible && (
              <motion.p
                key={`${current.id}-${msgIndex}`}
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="pointer-events-auto hidden max-w-[200px] rounded-2xl sm:block rounded-br-sm bg-[#FFF5EB] px-3 py-1.5 text-xs font-semibold text-[#1A1423] shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
                role="status"
              >
                {current.messages[msgIndex % current.messages.length]}
              </motion.p>
            )}

            <div
              className="pointer-events-auto flex h-[96px] w-[96px] items-end justify-center sm:h-[150px] sm:w-[150px] lg:h-[170px] lg:w-[170px]"
            >
              <DinoCompanion key={current.id} mascot={current} onTap={handleTap} onError={() => setFailed(true)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-[#FFF5EB]/15 bg-[#09080D]/70 p-1 backdrop-blur-md">
        {!minimized &&
          LABS_MASCOTS.characters.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => selectCompanion(c.id)}
              aria-label={`Show ${c.label}`}
              aria-pressed={current.id === c.id}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors duration-300 ${
                current.id === c.id ? "bg-[#FFF5EB] text-[#1A1423]" : "text-[#EACDC2] hover:text-[#FFF5EB]"
              }`}
            >
              {c.label}
            </button>
          ))}
        <button
          type="button"
          onClick={() => {
            setMinimized((m) => !m);
            hideTour();
          }}
          aria-label={minimized ? "Show companion" : "Hide companion"}
          aria-expanded={!minimized}
          className="flex h-6 w-6 items-center justify-center rounded-full text-[#EACDC2] transition-colors hover:bg-white/10 hover:text-[#FFF5EB]"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d={minimized ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"}
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </motion.aside>
  );
}
