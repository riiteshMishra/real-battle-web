"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/src/lib/motion";

interface HeroBentoRevealProps {
  featured: ReactNode;
  wallet: ReactNode;
  scrim: ReactNode;
}

/**
 * Entrance stagger for the bento grid. MotionConfig already honours the user
 * preference; useReducedMotion additionally removes the initial hidden state
 * so reduced-motion users get the final layout immediately.
 */
export default function HeroBentoReveal({
  featured,
  wallet,
  scrim,
}: HeroBentoRevealProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={staggerContainer}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      className="grid grid-cols-2 gap-3.5 sm:gap-4"
    >
      <motion.div variants={fadeUp} className="col-span-2">
        {featured}
      </motion.div>
      <motion.div variants={fadeUp} className="col-span-1">
        {wallet}
      </motion.div>
      <motion.div variants={fadeUp} className="col-span-1">
        {scrim}
      </motion.div>
    </motion.div>
  );
}
