/*
 * From Uiverse.io by FColombati - https://uiverse.io/FColombati/spotty-snake-82
 * MIT License, Copyright (c) FColombati (Francesco Colombati)
 */

"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import styles from "@/components/ui/styles/uiverse-tactile-button.module.css";

export interface UiverseTactileButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  type?: "button" | "submit" | "reset";
  variant?: "light" | "dark";
  size?: "sm" | "md";
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function UiverseTactileButton({
  children,
  href,
  onClick,
  type = "button",
  variant = "light",
  size = "md",
  fullWidth = false,
  disabled = false,
  className,
  ariaLabel,
}: UiverseTactileButtonProps) {
  const classes = cn(
    "inline-block",
    styles.btn,
    variant === "dark" && styles.btnDark,
    size === "sm" && styles.btnSm,
    fullWidth && styles.btnFull,
    className,
  );

  const innerContent = (
    <div className={styles.outer}>
      <div className={styles.inner}>
        <span className={styles.label}>{children}</span>
      </div>
    </div>
  );

  if (href) {
    const isHashOnly = href.startsWith("#");
    const handleHashClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      onClick?.(e);
      if (isHashOnly) {
        const targetId = href.slice(1);
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
          window.history.replaceState(null, "", href);
        }
      }
    };

    if (isHashOnly) {
      return (
        <a
          href={href}
          onClick={handleHashClick}
          className={classes}
          aria-label={ariaLabel}
        >
          {innerContent}
        </a>
      );
    }

    return (
      <Link
        href={href}
        onClick={onClick}
        className={classes}
        aria-label={ariaLabel}
      >
        {innerContent}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
      aria-label={ariaLabel}
    >
      {innerContent}
    </button>
  );
}
