"use client";

import { motion } from "framer-motion";
import type { IconType } from "react-icons";
import type { ReactNode } from "react";
import { baseTransition, viewportOnce } from "@/src/lib/motion";

interface StepCardProps {
  id: string;
  title: string;
  description: string;
  icon: IconType;
  connector?: ReactNode;
  index?: number;
  active?: boolean;
}

const tileTones = [
  "bg-soft-blue-soft",
  "bg-mint-soft",
  "bg-brand-soft",
  "bg-soft-blue-soft",
];
const iconTones = ["text-info", "text-success", "text-brand", "text-info"];

/** One numbered step in the platform journey. */
export default function StepCard({
  id,
  title,
  description,
  icon: Icon,
  connector,
  index = 0,
  active = false,
}: StepCardProps) {
  const tone = index % tileTones.length;

  return (
    <motion.li
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ ...baseTransition, delay: index * 0.08 }}
      className="relative"
    >
      {connector}

      <motion.span
        aria-hidden="true"
        className="absolute top-9 left-1/2 z-10 hidden size-3 -translate-x-1/2 rounded-full border-2 border-white bg-brand-fill shadow-card lg:block"
        animate={{ scale: active ? 1.15 : 0.7, opacity: active ? 1 : 0.45 }}
        transition={{ duration: 0.35 }}
      />

      <div className="surface-card relative h-full overflow-hidden rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1 motion-reduce:transform-none">
        <span
          aria-hidden="true"
          className="absolute -top-3 right-3 font-heading text-6xl leading-none font-bold text-soft-blue-ink"
        >
          {id}
        </span>

        <motion.span
          className={`relative flex size-12 items-center justify-center rounded-2xl ${tileTones[tone]}`}
          animate={{ scale: active ? 1.06 : 1 }}
          transition={{ duration: 0.35 }}
        >
          <Icon aria-hidden="true" className={`size-5 ${iconTones[tone]}`} />
        </motion.span>

        <p className="relative mt-7 text-[10px] font-bold tracking-[0.24em] text-brand uppercase">
          Step {id}
        </p>

        <h3 className="relative mt-2 text-lg font-bold text-foreground">
          {title}
        </h3>

        <p className="relative mt-2 text-[13px] leading-6 text-muted-foreground">
          {description}
        </p>
      </div>
    </motion.li>
  );
}
