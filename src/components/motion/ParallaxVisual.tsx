"use client";

import type { ReactNode } from "react";
import { useRef, useSyncExternalStore } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

/**
 * Parallax is desktop-only (two-column hero at `lg`). Below that — and for
 * reduced-motion users — the visual renders statically and, importantly,
 * does not create a `useScroll` subscription at all.
 */
const DESKTOP_PARALLAX_QUERY = "(min-width: 1024px) and (pointer: fine)";

function subscribeToDesktopParallax(onChange: () => void) {
  const mediaQuery = window.matchMedia(DESKTOP_PARALLAX_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getDesktopParallaxSnapshot() {
  return window.matchMedia(DESKTOP_PARALLAX_QUERY).matches;
}

function getServerDesktopParallaxSnapshot() {
  return false;
}

function DesktopParallax({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [28, -28]);

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

/** Gentle scroll parallax for decorative artwork. Transform-only and subtle. */
export default function ParallaxVisual({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const desktopParallaxEnabled = useSyncExternalStore(
    subscribeToDesktopParallax,
    getDesktopParallaxSnapshot,
    getServerDesktopParallaxSnapshot,
  );

  if (reduceMotion || !desktopParallaxEnabled) {
    // Same `motion.div` element type as the desktop branch so crossing the
    // breakpoint (e.g. resize/orientation change) does not remount children.
    return <motion.div className={className}>{children}</motion.div>;
  }

  return <DesktopParallax className={className}>{children}</DesktopParallax>;
}
