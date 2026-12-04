"use client";

import Link from "next/link";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useEffect, useRef } from "react";
import { LABS } from "@/lib/constants";
function HalftoneWordmarkCanvas({ word = "genvalue" }: { word?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    interface Dot {
      ox: number;
      oy: number;
      x: number;
      y: number;
      vx: number;
      vy: number;
      accent: boolean;
    }

    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const buildDots = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, Math.round(rect.width));
      height = Math.max(150, Math.round(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const octx = off.getContext("2d");
      if (!octx) return;

      octx.clearRect(0, 0, width, height);
      const fontSize = Math.min(height * 0.88, width * 0.205);
      octx.font = `700 ${fontSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
      octx.textAlign = "center";
      octx.textBaseline = "alphabetic";
      octx.fillStyle = "#ffffff";
      octx.fillText(word, width / 2, height * 0.86);

      // Measure where the "v" sits so its dots glow warm orange like the Halden reference
      const fullMetrics = octx.measureText(word);
      const beforeV = octx.measureText(word.slice(0, 3));
      const withV = octx.measureText(word.slice(0, 4));
      const startX = width / 2 - fullMetrics.width / 2;
      const vMinX = startX + beforeV.width;
      const vMaxX = startX + withV.width;

      const img = octx.getImageData(0, 0, width, height).data;
      const step = width < 640 ? 5 : 6;
      const nextDots: Dot[] = [];

      for (let y = 2; y < height; y += step) {
        for (let x = 2; x < width; x += step) {
          const a = img[(y * width + x) * 4 + 3];
          if (a > 110) {
            const isAccent = x >= vMinX - 4 && x <= vMaxX + 4;
            nextDots.push({
              ox: x,
              oy: y,
              x,
              y,
              vx: 0,
              vy: 0,
              accent: isAccent,
            });
          }
        }
      }
      dots = nextDots;
    };

    buildDots();
    const ro = new ResizeObserver(buildDots);
    ro.observe(canvas);

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const t = now * 0.0022;
      const dotRadius = width < 640 ? 1.8 : 2.15;

      // Subtle swirling vortex inside the accent "v" letter
      const vortexX = width * 0.445 + Math.cos(t) * 14;
      const vortexY = height * 0.56 + Math.sin(t * 1.3) * 14;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];

        if (!reduceMotion) {
          // Cursor repulsion
          if (pointer.active) {
            const dx = d.x - pointer.x;
            const dy = d.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            const radius = 84;
            if (dist < radius && dist > 0.1) {
              const force = ((radius - dist) / radius) * 4.2;
              d.vx += (dx / dist) * force;
              d.vy += (dy / dist) * force;
            }
          }

          // Ambient swirl on the accent letter
          if (d.accent) {
            const vx = d.ox - vortexX;
            const vy = d.oy - vortexY;
            const vdist = Math.hypot(vx, vy);
            if (vdist < 42 && vdist > 1) {
              const swirl = ((42 - vdist) / 42) * 0.65;
              d.vx += (-vy / vdist) * swirl;
              d.vy += (vx / vdist) * swirl;
            }
          }

          // Spring back to origin
          d.vx += (d.ox - d.x) * 0.12;
          d.vy += (d.oy - d.y) * 0.12;
          d.vx *= 0.8;
          d.vy *= 0.8;
          d.x += d.vx;
          d.y += d.vy;
        }

        ctx.fillStyle = d.accent ? "#F29A6B" : "#F3EDE2";
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.accent ? dotRadius * 1.08 : dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduceMotion) {
        raf = requestAnimationFrame(draw);
      }
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [reduceMotion, word]);

  return (
    <div className="relative mt-16 w-full overflow-hidden pt-6 sm:mt-24">
      <canvas
        ref={canvasRef}
        aria-label="Interactive GenValue halftone wordmark"
        role="img"
        className="block h-[150px] w-full cursor-crosshair sm:h-[220px] lg:h-[280px]"
      />
    </div>
  );
}

export function LabsFooter() {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative z-10 bg-[#000000] pt-20 text-[#FFF5EB]">
      <div className="mx-auto max-w-6xl px-6">
        {/* 4-column monospace studio grid */}
        <div className="grid grid-cols-2 gap-10 font-mono text-xs tracking-[0.16em] uppercase sm:grid-cols-4">
          <div>
            <p className="font-semibold text-[#FFF5EB]">GENVALUE LABS</p>
            <p className="mt-2.5 text-[#EACDC2]/55">©{year} · NEW HAVEN / REMOTE</p>
          </div>

          <div>
            <p className="text-[#EACDC2]/45">SOLUTIONS</p>
            <ul className="mt-2.5 space-y-2 text-[#FFF5EB]">
              <li>
                <Link
                  href="/#showcase"
                  className="transition-colors duration-300 hover:text-[#F29A6B]"
                >
                  SHOWCASE
                </Link>
              </li>
              <li>
                <Link
                  href="/#capabilities"
                  className="transition-colors duration-300 hover:text-[#F29A6B]"
                >
                  CAPABILITIES
                </Link>
              </li>
              <li>
                <Link
                  href="/#inquire"
                  className="transition-colors duration-300 hover:text-[#F29A6B]"
                >
                  BOOTCAMPS
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[#EACDC2]/45">STUDIO</p>
            <ul className="mt-2.5 space-y-2 text-[#FFF5EB]">
              <li>
                <Link
                  href="/#process"
                  className="transition-colors duration-300 hover:text-[#F29A6B]"
                >
                  PROCESS
                </Link>
              </li>
              <li>
                <Link
                  href="/#faq"
                  className="transition-colors duration-300 hover:text-[#F29A6B]"
                >
                  QUESTIONS
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="transition-colors duration-300 hover:text-[#F29A6B]"
                >
                  PRIVACY
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-of-service"
                  className="transition-colors duration-300 hover:text-[#F29A6B]"
                >
                  TERMS
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <p className="text-[#EACDC2]/45">CONTACT</p>
            <ul className="mt-2.5 space-y-2 text-[#FFF5EB]">
              <li>
                <a
                  href={`mailto:${LABS.email}`}
                  className="break-all transition-colors duration-300 hover:text-[#F29A6B]"
                >
                  {LABS.email.toUpperCase()}
                </a>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors duration-300 hover:text-[#F29A6B]"
                >
                  DIRECT INQUIRY →
                </Link>
              </li>
            </ul>
          </div>
        </div>
        {/* Thin divider + Back to top */}
        <div className="mt-14 flex items-center justify-end border-t border-[#FFF5EB]/15 pt-4">
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            className="font-mono text-xs tracking-[0.18em] text-[#EACDC2]/75 uppercase transition-colors duration-300 hover:text-[#FFF5EB] focus:outline focus:outline-2 focus:outline-offset-4 focus:outline-[#EACDC2]"
          >
            BACK TO TOP ↑
          </button>
        </div>
      </div>

      {/* Interactive Halftone Wordmark */}
      <HalftoneWordmarkCanvas word="genvalue" />
    </footer>
  );
}
