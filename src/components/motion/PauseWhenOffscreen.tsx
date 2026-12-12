"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Visibility-aware lifecycle for decorative infinite CSS animations.
 *
 * One module-shared IntersectionObserver serves every instance (the same
 * pattern as `src/hooks/useReveal.ts`), and visibility is applied by
 * toggling the `animation-paused` class directly on the DOM node — no React
 * state, so toggling never re-renders. Elements hidden with CSS
 * (`display: none`, e.g. below a breakpoint) report as not intersecting and
 * stay paused. Reduced-motion users are covered by the global CSS guard in
 * `components.css`, which this gate does not interfere with.
 */
let sharedObserver: IntersectionObserver | null = null;
let observedCount = 0;

function acquireSharedObserver(): IntersectionObserver | null {
  if (
    typeof window === "undefined" ||
    typeof IntersectionObserver === "undefined"
  ) {
    return null;
  }

  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle(
            "animation-paused",
            !entry.isIntersecting,
          );
        }
      },
      // Resume slightly before the element enters the viewport.
      { rootMargin: "120px" },
    );
  }

  observedCount += 1;
  return sharedObserver;
}

function releaseSharedObserver(observer: IntersectionObserver) {
  observedCount = Math.max(0, observedCount - 1);

  if (observedCount === 0 && sharedObserver === observer) {
    observer.disconnect();
    sharedObserver = null;
  }
}

export default function PauseWhenOffscreen({
  className,
  ariaHidden = false,
  children,
}: {
  className?: string;
  ariaHidden?: boolean;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = acquireSharedObserver();
    if (!observer) return;

    observer.observe(node);

    return () => {
      observer.unobserve(node);
      releaseSharedObserver(observer);
    };
  }, []);

  return (
    <div ref={ref} className={className} aria-hidden={ariaHidden || undefined}>
      {children}
    </div>
  );
}
