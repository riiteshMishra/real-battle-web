"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { fadeUp, viewportOnce } from "@/src/lib/motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  // FIX: ALLOW ABOVE-THE-FOLD CONTENT TO RENDER VISIBLE FOR LCP
  initial?: "hidden" | false;
}

/**
 * Shared scroll reveal. Existing call sites keep the same API, so every
 * section upgrades to Framer Motion without individual component changes.
 */
export default function Reveal({
  children,
  className,
  delay = 0,
  initial = "hidden",
}: RevealProps) {
  return (
    <motion.div
      data-reveal
      className={className}
      variants={fadeUp}
      custom={delay / 1000}
      initial={initial === false ? false : "hidden"}
      whileInView="visible"
      viewport={viewportOnce}
    >
      {children}
    </motion.div>
  );
}
