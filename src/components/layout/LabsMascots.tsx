"use client";

import type { AnimationItem, AnimationSegment } from "lottie-web";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useEffect, useRef, useState } from "react";
import { LABS_MASCOTS, type LabsMascot } from "@/lib/constants";

type LabsMascotsVariant = "footer" | "showcase";
type MascotPhase = "idle" | "hoverIn" | "hoverLoop" | "hoverOut";
type MascotSegments = Record<MascotPhase, AnimationSegment>;
type LoadStatus = "loading" | "ready" | "error";

interface LottieMarker {
  cm: string;
  tm: number;
  dr: number;
}

interface MascotAnimationData {
  markers?: LottieMarker[];
}

const PHASES: readonly MascotPhase[] = ["idle", "hoverIn", "hoverLoop", "hoverOut"];

function readSegments(data: MascotAnimationData): MascotSegments {
  const entries = PHASES.map((phase) => {
    const marker = data.markers?.find((m) => m.cm === phase);
    if (!marker) throw new Error(`Mascot animation is missing the "${phase}" marker`);
    return [phase, [marker.tm, marker.tm + marker.dr]] as const;
  });
  return Object.fromEntries(entries) as MascotSegments;
}

function playPhase(anim: AnimationItem, segments: MascotSegments, phase: MascotPhase, container: HTMLElement | null) {
  anim.loop = phase === "idle" || phase === "hoverLoop";
  anim.playSegments(segments[phase], true);
  if (container) container.dataset.phase = phase;
}

interface LabsMascotAnimationProps {
  mascot: LabsMascot;
  hovered: boolean;
  reduceMotion: boolean;
  onError?: () => void;
}

export function LabsMascotAnimation({ mascot, hovered, reduceMotion, onError }: LabsMascotAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationItem | null>(null);
  const segmentsRef = useRef<MascotSegments | null>(null);
  const phaseRef = useRef<MascotPhase>("idle");
  const hoveredRef = useRef(hovered);
  const onErrorRef = useRef(onError);
  const [status, setStatus] = useState<LoadStatus>("loading");

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const controller = new AbortController();
    let anim: AnimationItem | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const load = async () => {
      try {
        const [{ default: lottie }, response] = await Promise.all([
          import("lottie-web/build/player/lottie_light_canvas"),
          fetch(mascot.animation, { signal: controller.signal }),
        ]);
        if (!response.ok) throw new Error(`Failed to load ${mascot.animation}`);
        const data: MascotAnimationData = await response.json();
        if (controller.signal.aborted) return;

        const segments = readSegments(data);
        segmentsRef.current = segments;
        phaseRef.current = "idle";
        anim = lottie.loadAnimation({
          container,
          renderer: "canvas",
          loop: false,
          autoplay: false,
          animationData: data,
          rendererSettings: { preserveAspectRatio: "xMidYMax meet", clearCanvas: true },
        });
        animRef.current = anim;

        anim.addEventListener("complete", () => {
          if (!anim) return;
          if (phaseRef.current === "hoverIn") {
            phaseRef.current = "hoverLoop";
            playPhase(anim, segments, "hoverLoop", containerRef.current);
          } else if (phaseRef.current === "hoverOut") {
            phaseRef.current = hoveredRef.current ? "hoverIn" : "idle";
            playPhase(anim, segments, phaseRef.current, containerRef.current);
          }
        });

        resizeObserver = new ResizeObserver(() => anim?.resize());
        resizeObserver.observe(container);
        setStatus("ready");
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error(error);
        setStatus("error");
        onErrorRef.current?.();
      }
    };
    void load();

    return () => {
      controller.abort();
      resizeObserver?.disconnect();
      anim?.destroy();
      animRef.current = null;
    };
  }, [mascot.animation]);

  useEffect(() => {
    hoveredRef.current = hovered;
    const anim = animRef.current;
    const segments = segmentsRef.current;
    if (status !== "ready" || !anim || !segments) return;

    if (reduceMotion) {
      phaseRef.current = "idle";
      anim.loop = false;
      anim.goToAndStop(0, true);
      return;
    }

    const phase = phaseRef.current;
    if (anim.isPaused) {
      phaseRef.current = hovered ? "hoverIn" : "idle";
      playPhase(anim, segments, phaseRef.current, containerRef.current);
    } else if (hovered && (phase === "idle" || phase === "hoverOut")) {
      phaseRef.current = "hoverIn";
      playPhase(anim, segments, "hoverIn", containerRef.current);
    } else if (!hovered && (phase === "hoverIn" || phase === "hoverLoop")) {
      phaseRef.current = "hoverOut";
      playPhase(anim, segments, "hoverOut", containerRef.current);
    }
  }, [hovered, reduceMotion, status]);

  return (
    <motion.div
      ref={containerRef}
      aria-hidden
      className="absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: status === "ready" ? 1 : 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}

const sizeClasses: Record<LabsMascotsVariant, string> = {
  footer: "max-w-[200px]",
  showcase: "max-w-[320px]",
};

interface MascotFigureProps {
  mascot: LabsMascot;
  reduceMotion: boolean;
  variant: LabsMascotsVariant;
  onError: () => void;
}

function MascotFigure({ mascot, reduceMotion, variant, onError }: MascotFigureProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <figure
      className="flex min-w-0 flex-col items-center"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerCancel={() => setHovered(false)}
    >
      <div role="img" aria-label={mascot.description} className={`relative aspect-square w-full ${sizeClasses[variant]}`}>
        <span aria-hidden className="absolute inset-x-[6%] bottom-[8%] h-px bg-[#FFF5EB]/10" />
        <LabsMascotAnimation mascot={mascot} hovered={hovered} reduceMotion={reduceMotion} onError={onError} />
      </div>
      <figcaption className="mt-2 text-center font-mono text-[10px] tracking-[0.18em] uppercase sm:text-xs">
        <span className="block font-semibold text-[#FFF5EB]">{mascot.name}</span>
        <span className="mt-1 hidden text-[#EACDC2]/55 sm:block">{mascot.role}</span>
      </figcaption>
    </figure>
  );
}

interface LabsMascotsProps {
  variant?: LabsMascotsVariant;
  className?: string;
}

export function LabsMascots({ variant = "footer", className = "" }: LabsMascotsProps) {
  const reduceMotion = usePrefersReducedMotion();
  const [failed, setFailed] = useState(false);

  return (
    <section aria-label="GenValue Labs mascots: NOVA, FORGE and SENTRY" className={className}>
      <div className="mx-auto grid w-full grid-cols-3 items-end gap-3 sm:gap-8 lg:gap-12">
        {LABS_MASCOTS.characters.map((mascot) => (
          <MascotFigure
            key={mascot.id}
            mascot={mascot}
            reduceMotion={reduceMotion}
            variant={variant}
            onError={() => setFailed(true)}
          />
        ))}
      </div>
      {failed && (
        <p role="status" className="sr-only">
          Some mascot animations could not be loaded.
        </p>
      )}
    </section>
  );
}
