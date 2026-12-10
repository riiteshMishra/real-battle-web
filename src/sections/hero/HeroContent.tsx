import Reveal from "@/src/components/ui/Reveal";
import TextReveal from "@/src/components/motion/TextReveal";
import { FiShield, FiUsers, FiZap } from "react-icons/fi";

const highlights = [
  {
    icon: FiUsers,
    title: "Solo · Squad · CS",
    subtitle: "Daily custom lobbies",
    tone: "text-brand",
  },
  {
    icon: FiShield,
    title: "100% Fair-Play",
    subtitle: "Verified match results",
    tone: "text-success",
  },
  {
    icon: FiZap,
    title: "Free & Paid Scrims",
    subtitle: "Fast reward payouts",
    tone: "text-blue-grey",
  },
];

export default function HeroContent() {
  return (
    <>
      <Reveal initial={false}>
        <h1
          id="hero-title"
          className="text-foreground text-center text-[clamp(2.75rem,5.5vw,5.1rem)] leading-[0.95] font-bold tracking-tighter sm:text-start"
        >
          <TextReveal
            as="span"
            text="Real Battle"
            className="block"
            initial={false}
          />

          <TextReveal
            as="span"
            text="Free Fire eSports"
            className="inline-block text-[#fb3e0f]"
            initial={false}
          />
        </h1>
        <p className="mt-3 text-[10px] font-bold tracking-[0.26em] text-[#000000] uppercase">
          No Luck. Sirf Pure Skill Ki Jeet...........
        </p>
      </Reveal>

      <p className="text-muted-foreground mt-4 max-w-xl text-justify text-[15px] leading-[1.75] sm:text-[15px]">
        Free Fire Solo, Squad aur Clash Squad tournaments — ab ek hi verified
        arena mein. Match se pehle Room ID &amp; Password seedha app mein,
        anti-cheat monitoring, aur har kill-rank ka transparent reward.
      </p>

      <Reveal initial={false} delay={150}>
        <ul className="mt-8 flex max-w-xl flex-wrap gap-2">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.title}
                className="glass-chip flex w-fit items-start gap-2.5 rounded-2xl px-3.5 py-3"
              >
                <Icon
                  aria-hidden="true"
                  className={`mt-0.5 size-3 shrink-0 ${item.tone}`}
                />
                <div className="min-w-0">
                  <p className="text-foreground text-[12px] leading-tight font-semibold uppercase">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-left text-[10px] leading-snug capitalize">
                    {item.subtitle}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </>
  );
}
