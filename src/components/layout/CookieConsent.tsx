"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "genvalue-cookie-consent";
const CHANGE_EVENT = "genvalue-cookie-consent-change";

function consentAccepted(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "accepted";
  } catch {
    return false;
  }
}

function subscribe(onStoreChange: () => void) {
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener(CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(CHANGE_EVENT, handler);
  };
}

/** True when the dismissible banner should be visible (user has not accepted). */
function getSnapshot(): boolean {
  return !consentAccepted();
}

function getServerSnapshot(): boolean {
  return false;
}

export function CookieConsent() {
  const visible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const dismiss = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "accepted");
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed bottom-0 left-0 right-0 z-[200] p-3 sm:p-5 md:bottom-2"
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-consent-title"
          aria-describedby="cookie-consent-desc"
          suppressHydrationWarning
        >
          <div className="pointer-events-auto mx-auto flex max-w-5xl flex-col gap-4 rounded-2xl border border-[#FFF5EB]/15 bg-[#06070B]/90 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,245,235,0.15)] backdrop-blur-2xl sm:p-5 md:flex-row md:items-center md:justify-between md:gap-8 md:px-6 md:py-4.5">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F29A6B]/15 text-[#F29A6B]"
                  aria-hidden="true"
                >
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
                    <path d="M8.5 8.5v.01" />
                    <path d="M11.5 15.5v.01" />
                    <path d="M15.5 11.5v.01" />
                    <path d="M7 13.5v.01" />
                  </svg>
                </span>
                <h2
                  id="cookie-consent-title"
                  className="text-base font-semibold tracking-tight text-[#FFF5EB]"
                >
                  Cookies &amp; privacy
                </h2>
              </div>
              <p
                id="cookie-consent-desc"
                className="mt-1.5 text-sm leading-relaxed text-[#EACDC2]/85"
              >
                This site uses basic browser storage only — including temporary cache files your browser creates while
                you browse, and a small local preference so this notice stays dismissed. We do not run paid marketing or
                analytics consent platforms; this notice is for transparency.{" "}
                <Link
                  href="/privacy-policy"
                  className="font-medium text-[#F29A6B] underline decoration-[#F29A6B]/40 underline-offset-4 transition-colors hover:text-[#FFF5EB] hover:decoration-[#FFF5EB]"
                >
                  Privacy Policy
                </Link>
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2.5 md:justify-end">
              <button
                type="button"
                onClick={dismiss}
                className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#FFF5EB] px-5 text-sm font-semibold text-[#1A1423] shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] hover:bg-white active:scale-[0.98] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#EACDC2]"
                aria-label="Accept cookies and dismiss banner"
              >
                Accept
              </button>
              <button
                type="button"
                onClick={dismiss}
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#FFF5EB]/25 bg-white/[0.04] px-4 text-sm font-medium text-[#FFF5EB] backdrop-blur-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#FFF5EB]/60 hover:bg-white/10 active:scale-[0.98] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#EACDC2]"
                aria-label="Dismiss cookie notice without changing preferences"
              >
                Dismiss
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
