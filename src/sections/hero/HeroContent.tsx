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
      {/* Mobile: opaque backing instead of backdrop blur over the hero artwork (cheaper paint, same layout). */}
      <div className="max-sm:rounded-2xl max-sm:border max-sm:border-white/70 max-sm:bg-white/90 max-sm:p-4 max-sm:shadow-sm">
        <h1
          id="hero-title"
          className="text-foreground text-center text-[clamp(2.75rem,5.5vw,5.1rem)] leading-[0.95] font-bold tracking-tighter sm:text-start"
        >
          <span className="block">Real Battle</span>
          <span className="inline-block text-[#fb3e0f]">Free Fire eSports</span>
        </h1>
        <p className="mt-3 text-[10px] font-bold tracking-[0.26em] text-black uppercase max-sm:text-slate-900">
          NO LUCK. SIRF PURE SKILL KI JEET.
        </p>

        <p className="text-muted-foreground mt-4 max-w-xl text-justify text-[15px] leading-[1.75] max-sm:font-medium max-sm:text-slate-800 sm:text-[15px]">
          Free Fire Solo, Squad aur Clash Squad tournaments — ab ek hi verified
          arena mein. Match se pehle Room ID &amp; Password seedha app mein,
          anti-cheat monitoring, aur har kill-rank ka transparent reward.
        </p>
      </div>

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
    </>
  );
}
