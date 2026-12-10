"use client";

import { lazy, Suspense, useSyncExternalStore, type ReactNode } from "react";

import { SMOOTH_SCROLL_ENABLED } from "./smooth-scroll.config";

const SmoothScrollRuntime = lazy(() => import("./smooth-scroll.runtime"));

const emptySubscribe = () => () => {};

/**
 * Keeps the server-rendered tree untouched. When the build-time flag is on,
 * the runtime is lazy-loaded after mount as a separate client chunk; when it
 * is off, Lenis is never mounted and native scrolling remains in control.
 * Mount-gating (instead of `dynamic(..., { ssr: false })`) keeps the
 * client-only runtime from emitting a CSR-bailout placeholder in SSR HTML.
 */
export default function SmoothScrollProvider({
  children,
}: {
  children: ReactNode;
}) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  return (
    <>
      {children}
      {SMOOTH_SCROLL_ENABLED && mounted ? (
        <Suspense fallback={null}>
          <SmoothScrollRuntime />
        </Suspense>
      ) : null}
    </>
  );
}
