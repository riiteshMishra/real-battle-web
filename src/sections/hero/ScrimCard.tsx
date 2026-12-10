import Link from "next/link";
import { FiArrowUpRight, FiClock } from "react-icons/fi";
import { GiCrosshair } from "react-icons/gi";

/** Compact bento tile: free daily practice lobby. */
export default function ScrimCard() {
  return (
    <Link
      href="/tournaments"
      className="group flex h-full flex-col rounded-2xl border border-white/10 bg-card/80 p-3.5 shadow-card transition-colors hover:border-brand/40 hover:bg-elevated focus-visible:outline-brand sm:p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-yellow/10 text-yellow">
          <GiCrosshair aria-hidden="true" className="size-4" />
        </span>
        <span className="rounded-full border border-success/30 bg-success-soft px-1.5 py-0.5 text-[7px] font-bold tracking-wider text-success uppercase">
          Open
        </span>
      </div>

      <p className="mt-3 text-[11px] leading-tight font-semibold text-foreground sm:text-xs">
        Daily Free Scrims
      </p>
      <p className="mt-1 text-[9px] leading-snug text-muted-foreground sm:text-[10px]">
        Top fragger bonus
      </p>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
        <span className="inline-flex items-center gap-1 text-[8px] text-muted-foreground sm:text-[9px]">
          <FiClock aria-hidden="true" className="size-2.5" />
          6:30 PM IST
        </span>
        <FiArrowUpRight
          aria-hidden="true"
          className="size-3 text-brand transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </div>
    </Link>
  );
}
