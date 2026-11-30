"use client";

import { useState } from "react";
import {
  MotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";

const SCROLL_THRESHOLD = 300;

// FIX: SHARED SCROLL PROGRESS WITH THRESHOLD-ONLY STATE UPDATES
export function useScrollProgress(): {
  progress: MotionValue<number>;
  visible: boolean;
} {
  const { scrollY, scrollYProgress } = useScroll();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const springProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  const progress = prefersReducedMotion ? scrollYProgress : springProgress;
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.scrollY > SCROLL_THRESHOLD;
  });

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > SCROLL_THRESHOLD;
    setVisible((previous) => (previous === next ? previous : next));
  });

  return { progress, visible };
}