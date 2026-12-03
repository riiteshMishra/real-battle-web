"use client";

import { useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";
import { cancelFrame, frame } from "framer-motion";
import { ReactLenis, useLenis } from "lenis/react";

import { registerSmoothScrollController } from "./smooth-scroll.controller";
import { createSmoothScrollOptions } from "./smooth-scroll.options";
import { usePrefersReducedMotion } from "./use-prefers-reduced-motion";

/**
 * Registers the Lenis instance with Framer Motion's existing RAF loop and
 * keeps scroll dimensions/inertia correct across route changes.
 */
function ScrollLifecycle() {
  const lenis = useLenis();
  const pathname = usePathname();

  useEffect(() => {
    if (!lenis) return;

    const update = ({ timestamp }: { timestamp: number }) => {
      lenis.raf(timestamp);
    };

    frame.update(update, true);

    return () => cancelFrame(update);
  }, [lenis]);

  useEffect(() => {
    if (!lenis) return;

    return registerSmoothScrollController({
      scrollToTop: () => lenis.scrollTo(0),
      stop: () => lenis.stop(),
      start: () => lenis.start(),
    });
  }, [lenis]);

  useEffect(() => {
    if (!lenis) return;

    const frameId = requestAnimationFrame(() => lenis.resize());

    return () => cancelAnimationFrame(frameId);
  }, [lenis, pathname]);

  useEffect(() => {
    if (!lenis) return;

    let frameId = 0;

    const onPopState = () => {
      lenis.reset();
      frameId = requestAnimationFrame(() => lenis.resize());
    };

    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [lenis]);

  return null;
}

export default function SmoothScrollRuntime() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const options = useMemo(() => createSmoothScrollOptions(), []);

  // Unmounting Lenis (rather than only using its `respectReducedMotion`
  // option) also keeps wheel scrolling native. Lenis 1.3.x only applies that
  // option to programmatic `scrollTo` calls.
  if (prefersReducedMotion) return null;

  return (
    <ReactLenis root options={options}>
      <ScrollLifecycle />
    </ReactLenis>
  );
}
