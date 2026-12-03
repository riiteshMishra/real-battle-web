import type { LenisOptions } from "lenis";

import { SMOOTH_SCROLL_DEFAULTS } from "./smooth-scroll.config";

/**
 * Single mapping from project defaults to Lenis options.
 *
 * `autoRaf` stays false because the runtime drives Lenis from Framer Motion's
 * existing frame loop. Touch scrolling stays native: `syncTouch` is false.
 */
export function createSmoothScrollOptions(): LenisOptions {
  return {
    autoRaf: false,
    lerp: SMOOTH_SCROLL_DEFAULTS.lerp,
    wheelMultiplier: SMOOTH_SCROLL_DEFAULTS.wheelMultiplier,
    touchMultiplier: SMOOTH_SCROLL_DEFAULTS.touchMultiplier,
    smoothWheel: true,
    syncTouch: false,
    anchors: true,
    stopInertiaOnNavigate: true,
    autoResize: true,
    allowNestedScroll: false,
    naiveDimensions: false,
    overscroll: true,
    respectReducedMotion: true,
    orientation: "vertical",
    infinite: false,
  };
}
