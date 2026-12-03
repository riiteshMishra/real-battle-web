"use client";

import { motion, useScroll } from "framer-motion";

/**
 * Progress is driven by a MotionValue and applied as a transform. This keeps
 * the bar off React's render path, so Lenis can emit scroll updates every frame
 * without triggering a state update per frame.
 */
export default function ReadingProgress() {
  const { scrollYProgress } = useScroll();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-60 h-1 bg-transparent"
    >
      <motion.div
        className="h-full origin-left bg-brand-fill"
        style={{ scaleX: scrollYProgress }}
      />
    </div>
  );
}
