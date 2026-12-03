/**
 * Small bridge between UI that needs scroll control and the optional Lenis
 * runtime. It deliberately does not import Lenis, so the library is only
 * loaded when the runtime is enabled.
 */
export interface SmoothScrollController {
  scrollToTop: () => void;
  stop: () => void;
  start: () => void;
}

let activeController: SmoothScrollController | null = null;
let lockCount = 0;

export function registerSmoothScrollController(
  controller: SmoothScrollController,
): () => void {
  activeController = controller;

  // Lenis is loaded lazily. If an overlay locked scrolling before the runtime
  // finished mounting, apply the pending lock as soon as it registers.
  if (lockCount > 0) controller.stop();

  return () => {
    if (activeController === controller) activeController = null;
  };
}

/** Returns false when Lenis is not mounted, so callers can use native scroll. */
export function scrollToTopWithSmoothScroll(): boolean {
  if (!activeController) return false;

  activeController.scrollToTop();
  return true;
}

/**
 * Reference-counted so two overlays cannot restart Lenis while one is still
 * open. `start()` is only called when the last lock is released.
 */
export function lockSmoothScroll(): void {
  lockCount += 1;
  if (lockCount === 1) activeController?.stop();
}

export function unlockSmoothScroll(): void {
  if (lockCount === 0) return;

  lockCount -= 1;
  if (lockCount === 0) activeController?.start();
}
