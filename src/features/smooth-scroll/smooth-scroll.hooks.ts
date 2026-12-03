"use client";

import { useEffect } from "react";

import {
  lockSmoothScroll,
  unlockSmoothScroll,
} from "./smooth-scroll.controller";

let bodyLockCount = 0;
let previousBodyOverflow = "";

function lockBodyScroll(): void {
  if (bodyLockCount === 0) {
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  bodyLockCount += 1;
}

function unlockBodyScroll(): void {
  if (bodyLockCount === 0) return;

  bodyLockCount -= 1;
  if (bodyLockCount === 0) {
    document.body.style.overflow = previousBodyOverflow;
  }
}

/**
 * Locks native page scrolling and the Lenis runtime while a modal or sheet is
 * open. Safe when Lenis is disabled: only the body overflow lock applies.
 *
 * Both locks are reference-counted and cleaned up together. Restoring the body
 * first lets Lenis start against the real overflow value.
 */
export function useSmoothScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;

    lockBodyScroll();
    lockSmoothScroll();

    return () => {
      unlockBodyScroll();
      unlockSmoothScroll();
    };
  }, [locked]);
}
