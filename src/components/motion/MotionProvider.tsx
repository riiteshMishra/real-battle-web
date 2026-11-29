"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";

/** Applies the user's reduced-motion preference to every Framer Motion element. */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
