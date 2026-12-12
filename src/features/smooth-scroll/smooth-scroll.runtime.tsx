"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { cancelFrame, frame } from "framer-motion";
import { ReactLenis, useLenis } from "lenis/react";

import { registerSmoothScrollController } from "./smooth-scroll.controller";
import { createSmoothScrollOptions } from "./smooth-scroll.options";
import { usePrefersReducedMotion } from "./use-prefers-reduced-motion";

const emptySubscribe = () => () => {};

function getNativeScrollComparison(): boolean {
  // Phase A comparison aid only — not a default. `?native-scroll=1` forces
  // native scrolling so the existing Lenis behaviour can be compared
  // against it on a real device. Without the parameter nothing changes:
  // scroll locks fall back to the body-overflow lock, BackToTop falls back
  // to `window.scrollTo`, and the navbar keeps working natively.
  return new URLSearchParams(window.location.search).get("native-scroll") === "1";
}

function getServerNativeScrollComparison(): boolean {
  return false;
}

function useNativeScrollComparison(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    getNativeScrollComparison,
    getServerNativeScrollComparison,
  );
}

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
      if (frameId) cancelAnimationFrame(frameId);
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
  const nativeScrollComparison = useNativeScrollComparison();
  const options = useMemo(() => createSmoothScrollOptions(), []);

  // Unmounting Lenis (rather than only using its `respectReducedMotion`
  // option) also keeps wheel scrolling native. Lenis 1.3.x only applies that
  // option to programmatic `scrollTo` calls.
  if (prefersReducedMotion) return null;
  if (nativeScrollComparison) return null;

  return (
    <ReactLenis root options={options}>
      <ScrollLifecycle />
    </ReactLenis>
  );
}
