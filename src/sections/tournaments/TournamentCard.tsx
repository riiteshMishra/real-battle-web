import Link from "next/link";
import Image from "next/image";
import {
  FiArrowRight,
  FiAward,
  FiClock,
  FiMapPin,
  FiTarget,
  FiUsers,
  FiZap,
} from "react-icons/fi";
import { GiCrossedSwords, GiTrophyCup } from "react-icons/gi";
import type { IconType } from "react-icons";
import { cn } from "@/lib/utils";
import {
  resolveTournamentThumbnail,
  type Tournament,
  type TournamentMode,
  type TournamentStatus,
} from "@/src/services/tournaments/types";

const modeMeta: Record<TournamentMode, { label: string; icon: IconType }> = {
  solo: {
    label: "Solo BR",
    icon: FiTarget,
  },
  squad: {
    label: "Squad Classic",
    icon: GiCrossedSwords,
  },
  "clash-squad": {
    label: "Clash Squad 4v4",
    icon: GiTrophyCup,
  },
  scrim: {
    label: "Free Scrim",
    icon: FiZap,
  },
};

const statusMeta: Record<
  TournamentStatus,
  { label: string; className: string; dot: string }
> = {
  "registration-open": {
    label: "Open",
    className: "border-success/25 bg-success-soft text-success",
    dot: "bg-success",
  },
  "starting-soon": {
    label: "Starting soon",
    className: "border-brand/25 bg-brand-soft text-brand",
    dot: "bg-brand-fill",
  },
  live: {
    label: "Live",
    className: "border-live/25 bg-live-soft text-live",
    dot: "bg-live animate-battle-pulse",
  },
  completed: {
    label: "Completed",
    className: "border-border bg-elevated text-blue-grey",
    dot: "bg-blue-grey",
  },
};

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

interface TournamentCardProps {
  tournament: Tournament;
  isDemo?: boolean;
}

export default function TournamentCard({
  tournament,
  isDemo,
}: TournamentCardProps) {
  const mode = modeMeta[tournament.mode];
  const ModeIcon = mode.icon;
  const status = statusMeta[tournament.status];
  const isFreeEntry = tournament.entryFee === 0;
  const slotsLeft = Math.max(tournament.slotsTotal - tournament.slotsFilled, 0);
  const fillPercent = Math.min(
    Math.round((tournament.slotsFilled / tournament.slotsTotal) * 100),
    100,
  );
  const isFull = slotsLeft === 0;

  return (
    <Link
      href="/download"
      aria-label={`${tournament.title} — Download app to join`}
      className="group focus-visible:outline-brand block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <article className="border-border-subtle bg-card shadow-card group-hover:border-brand/30 group-hover:shadow-soft relative flex h-full flex-col overflow-hidden rounded-2xl border transition-all duration-300 group-hover:-translate-y-0.5 motion-reduce:transform-none">
        {/* 100% Clean Thumbnail Header */}
        <div className="border-border-subtle bg-navy relative aspect-16/8.5 w-full overflow-hidden border-b">
          <Image
            src={resolveTournamentThumbnail(tournament)}
            alt=""
            fill
            sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
            className="object-cover object-center transition-transform duration-100 group-hover:scale-105"
          />
        </div>

        {/* Compact Card Body */}
        <div className="flex flex-1 flex-col p-4">
          {/* Mode, Sample & Status Pills */}
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="border-border-subtle bg-elevated text-muted-foreground inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] uppercase">
              <ModeIcon aria-hidden="true" className="text-brand size-3" />
              {mode.label}
            </span>

            <div className="flex items-center gap-1.5">
              {isDemo && (
                <span className="border-border-subtle bg-elevated text-dim rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-[0.14em] uppercase">
                  Sample
                </span>
              )}
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                  status.className,
                )}
              >
                <span className={cn("size-1.5 rounded-full", status.dot)} />
                {status.label}
              </span>
            </div>
          </div>

          <h3 className="text-foreground group-hover:text-brand line-clamp-1 text-base leading-snug font-semibold transition-colors">
            {tournament.title}
          </h3>

          {/* Inline Map, Format & Schedule Row */}
          <dl className="text-muted-foreground mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            <div className="flex items-center gap-1">
              <FiMapPin
                aria-hidden="true"
                className="text-dim size-3 shrink-0"
              />
              <dt className="sr-only">Map</dt>
              <dd>{tournament.map}</dd>
            </div>
            <span aria-hidden="true" className="text-dim">
              •
            </span>
            <div className="flex items-center gap-1">
              <FiUsers
                aria-hidden="true"
                className="text-dim size-3 shrink-0"
              />
              <dt className="sr-only">Format</dt>
              <dd>{tournament.format}</dd>
            </div>
            <span aria-hidden="true" className="text-dim">
              •
            </span>
            <div className="flex items-center gap-1">
              <FiClock
                aria-hidden="true"
                className="text-dim size-3 shrink-0"
              />
              <dt className="sr-only">Schedule</dt>
              <dd>{tournament.scheduleLabel}</dd>
            </div>
          </dl>

          {/* Compact Prize + Entry + Kill/Booyah Strip */}
          <div className="border-border-subtle bg-elevated/80 mt-3 rounded-xl border p-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-dim text-[9px] font-semibold tracking-[0.14em] uppercase">
                  Prize pool
                </p>
                <p className="font-heading text-brand text-xl leading-tight font-bold tracking-tight">
                  {tournament.prizePool > 0
                    ? inr.format(tournament.prizePool)
                    : "Practice"}
                </p>
              </div>

              <div className="text-right">
                <p className="text-dim text-[9px] font-semibold tracking-[0.14em] uppercase">
                  Entry
                </p>
                <p className="text-foreground text-sm font-bold">
                  {isFreeEntry ? "Free" : inr.format(tournament.entryFee)}
                </p>
              </div>
            </div>

            {(tournament.perKill > 0 || tournament.booyahBonus > 0) && (
              <div className="border-border-subtle mt-2 flex items-center justify-between border-t pt-1.5 text-[11px]">
                <span className="text-muted-foreground inline-flex items-center gap-1">
                  <FiTarget aria-hidden="true" className="text-brand size-3" />
                  Per kill:{" "}
                  <strong className="text-foreground font-semibold">
                    {tournament.perKill > 0
                      ? inr.format(tournament.perKill)
                      : "—"}
                  </strong>
                </span>
                <span className="text-muted-foreground inline-flex items-center gap-1">
                  <FiAward aria-hidden="true" className="text-success size-3" />
                  Booyah:{" "}
                  <strong className="text-foreground font-semibold">
                    {tournament.booyahBonus > 0
                      ? inr.format(tournament.booyahBonus)
                      : "—"}
                  </strong>
                </span>
              </div>
            )}
          </div>

          {/* Compact Slots Bar + CTA */}
          <div className="mt-auto pt-3">
            <div className="text-dim flex items-center justify-between text-[11px]">
              <span>
                <strong className="text-foreground font-semibold">
                  {tournament.slotsFilled}
                </strong>
                /{tournament.slotsTotal} joined
              </span>
              <span>{isFull ? "Full" : `${slotsLeft} left`}</span>
            </div>

            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={fillPercent}
              aria-label={`${tournament.title} slots filled`}
              className="bg-surface mt-1.5 h-1.5 overflow-hidden rounded-full"
            >
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-700",
                  fillPercent > 85 ? "bg-brand-fill" : "bg-success-fill",
                )}
                style={{ width: `${fillPercent}%` }}
              />
            </div>

            <span className="bg-brand-fill text-brand-foreground shadow-cta group-hover:bg-brand-hover mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors">
              {isFull
                ? "Join waitlist in app"
                : isFreeEntry
                  ? "Join free in app"
                  : "Register in app"}
              <FiArrowRight
                aria-hidden="true"
                className="size-3.5 transition-transform group-hover:translate-x-0.5"
              />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
