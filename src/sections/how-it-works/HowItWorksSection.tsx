"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiAward,
  FiCrosshair,
  FiKey,
  FiSearch,
} from "react-icons/fi";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import Container from "@/src/components/ui/Container";
import ParticleBackground from "@/src/components/effects/ParticleBackground";
import SectionHeading from "@/src/components/ui/SectionHeading";
import StepCard from "@/src/sections/how-it-works/StepCard";

const steps = [
  {
    id: "01",
    title: "Choose Your Battle",
    icon: FiSearch,
    description:
      "Apna mode select karo. Format, entry fee aur rules pehle check karo — phir slot lock karo.",
  },
  {
    id: "02",
    title: "Get Room Details",
    icon: FiKey,
    description:
      "Registration ke baad Room ID aur password app ke dashboard mein milte hain. Match se pehle ready rehna.",
  },
  {
    id: "03",
    title: "Enter The Arena",
    icon: FiCrosshair,
    description:
      "Room join karo, strategy lagao aur apna best gameplay dikhao. Har kill aur placement matter karta hai.",
  },
  {
    id: "04",
    title: "Results & Rewards",
    icon: FiAward,
    description:
      "Verification complete hone ke baad eligible rewards aur withdrawal options app mein check karo.",
  },
] as const;

export default function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 78%", "end 45%"],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const [activeIndex, setActiveIndex] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.max(
      0,
      Math.min(steps.length - 1, Math.ceil(value * steps.length) - 1),
    );
    setActiveIndex((current) => (current === next ? current : next));
  });

  return (
    <motion.section
      ref={sectionRef}
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="section-space relative isolate overflow-hidden"
    >
      <Container>
        <SectionHeading
          eyebrow="How it works"
          title={
            <span id="how-it-works-title">
              Join Karo. Room Lo.
              <br />
              <span className="text-emphasis">Match Khelo. Jeeto.</span>
            </span>
          }
          description="Chaar simple steps — app se arena tak. No confusing lobby links, no hidden process."
          action={
            <Link
              href="/tournaments"
              className="group inline-flex items-center gap-2 text-[13px] font-semibold text-foreground transition-colors hover:text-brand"
            >
              See open matches
              <FiArrowRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          }
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-52 hidden h-16 lg:block"
        >
          <motion.div
            className="absolute inset-0"
            animate={{ opacity: activeIndex > 0 ? 0.9 : 0.5 }}
            transition={{ duration: 0.5 }}
          >
            <ParticleBackground preset="timeline" />
          </motion.div>
        </div>

        <ol className="relative mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          <div
            aria-hidden="true"
            className="absolute top-10 right-[8%] left-[8%] hidden h-0.5 origin-left lg:block"
          >
            <div className="absolute inset-0 bg-soft-blue/70" />
            <motion.div
              style={{ scaleX: lineScale }}
              className="absolute inset-0 origin-left bg-brand-fill"
            />
          </div>

          {steps.map((step, index) => (
            <StepCard
              key={step.id}
              id={step.id}
              title={step.title}
              description={step.description}
              icon={step.icon}
              index={index}
              active={index <= activeIndex}
            />
          ))}
        </ol>
      </Container>
    </motion.section>
  );
}
