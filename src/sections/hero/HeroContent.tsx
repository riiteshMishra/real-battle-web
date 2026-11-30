import Reveal from "@/src/components/ui/Reveal";
import TextReveal from "@/src/components/motion/TextReveal";
import { FiSmartphone, FiUsers, FiZap } from "react-icons/fi";

const points = [
  { icon: FiSmartphone, label: "Android app", tone: "text-brand" },
  {
    icon: FiUsers,
    label: "Solo · Squad · Clash Squad",
    tone: "text-blue-grey",
  },
  { icon: FiZap, label: "Free-entry scrims", tone: "text-success" },
];

export default function HeroContent() {
  // FIX: KEEP LCP PARAGRAPH AS PLAIN HTML (NO ANIMATION) FOR FAST PAINT
  return (
    <>
      <Reveal initial={false}>
        <p className="glass-chip inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[10px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
          <span className="relative flex size-1.5">
            <span className="animate-battle-pulse absolute inline-flex size-full rounded-full bg-brand-fill" />
            <span className="relative inline-flex size-1.5 rounded-full bg-brand-fill ring-2 ring-brand-soft" />
          </span>
          India&apos;s competitive gaming arena
        </p>

        <h1
          id="hero-title"
          className="mt-9 text-[clamp(3rem,7vw,5.6rem)] leading-[0.94] font-bold tracking-[-0.055em] text-foreground"
        >
          <TextReveal as="span" text="Play. Compete." className="block" initial={false} />
          <span className="block text-brand">
            <TextReveal as="span" text="Win." className="inline-block" initial={false} />
            <span
              aria-hidden="true"
              className="ml-2 inline-block h-2.5 w-2.5 translate-y-[-0.35em] rounded-full bg-brand-fill align-middle sm:h-3.5 sm:w-3.5"
            />
          </span>
        </h1>

        <p className="mt-5 text-[11px] font-bold tracking-[0.26em] text-brand uppercase">
          Game Khelo. Battle Jeeto.
        </p>
      </Reveal>

      <p className="mt-7 max-w-xl text-[15px] leading-[1.8] text-muted-foreground sm:text-[16px]">
        Your game, your strategy, your moment. Free Fire solo, squad aur Clash
        Squad tournaments — ek hi arena mein. Room details app mein, results
        verified, aur har move counts.
      </p>

      <Reveal initial={false} delay={120}>
        <ul className="mt-9 flex flex-wrap items-center gap-3">
          {points.map((point) => {
            const Icon = point.icon;
            return (
              <li
                key={point.label}
                className="glass-chip inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[11px] font-medium text-muted-foreground"
              >
                <Icon aria-hidden="true" className={`size-3.5 ${point.tone}`} />
                {point.label}
              </li>
            );
          })}
        </ul>
      </Reveal>
    </>
  );
}
