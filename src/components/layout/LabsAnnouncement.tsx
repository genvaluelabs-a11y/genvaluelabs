"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LABS } from "@/lib/constants";

const STORAGE_KEY = "genvalue-labs-banner-dismissed";

export function LabsAnnouncement() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(sessionStorage.getItem(STORAGE_KEY) !== "1");
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  return (
    <div
      className="relative z-[60] border-b border-[#FFF5EB]/10 bg-[#181818]/80 px-4 py-2 text-center text-xs font-medium sm:text-sm text-[#EACDC2] backdrop-blur-md"
      role="region"
      aria-label="Announcement"
    >
      <p className="mx-auto max-w-4xl pr-10 text-pretty sm:pr-0">
        {LABS.announcement.message}{" "}
        <Link
          href={LABS.announcement.href}
          className="font-semibold text-[#FFF5EB] underline decoration-[#FFF5EB]/40 underline-offset-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:decoration-[#FFF5EB]"
        >
          {LABS.announcement.linkLabel}
        </Link>
      </p>
      <button
        type="button"
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#EACDC2] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/10 hover:text-[#FFF5EB] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#EACDC2]"
        aria-label="Dismiss announcement"
        onClick={() => {
          try {
            sessionStorage.setItem(STORAGE_KEY, "1");
          } catch {
            /* ignore */
          }
          setVisible(false);
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M6 6l12 12M18 6L6 18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}