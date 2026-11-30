"use client";

import type { MotionValue } from "framer-motion";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";

interface BackToTopProps {
  progress: MotionValue<number>;
  visible: boolean;
}

// FIX: CIRCULAR PROGRESS BACK TO TOP BUTTON
export default function BackToTop({ progress, visible }: BackToTopProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const handleClick = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <AnimatePresence>
      {visible ? (
        <m.button
          type="button"
          aria-label="Back to top"
          tabIndex={visible ? 0 : -1}
          onClick={handleClick}
          initial={
            prefersReducedMotion ? false : { opacity: 0, scale: 0.85, y: 16 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 16 }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="border-border bg-card text-foreground hover:bg-elevated focus-visible:ring-brand fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+5rem)] z-95 flex size-11 items-center justify-center rounded-full border shadow-lg transition-colors focus-visible:ring-2 focus-visible:outline-none md:right-6 md:bottom-6 print:hidden"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 40 40"
            className="absolute inset-0 size-full -rotate-90"
          >
            <circle
              cx="20"
              cy="20"
              r="17"
              fill="none"
              strokeWidth="3"
              className="stroke-border"
            />
            <m.circle
              cx="20"
              cy="20"
              r="17"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              className="stroke-brand-fill"
              style={{ pathLength: progress }}
            />
          </svg>
          <ArrowUp aria-hidden="true" className="relative size-4" />
        </m.button>
      ) : null}
    </AnimatePresence>
  );
}
