"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight, FiClock, FiMapPin } from "react-icons/fi";
import { cn } from "@/lib/utils";
import { ease } from "@/src/lib/motion";
import { formatInr, heroMatchModes } from "./hero-match-data";

function LivePulse() {
  const reduceMotion = useReducedMotion();

  return (
    <span className="relative flex size-2" aria-hidden="true">
      {!reduceMotion && (
        <motion.span
          className="bg-success absolute inline-flex size-full rounded-full"
          animate={{ opacity: [0.55, 0, 0.55], scale: [1, 2.2, 1] }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
      <span className="bg-success relative inline-flex size-2 rounded-full" />
    </span>
  );
}

function MatchCountdown({ seconds }: { seconds: number }) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining((value) => (value <= 1 ? 0 : value - 1));
    }, 1000);

    return () => window.clearInterval(id);
  }, []);

  const minutes = Math.floor(remaining / 60);
  const secs = remaining % 60;

  return (
    <span className="tabular-nums">
      {minutes}m {secs.toString().padStart(2, "0")}s
    </span>
  );
}

function MetricCell({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-muted-foreground text-[8px] font-semibold tracking-[0.12em] uppercase">
        {label}
      </p>
      <div className="text-foreground mt-1 flex h-5 items-center text-sm font-bold tabular-nums sm:text-[15px]">
        {children}
      </div>
    </div>
  );
}

export default function FeaturedMatchCard() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduceMotion = useReducedMotion();

  const activeMode = heroMatchModes[activeIndex];
  const fillPercent = Math.round(
    (activeMode.slotsFilled / activeMode.slotsTotal) * 100,
  );

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex = index;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % heroMatchModes.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + heroMatchModes.length) % heroMatchModes.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = heroMatchModes.length - 1;
    }

    if (nextIndex !== index) {
      event.preventDefault();
      setActiveIndex(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="bg-card/80 shadow-card relative h-full overflow-hidden rounded-2xl border border-white/10 p-4 sm:p-5">
      <div
        aria-hidden="true"
        className="bg-brand-soft pointer-events-none absolute -top-24 -right-20 size-52 rounded-full blur-3xl"
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <span className="text-success inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.18em] uppercase">
            <LivePulse />
            Live Match
          </span>
          <span className="text-muted-foreground text-[9px] font-semibold tracking-[0.14em] uppercase">
            Room ID auto
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Featured match mode"
          className="mt-3 grid grid-cols-3 gap-1 rounded-full border border-white/10 bg-white/3 p-1"
        >
          {heroMatchModes.map((mode, index) => {
            const selected = index === activeIndex;

            return (
              <button
                key={mode.id}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`mode-tab-${mode.id}`}
                aria-selected={selected}
                aria-controls="featured-match-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={cn(
                  "inline-flex h-8 items-center justify-center rounded-full px-1 text-[10px] font-semibold whitespace-nowrap transition-colors sm:text-[11px]",
                  selected
                    ? "bg-brand-soft text-brand"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        <div
          id="featured-match-panel"
          role="tabpanel"
          aria-labelledby={`mode-tab-${activeMode.id}`}
          className="mt-4"
        >
          <div className="flex min-h-10 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="text-foreground inline-flex h-6 w-22 items-center justify-center gap-1 rounded-md border border-white/10 bg-white/4 px-1.5 text-[9px] font-semibold tracking-wide uppercase">
                <FiMapPin
                  aria-hidden="true"
                  className="text-brand size-2.5 shrink-0"
                />
                <span className="truncate">{activeMode.map}</span>
              </span>
              <span className="text-muted-foreground inline-flex h-6 w-9 items-center justify-center rounded-md border border-white/10 bg-white/4 text-[9px] font-semibold tracking-wide uppercase">
                {activeMode.perspective}
              </span>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-muted-foreground text-[8px] font-semibold tracking-[0.14em] uppercase">
                Starts in
              </p>
              <p className="text-foreground mt-0.5 text-xs font-bold sm:text-sm">
                <MatchCountdown
                  key={activeMode.id}
                  seconds={activeMode.startsInSeconds}
                />
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-white/3 p-2.5 sm:p-3">
            <MetricCell label="Prize Pool">
              {formatInr(activeMode.prizePool)}
            </MetricCell>
            <MetricCell label="Per Kill">
              {formatInr(activeMode.perKill)}
            </MetricCell>
            <MetricCell label="Entry Fee">
              {activeMode.entryFee === 0 ? (
                <span className="bg-yellow/15 text-yellow rounded px-1.5 py-0.5 text-[8px] font-bold tracking-wide uppercase">
                  Free
                </span>
              ) : (
                formatInr(activeMode.entryFee)
              )}
            </MetricCell>
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between text-[9px]">
              <span className="text-muted-foreground">
                <span className="text-foreground font-bold tabular-nums">
                  {activeMode.slotsFilled} / {activeMode.slotsTotal}
                </span>{" "}
                Slots filled
              </span>
              <span className="text-brand font-semibold tabular-nums">
                {fillPercent}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Slots filled"
              aria-valuemin={0}
              aria-valuemax={activeMode.slotsTotal}
              aria-valuenow={activeMode.slotsFilled}
              aria-valuetext={`${activeMode.slotsFilled} of ${activeMode.slotsTotal} slots filled`}
              className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10"
            >
              <motion.div
                className="from-brand to-success h-full rounded-full bg-linear-to-r"
                initial={false}
                animate={{ width: `${fillPercent}%` }}
                transition={
                  reduceMotion ? { duration: 0 } : { duration: 0.55, ease }
                }
              />
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2">
              <span className="text-muted-foreground inline-flex items-center gap-1 text-[8px] sm:text-[9px]">
                <FiClock aria-hidden="true" className="size-2.5" />
                Room ID 15m before
              </span>

              <Link
                href={activeMode.joinHref}
                className="group bg-brand-fill text-brand-foreground hover:bg-brand-hover focus-visible:outline-brand inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[9px] font-bold transition-colors sm:text-[10px]"
              >
                Join Match
                <FiArrowUpRight
                  aria-hidden="true"
                  className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
