/*
 * From Uiverse.io by ashif_6672 - https://uiverse.io/ashif_6672/rare-bat-68
 * MIT License, Copyright (c) ashif_6672 (Ashif)
 */

"use client";

import React, { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type UiverseNoisePalette =
  | "amber"
  | "rose"
  | "emerald"
  | "cobalt"
  | "violet"
  | "cyan";

export interface UiverseNoiseColors {
  color1: string;
  color2: string;
  color3: string;
  titleGradient: [string, string];
  shadowColor: string;
  bgBase: string;
}

const PALETTES: Record<UiverseNoisePalette, UiverseNoiseColors> = {
  // GenValue Signature Amber Sunrise
  amber: {
    color1: "#fff5eb",
    color2: "#f29a6b",
    color3: "#2e1208",
    titleGradient: ["#f29a6b", "#ffd4bc"],
    shadowColor: "rgba(242, 154, 107, 0.45)",
    bgBase: "#140e12",
  },
  // Original Uiverse Rose
  rose: {
    color1: "#f3ecde",
    color2: "#e581a2",
    color3: "#2c0e18",
    titleGradient: ["#e581a2", "#ffb4c8"],
    shadowColor: "rgba(229, 129, 162, 0.45)",
    bgBase: "#160e14",
  },
  // Vibrant Emerald Mint
  emerald: {
    color1: "#ebfaf0",
    color2: "#10b981",
    color3: "#092414",
    titleGradient: ["#34d399", "#a7f3d0"],
    shadowColor: "rgba(16, 185, 129, 0.45)",
    bgBase: "#0a1410",
  },
  // Deep Space Cobalt
  cobalt: {
    color1: "#edf2ff",
    color2: "#3b82f6",
    color3: "#0e1e4a",
    titleGradient: ["#60a5fa", "#bfdbfe"],
    shadowColor: "rgba(59, 130, 246, 0.45)",
    bgBase: "#0b101c",
  },
  // Amethyst Violet
  violet: {
    color1: "#faedff",
    color2: "#a855f7",
    color3: "#280b3d",
    titleGradient: ["#c084fc", "#f3e8ff"],
    shadowColor: "rgba(168, 85, 247, 0.45)",
    bgBase: "#130a1c",
  },
  // Cyber Cyan Teal
  cyan: {
    color1: "#ecfeff",
    color2: "#06b6d4",
    color3: "#082f38",
    titleGradient: ["#22d3ee", "#a5f3fc"],
    shadowColor: "rgba(6, 182, 212, 0.45)",
    bgBase: "#081318",
  },
};

export interface UiverseNoiseCardProps {
  title: React.ReactNode;
  description: React.ReactNode;
  badge?: string;
  palette?: UiverseNoisePalette;
  customColors?: Partial<UiverseNoiseColors>;
  seed?: number;
  className?: string;
  onClick?: () => void;
}

export function UiverseNoiseCard({
  title,
  description,
  badge,
  palette = "amber",
  customColors,
  seed = 1,
  className,
  onClick,
}: UiverseNoiseCardProps) {
  const uniqueId = useId().replace(/[:]/g, "");
  const filterId = `uiverse-noise-${uniqueId}`;
  const cardRef = useRef<HTMLDivElement>(null);

  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);

  const colors = {
    ...PALETTES[palette],
    ...customColors,
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos(null);
  };

  return (
    <>
      {/* SVG Turbulence & Displacement Filter */}
      <svg
        style={{ width: 0, height: 0, position: "absolute" }}
        aria-hidden="true"
        focusable="false"
      >
        <filter id={filterId} colorInterpolationFilters="sRGB">
          <feTurbulence
            type="turbulence"
            baseFrequency="0.9"
            numOctaves={2}
            seed={seed}
            stitchTiles="stitch"
            result="turbulence"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="turbulence"
            scale={30}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>

      {/* Outer Card Wrapper */}
      <div
        ref={cardRef}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={cn(
          "group relative w-full aspect-square overflow-hidden rounded-2xl border border-white/10 text-left cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]",
          "shadow-[0_12px_32px_rgba(0,0,0,0.45)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.7)] hover:border-white/25",
          className,
        )}
        style={{
          backgroundColor: colors.bgBase,
          fontFamily: "var(--font-space-grotesk), sans-serif",
        }}
      >
        {/* Animated Marbled Noise Background Layer */}
        <div
          className="pointer-events-none absolute w-[110%] h-[110%] -translate-x-[5%] -translate-y-[5%] transition-transform duration-700 ease-out group-hover:scale-105"
          style={{
            filter: `url(#${filterId})`,
            background: `radial-gradient(circle at ${
              mousePos ? `${mousePos.x}% ${mousePos.y}%` : "50% 100%"
            }, ${colors.color1} 15%, ${colors.color2} 38% 50%, ${colors.color3} 65%) no-repeat center / cover`,
            transition: "background 0.2s ease-out, transform 0.7s cubic-bezier(0.25, 1, 0.5, 1)",
          }}
          aria-hidden="true"
        />

        {/* Ambient Darkened Gradient Overlay to Ensure Content Legibility */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/20 to-black/75 transition-opacity duration-500 group-hover:from-black/45 group-hover:to-black/65"
          aria-hidden="true"
        />

        {/* Optional Category Badge */}
        {badge && (
          <div className="absolute top-6 left-6 z-10">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider uppercase border border-white/15 bg-black/40 backdrop-blur-md"
              style={{ color: colors.titleGradient[1] }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: colors.titleGradient[0] }}
              />
              {badge}
            </span>
          </div>
        )}

        {/* Title Element */}
        <div
          className={cn(
            "absolute left-6 z-10 font-bold leading-[1.1] tracking-[-0.04em] transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]",
            badge ? "top-16 text-2xl sm:text-3xl" : "top-8 left-8 text-3xl sm:text-4xl",
            "group-hover:tracking-[-0.01em] group-hover:-translate-y-1",
          )}
          style={{
            background: `linear-gradient(135deg, ${colors.titleGradient[0]} 0%, ${colors.titleGradient[1]} 100%)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: `drop-shadow(0px 4px 14px ${colors.shadowColor})`,
          }}
        >
          {title}
        </div>

        {/* Description Element */}
        <div
          className="absolute bottom-6 inset-x-6 z-10 text-center font-light leading-relaxed text-white/90 text-sm tracking-[0.03em] transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:tracking-[0.06em] group-hover:text-white group-hover:-translate-y-1"
          style={{
            textShadow: "0 4px 14px rgba(0, 0, 0, 0.45)",
          }}
        >
          {description}
        </div>
      </div>
    </>
  );
}
