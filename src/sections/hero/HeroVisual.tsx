import Image from "next/image";
import {
  FiCheckCircle,
  FiLock,
  FiTarget,
} from "react-icons/fi";
import { GiTrophyCup } from "react-icons/gi";

const poster = "/Silver-Haired%20Tactical%20Warrior%20Poster.png";

const formats = [
  { label: "Solo Royale", tone: "bg-soft-blue-soft text-info" },
  { label: "Squad Classic", tone: "bg-mint-soft text-success" },
  { label: "Clash Squad 4v4", tone: "bg-brand-soft text-brand" },
] as const;

const trustSignals = [
  {
    icon: FiLock,
    title: "Room ID & password",
    detail: "released in the app after registration.",
    tile: "bg-soft-blue-soft",
    tone: "text-info",
  },
  {
    icon: FiCheckCircle,
    title: "Results checked",
    detail: "against match proof before rewards.",
    tile: "bg-mint-soft",
    tone: "text-success",
  },
  {
    icon: FiTarget,
    title: "Every kill counts",
    detail: "Rewards set per tournament.",
    tile: "bg-brand-soft",
    tone: "text-brand",
  },
] as const;

/** Artwork-led product preview. The board labels are not live tournament data. */
export default function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div
        aria-hidden="true"
        className="glow-blue absolute -inset-8 -z-10 rounded-full opacity-70"
      />
      <div
        aria-hidden="true"
        className="absolute -top-6 -left-6 -z-10 size-32 rounded-[2.5rem] border border-dashed border-soft-blue/80"
      />
      <div
        aria-hidden="true"
        className="absolute -right-4 -bottom-6 -z-10 size-24 rounded-3xl border border-mint/80 bg-white/40"
      />

      <div className="glass-panel relative overflow-hidden rounded-[2.2rem] p-2.5 sm:p-3">
        <div className="relative aspect-square overflow-hidden rounded-[1.7rem] bg-soft-blue sm:aspect-[5/4]">
          <Image
            src={poster}
            alt="Silver-haired tactical warrior from the Real Battle light-theme artwork"
            fill
            priority
            sizes="(max-width: 1024px) 92vw, 44vw"
            className="object-cover object-center"
          />

          <div className="glass-chip absolute top-4 left-4 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[9px] font-bold tracking-[0.18em] text-navy uppercase">
            <span className="size-2 rounded-full bg-brand-fill ring-2 ring-brand-soft" />
            Live arena
          </div>
        </div>
      </div>

      <div className="animate-float-soft glass-chip absolute -top-5 -right-3 hidden items-center gap-2.5 rounded-2xl px-4 py-3 sm:flex motion-reduce:animate-none">
        <GiTrophyCup aria-hidden="true" className="size-4 text-success" />
        <span>
          <span className="block text-[10px] font-bold text-foreground">
            Verified results
          </span>
          <span className="block text-[9px] text-dim">Checked before rewards</span>
        </span>
      </div>

      <div className="glass-panel mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-2xl px-5 py-4 sm:px-6">
        <p className="text-[9px] font-bold tracking-[0.2em] text-brand uppercase">
          Pick your battle
        </p>

        <div className="flex flex-wrap gap-2">
          {formats.map((format) => (
            <span
              key={format.label}
              className={`rounded-full border border-white/80 bg-white/75 px-3 py-1.5 text-[9px] font-bold tracking-wide shadow-card ${format.tone}`}
            >
              {format.label}
            </span>
          ))}
        </div>
      </div>

      <div className="glass-panel mt-6 grid gap-5 rounded-2xl p-5 sm:grid-cols-3 sm:gap-4 sm:p-6">
        {trustSignals.map((signal) => {
          const Icon = signal.icon;
          return (
            <div key={signal.title} className="flex items-start gap-2.5">
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${signal.tile}`}
              >
                <Icon aria-hidden="true" className={`size-3.5 ${signal.tone}`} />
              </span>
              <p className="text-[10px] leading-[1.6] text-muted-foreground">
                <span className="font-semibold whitespace-nowrap text-foreground">
                  {signal.title}
                </span>{" "}
                {signal.detail}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
