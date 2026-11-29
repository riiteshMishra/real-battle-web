"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { ease } from "@/src/lib/motion";

interface CountUpProps {
  to: number;
  suffix?: string;
}

/** Counts a verified number up once when it enters the viewport. */
export default function CountUp({ to, suffix = "" }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduceMotion = useReducedMotion();
  const [value, setValue] = useState(() => (reduceMotion ? to : 0));

  useEffect(() => {
    if (!inView || reduceMotion) return;

    const controls = animate(0, to, {
      duration: 1.1,
      ease,
      onUpdate: (latest) => setValue(Math.round(latest)),
    });

    return () => controls.stop();
  }, [inView, reduceMotion, to]);

  return (
    <span ref={ref}>
      <span aria-hidden="true">
        {value}
        {suffix}
      </span>
      <span className="sr-only">
        {to}
        {suffix}
      </span>
    </span>
  );
}
