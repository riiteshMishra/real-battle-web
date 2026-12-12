import Image from "next/image";
import { GiTrophyCup } from "react-icons/gi";
import PauseWhenOffscreen from "@/src/components/motion/PauseWhenOffscreen";

const poster = "/real-battle-avatar.avif";

const formats = [
  { label: "Solo Royale", tone: "bg-soft-blue-soft text-info" },
  { label: "Squad Classic", tone: "bg-mint-soft text-success" },
  { label: "Clash Squad 4v4", tone: "bg-brand-soft text-brand" },
] as const;

export default function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div
        aria-hidden="true"
        className="glow-blue absolute -inset-8 -z-10 rounded-full opacity-70"
      />
      {/* Decorative corner shapes: larger screens only. */}
      <div
        aria-hidden="true"
        className="border-soft-blue/80 absolute -top-6 -left-6 -z-10 hidden size-32 rounded-[2.5rem] border border-dashed sm:block"
      />
      <div
        aria-hidden="true"
        className="border-mint/80 absolute -right-4 -bottom-6 -z-10 hidden size-24 rounded-3xl border bg-white/40 sm:block"
      />

      <div className="glass-panel relative overflow-hidden rounded-[2.2rem] p-2.5 sm:p-3">
        {/* Animated Conic Shimmer inside Padding Frame. Hidden (not animated) below `sm` to cut mobile GPU/composite work; paused while offscreen via PauseWhenOffscreen; desktop animation unchanged while visible. */}
        <PauseWhenOffscreen
          ariaHidden
          className="pointer-events-none absolute -inset-1/2 hidden bg-[conic-gradient(from_0deg,transparent_0%,var(--color-brand,#2563eb)_20%,transparent_40%,var(--color-success,#10b981)_65%,transparent_85%)] opacity-35 motion-reduce:animate-none sm:block sm:animate-[spin_9s_linear_infinite]"
        />

        {/* Subtle Inner Frosted Bezel. Backdrop blur only at `sm` and up. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0.5 rounded-[2.05rem] bg-white/55 sm:backdrop-blur-md"
        />

        {/* Image Container */}
        <div className="bg-soft-blue relative aspect-square overflow-hidden rounded-[1.7rem] sm:aspect-5/4">
          <Image
            src={poster}
            alt="Silver-haired tactical warrior from the Real Battle light-theme artwork"
            fill
            priority
            decoding="async"
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 512px, 44vw"
            className="object-cover object-center transition-transform duration-700 ease-out hover:scale-103"
          />
        </div>
      </div>

      <PauseWhenOffscreen className="animate-float-soft glass-chip absolute -top-5 -right-3 hidden items-center gap-2.5 rounded-2xl px-4 py-3 motion-reduce:animate-none sm:flex">
        <GiTrophyCup aria-hidden="true" className="text-success size-4" />
      </PauseWhenOffscreen>

      <div className="glass-panel mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-2xl px-5 py-4 sm:px-6">
        <p className="text-brand text-[9px] font-bold tracking-[0.2em] uppercase">
          Pick your battle
        </p>

        <div className="flex flex-wrap gap-2">
          {formats.map((format) => (
            <span
              key={format.label}
              className={`shadow-card rounded-full border border-white/80 bg-white/75 px-3 py-1.5 text-[9px] font-bold tracking-wide ${format.tone}`}
            >
              {format.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
