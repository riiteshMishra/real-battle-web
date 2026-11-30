"use client";

import { LazyMotion, domAnimation, m } from "framer-motion";

import { useScrollProgress } from "./useScrollProgress";
import BackToTop from "./BackToTop";

// FIX: TOP PROGRESS BAR PLUS GLOBAL BACK TO TOP BUTTON
export default function ScrollProgress() {
  const { progress, visible } = useScrollProgress();

  return (
    <LazyMotion features={domAnimation} strict>
      <m.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[95] h-1 w-full bg-gradient-to-r from-brand-fill to-brand print:hidden"
        style={{ scaleX: progress, transformOrigin: "left" }}
      />
      <BackToTop progress={progress} visible={visible} />
    </LazyMotion>
  );
}