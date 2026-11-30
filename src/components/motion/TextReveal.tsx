"use client";

import { Fragment } from "react";
import { motion } from "framer-motion";
import {
  staggerContainer,
  viewportOnce,
  wordReveal,
} from "@/src/lib/motion";

type Tag = "h1" | "h2" | "h3" | "p" | "span" | "div";

const tags = {
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  p: motion.p,
  span: motion.span,
  div: motion.div,
} as const;

interface TextRevealProps {
  text: string;
  as?: Tag;
  className?: string;
  delay?: number;
  // FIX: ALLOW ABOVE-THE-FOLD TEXT TO RENDER VISIBLE FOR LCP
  initial?: "hidden" | false;
}

/** Word-by-word scroll reveal. Words remain real DOM text for SEO/a11y. */
export default function TextReveal({
  text,
  as = "span",
  className,
  delay = 0,
  initial = "hidden",
}: TextRevealProps) {
  const MotionTag = tags[as] as typeof motion.div;
  const words = text.split(" ");

  return (
    <MotionTag
      className={className}
      variants={staggerContainer}
      custom={delay / 1000}
      initial={initial === false ? false : "hidden"}
      whileInView="visible"
      viewport={viewportOnce}
    >
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <motion.span variants={wordReveal} className="inline-block">
              {word}
            </motion.span>
          </span>
          {index < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </MotionTag>
  );
}
