import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  compact?: boolean;
}

/** Brand lockup using the official Real Battle logo asset. */
export default function Logo({ className, compact = false }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label={compact ? "Real Battle — home" : undefined}
      className="group inline-flex items-center gap-2.5"
    >
      <span className="border-brand/30 bg-brand-soft group-hover:border-brand relative flex size-9 items-center justify-center overflow-hidden rounded-xl border transition-colors">
        <Image
          src="/real-battle.avif"
          alt=""
          width={28}
          height={28}
          className="size-8 object-contain"
        />
      </span>

      {!compact && (
        <span
          className={cn("flex flex-col leading-none select-none", className)}
        >
          <span className="font-heading text-lg font-black tracking-tight text-slate-900 uppercase">
            REAL <span className="text-[#ff1414]">BATTLE</span>
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[9px] font-extrabold tracking-[0.28em] text-[#ff1414] uppercase">
            <span className="h-0.5 w-3 rounded-full bg-[#ff1414]" />
            ESPORTS
          </span>
        </span>
      )}
    </Link>
  );
}
