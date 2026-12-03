const rawEnabled = process.env.NEXT_PUBLIC_SMOOTH_SCROLL_ENABLED;

export const SMOOTH_SCROLL_ENABLED =
  rawEnabled === "true" || rawEnabled === "1";

export const SMOOTH_SCROLL_DEFAULTS = {
  lerp: 0.1,
  wheelMultiplier: 1,
  touchMultiplier: 1,
} as const;
