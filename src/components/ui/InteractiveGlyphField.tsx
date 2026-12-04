"use client";

import React, { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function shortestAngle(a: number): number {
  const T = Math.PI * 2;
  let r = (((a + Math.PI) % T) + T) % T - Math.PI;
  if (r === -Math.PI) r = Math.PI;
  return r;
}

function drawGlyph(ctx: CanvasRenderingContext2D, kind: "plus" | "diamond" | "dot", s: number) {
  const h = s * 0.35;
  const c = s / 2;
  ctx.beginPath();
  if (kind === "plus") {
    ctx.moveTo(c - h, c);
    ctx.lineTo(c + h, c);
    ctx.moveTo(c, c - h);
    ctx.lineTo(c, c + h);
    ctx.stroke();
  } else if (kind === "diamond") {
    ctx.moveTo(c, c - h);
    ctx.lineTo(c + h, c);
    ctx.lineTo(c, c + h);
    ctx.lineTo(c - h, c);
    ctx.closePath();
    ctx.stroke();
  } else {
    ctx.arc(c, c, h * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
}

interface InteractiveGlyphFieldProps {
  className?: string;
  glyph?: "plus" | "diamond" | "dot";
  lightColor?: string;
  accentColor?: string;
  cell?: number;
}

/**
 * Interactive canvas glyph field inspired by Onward summit template.
 * Reacts to pointer hover with angle deflection and click ripples,
 * while smoothly clearing a circular breathing area around the center text.
 */
export function InteractiveGlyphField({
  className = "",
  glyph = "plus",
  lightColor = "rgba(255, 245, 235, 0.4)",
  accentColor = "rgba(242, 154, 107, 0.65)",
  cell = 18,
}: InteractiveGlyphFieldProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const wrap = wrapRef.current;
    const cv = canvasRef.current;
    if (!wrap || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let n = 0;
    let xs = new Float32Array(0);
    let ys = new Float32Array(0);
    let weights = new Float32Array(0);
    let isAccent = new Uint8Array(0);
    let ang = new Float32Array(0);
    let scl = new Float32Array(0);
    let spriteL: HTMLCanvasElement | null = null;
    let spriteA: HTMLCanvasElement | null = null;
    const ptr = { x: 0, y: 0, on: false };
    const ripples: { x: number; y: number; t0: number }[] = [];
    let raf = 0;
    let visible = true;
    const half = cell / 2;

    const makeSprite = (color: string) => {
      const c = document.createElement("canvas");
      const px = Math.ceil(cell * dpr * 2);
      c.width = c.height = px;
      const g = c.getContext("2d");
      if (!g) return c;
      g.scale(px / cell, px / cell);
      g.strokeStyle = g.fillStyle = color;
      g.lineWidth = Math.max(1.1, cell * 0.1);
      g.lineCap = "round";
      g.lineJoin = "round";
      drawGlyph(g, glyph, cell);
      return c;
    };

    const layout = () => {
      const r = wrap.getBoundingClientRect();
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cv.style.width = W + "px";
      cv.style.height = H + "px";

      const cols = Math.ceil(W / cell) + 1;
      const rows = Math.ceil(H / cell) + 1;
      n = cols * rows;
      xs = new Float32Array(n);
      ys = new Float32Array(n);
      weights = new Float32Array(n);
      isAccent = new Uint8Array(n);
      ang = new Float32Array(n);
      scl = new Float32Array(n).fill(1);

      const ox = (W - (cols - 1) * cell) / 2;
      const oy = (H - (rows - 1) * cell) / 2;
      const aspect = W / H;

      for (let j = 0, k = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++, k++) {
          const x = ox + i * cell;
          const y = oy + j * cell;
          const u = x / W;
          const v = y / H;

          // Clear breathing room around the central headline
          const dx = (u - 0.5) * aspect;
          const dy = (v - 0.45) * 1.3;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const part = 0.08 + 0.92 * smoothstep(0.14, 0.42, dist);

          // Top and bottom edge falloff
          const edge = smoothstep(0, 0.15, v) * smoothstep(0, 0.12, 1 - v);

          xs[k] = x;
          ys[k] = y;
          weights[k] = part * edge;
          isAccent[k] = (i + j * 3) % 7 === 0 ? 1 : 0;
        }
      }

      spriteL = makeSprite(lightColor);
      spriteA = makeSprite(accentColor);
    };

    const draw = (t: number) => {
      if (!spriteL || !spriteA) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);

      const R = 130;
      const R2 = R * R;

      for (let q = ripples.length - 1; q >= 0; q--) {
        if (t - ripples[q].t0 > 1800) ripples.splice(q, 1);
      }

      for (let i = 0; i < n; i++) {
        const baseW = weights[i];
        if (baseW < 0.015) continue;

        const x = xs[i];
        const y = ys[i];
        let tA = 0;
        let tS = 1;
        let boost = 0;

        if (!reduced) {
          if (ptr.on) {
            const dx = x - ptr.x;
            const dy = y - ptr.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < R2) {
              let w = 1 - Math.sqrt(d2) / R;
              w = w * w * (3 - 2 * w);
              tA = shortestAngle(Math.atan2(dy, dx) + Math.PI / 4) * w;
              tS = 1 + 0.65 * w;
              boost = 0.45 * w;
            }
          }

          for (const rp of ripples) {
            const age = t - rp.t0;
            const dx = x - rp.x;
            const dy = y - rp.y;
            const dd = Math.abs(Math.sqrt(dx * dx + dy * dy) - age * 0.55);
            if (dd < 52) {
              const k = (1 - dd / 52) * (1 - age / 1800);
              tS += 0.8 * k;
              boost += 0.6 * k;
              tA += shortestAngle(Math.atan2(dy, dx) + Math.PI / 4) * k * 0.5;
            }
          }

          ang[i] += (tA - ang[i]) * 0.12;
          scl[i] += (tS - scl[i]) * 0.16;
        }

        const shimmer = reduced ? 1 : 0.85 + 0.15 * Math.sin((x + y * 0.7) * 0.012 - t * 0.001);
        const alpha = clamp(baseW * shimmer + boost, 0, 1);

        const a = ang[i];
        const s = scl[i];
        const plain = Math.abs(a) < 0.003 && Math.abs(s - 1) < 0.003;

        if (plain) {
          ctx.setTransform(dpr, 0, 0, dpr, dpr * x, dpr * y);
        } else {
          const c = Math.cos(a) * s * dpr;
          const sn = Math.sin(a) * s * dpr;
          ctx.setTransform(c, sn, -sn, c, dpr * x, dpr * y);
        }

        ctx.globalAlpha = alpha;
        const spr = isAccent[i] ? spriteA : spriteL;
        ctx.drawImage(spr, -half, -half, cell, cell);
      }

      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      raf = 0;
      draw(t);
      if (visible && !reduced) raf = requestAnimationFrame(loop);
    };

    layout();
    draw(performance.now());

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      ptr.x = e.clientX - rect.left;
      ptr.y = e.clientY - rect.top;
      ptr.on = true;
    };

    const onPointerLeave = () => {
      ptr.on = false;
    };

    const onClick = (e: MouseEvent) => {
      const rect = wrap.getBoundingClientRect();
      ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        t0: performance.now(),
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    wrap.addEventListener("pointerleave", onPointerLeave, { passive: true });
    wrap.addEventListener("click", onClick, { passive: true });

    const ro = new ResizeObserver(() => {
      layout();
      draw(performance.now());
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf && !reduced) {
        raf = requestAnimationFrame(loop);
      } else if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(wrap);

    if (!reduced) {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      wrap.removeEventListener("pointerleave", onPointerLeave);
      wrap.removeEventListener("click", onClick);
      ro.disconnect();
      io.disconnect();
    };
  }, [glyph, lightColor, accentColor, cell, reduced]);

  return (
    <div
      ref={wrapRef}
      className={`pointer-events-auto absolute inset-0 z-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="absolute left-0 top-0 block" />
    </div>
  );
}
