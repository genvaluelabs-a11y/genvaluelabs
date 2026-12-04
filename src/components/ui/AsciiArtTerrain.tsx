"use client";

import React, { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface AsciiArtTerrainProps {
  className?: string;
}

// ASCII character ramp ordered by perceived density, mirroring the screenshot
const CHAR_RAMP = [" ", ".", "-", "~", "=", "+", "x", "X", "#", "%"];

export function AsciiArtTerrain({ className }: AsciiArtTerrainProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = usePrefersReducedMotion();
  const mouseRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let t = 0;

    const charWidth = 8;
    const charHeight = 12;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener("resize", resize);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
      };
    };

    const handleMouseLeave = () => {
      mouseRef.current = null;
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;

      if (width === 0 || height === 0) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Base canvas background tint: deep obsidian space
      ctx.fillStyle = "#090d0b";
      ctx.fillRect(0, 0, width, height);

      const cols = Math.ceil(width / charWidth);
      const rows = Math.ceil(height / charHeight);

      ctx.font = `600 ${charHeight - 2}px "SF Mono", Monaco, Menlo, Consolas, monospace`;
      ctx.textBaseline = "top";

      const mouse = mouseRef.current;
      const timeScale = reduceMotion ? 0 : t;

      for (let r = 0; r < rows; r++) {
        const ny = r / rows;
        for (let c = 0; c < cols; c++) {
          const nx = c / cols;

          // Undulating topographical wave function matching the organic green wave in Image 1
          const wave1 = Math.sin(nx * 4.2 + ny * 2.8 - timeScale * 0.45);
          const wave2 = Math.cos(nx * 2.5 - ny * 5.1 + timeScale * 0.35);
          const wave3 = Math.sin((nx + ny) * 3.8 + Math.sin(timeScale * 0.25));

          // Base elevation calculation
          let elevation = (wave1 * 0.45 + wave2 * 0.35 + wave3 * 0.2 + 1) / 2;

          // Shape the terrain into an organic valley with ridges matching the reference screenshot
          // Top-left and right sides are elevated, middle dips slightly
          const ridgeBias = Math.sin(nx * Math.PI) * 0.35 + (1 - ny) * 0.45;
          elevation = Math.min(Math.max(elevation * 0.65 + ridgeBias * 0.45, 0), 1);

          // Interactive ripple if mouse hovers nearby
          if (mouse) {
            const dx = nx - mouse.x;
            const dy = ny - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 0.25) {
              elevation = Math.min(elevation + (0.25 - dist) * 1.2, 1);
            }
          }

          // Pick character from ASCII ramp
          const charIndex = Math.floor(elevation * (CHAR_RAMP.length - 1));
          const char = CHAR_RAMP[charIndex] || " ";

          if (char === " ") continue;

          // Compute color gradient: deep forest green -> vibrant sage -> bright mint at peaks
          let rVal = 30;
          let gVal = 70;
          let bVal = 40;
          let alpha = 0.3;

          if (elevation < 0.35) {
            // Deep valley
            rVal = 24;
            gVal = 58;
            bVal = 36;
            alpha = 0.25 + elevation * 0.5;
          } else if (elevation < 0.7) {
            // Mid slope (sage emerald)
            const tElev = (elevation - 0.35) / 0.35;
            rVal = Math.floor(30 + tElev * 45);
            gVal = Math.floor(80 + tElev * 85);
            bVal = Math.floor(45 + tElev * 50);
            alpha = 0.45 + tElev * 0.35;
          } else {
            // Ridges & peaks (bright luminous mint green)
            const tElev = (elevation - 0.7) / 0.3;
            rVal = Math.floor(75 + tElev * 95);
            gVal = Math.floor(165 + tElev * 75);
            bVal = Math.floor(95 + tElev * 90);
            alpha = 0.8 + tElev * 0.2;
          }

          // Soft vignette around edges so the terrain blends seamlessly
          const edgeVignette = Math.sin(nx * Math.PI) * Math.sin(ny * Math.PI);
          alpha = alpha * Math.min(edgeVignette * 1.5, 1);

          ctx.fillStyle = `rgba(${rVal}, ${gVal}, ${bVal}, ${alpha.toFixed(3)})`;
          ctx.fillText(char, c * charWidth, r * charHeight);
        }
      }

      if (!reduceMotion) {
        t += 0.02;
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [reduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={className ?? "h-full w-full"}
      style={{ display: "block" }}
      aria-hidden="true"
    />
  );
}
