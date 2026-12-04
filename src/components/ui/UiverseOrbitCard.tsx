/*
 * From Uiverse.io by Spacious74 - https://uiverse.io/Spacious74/moody-owl-18
 * MIT License, Copyright (c) Spacious74 (VishalS)
 */

"use client";

import React from "react";
import { cn } from "@/lib/utils";
import styles from "@/components/ui/styles/uiverse-orbit-card.module.css";

export interface UiverseOrbitCardProps {
  eyebrow?: string;
  title: React.ReactNode;
  description: React.ReactNode;
  highlights?: readonly string[];
  action?: React.ReactNode;
  className?: string;
}

export function UiverseOrbitCard({
  eyebrow,
  title,
  description,
  highlights,
  action,
  className,
}: UiverseOrbitCardProps) {
  return (
    <div className={cn(styles.outer, className)}>
      <div className={styles.dot} aria-hidden="true" />
      <div className={cn(styles.card, "p-5 sm:p-8 lg:p-10")}>
        {/* Ambient Light Ray */}
        <div className={styles.ray} aria-hidden="true" />

        {/* Inner Perimeter Hairline Grid */}
        <div className={cn(styles.line, styles.topl)} aria-hidden="true" />
        <div className={cn(styles.line, styles.leftl)} aria-hidden="true" />
        <div className={cn(styles.line, styles.bottoml)} aria-hidden="true" />
        <div className={cn(styles.line, styles.rightl)} aria-hidden="true" />

        {/* Card Content Inside Frame */}
        <div className="relative z-10 px-1 pt-2 sm:px-2">
          {eyebrow && (
            <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#F29A6B] uppercase">
              {eyebrow}
            </p>
          )}
          <h3 className={cn(styles.gradientText, "mt-3 text-2xl sm:text-3xl tracking-tight")}>
            {title}
          </h3>
          <p className="mt-3 max-w-md text-base font-medium leading-relaxed text-[#EACDC2]">
            {description}
          </p>

          {highlights && highlights.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {highlights.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] font-medium text-[#FFF5EB]/85"
                >
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>

        {action && <div className="relative z-10 mt-8 px-2 pb-2 self-start">{action}</div>}
      </div>
    </div>
  );
}
