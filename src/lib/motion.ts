import type { Transition, Variants } from "framer-motion";

/**
 * Shared motion language for Real Battle.
 * One place for easing, durations and variants — components reference these
 * instead of inventing their own timings.
 */

export const ease = [0.22, 1, 0.36, 1] as const;

export const baseTransition: Transition = {
  duration: 0.6,
  ease,
};

export const viewportOnce = { once: true, margin: "-80px" } as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { ...baseTransition, delay },
  }),
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: (delay = 0) => ({
    opacity: 1,
    transition: { duration: 0.5, ease, delay },
  }),
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09, delayChildren: 0.06 },
  },
};

export const wordReveal: Variants = {
  hidden: { opacity: 0, y: "0.85em" },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease },
  },
};

export const cardHover = {
  y: -6,
  transition: { type: "spring" as const, stiffness: 320, damping: 26 },
};

export const buttonTap = { scale: 0.97 };
export const buttonHover = { y: -2 };
