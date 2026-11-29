import {
  FiAward,
  FiCheckCircle,
  FiGrid,
  FiShield,
} from "react-icons/fi";
import Container from "@/src/components/ui/Container";
import Reveal from "@/src/components/ui/Reveal";
import CountUp from "@/src/components/motion/CountUp";
import type { IconType } from "react-icons";

/**
 * Verified platform facts only. There is no public feed for player totals,
 * reward totals or a player rating, so none are claimed here.
 */
const stats: {
  value: string;
  label: string;
  detail: string;
  icon: IconType;
  tile: string;
  iconTone: string;
  count?: number;
  suffix?: string;
}[] = [
  {
    value: "4",
    count: 4,
    label: "Battle formats",
    detail: "Solo, Squad, Clash Squad 4v4 and free-entry scrims",
    icon: FiGrid,
    tile: "bg-soft-blue-soft",
    iconTone: "text-info",
  },
  {
    value: "Free + paid",
    label: "Entry options",
    detail: "Entry fee is listed on each tournament before you join",
    icon: FiAward,
    tile: "bg-brand-soft",
    iconTone: "text-brand",
  },
  {
    value: "Verified",
    label: "Match results",
    detail: "Match proof is reviewed before rewards are released",
    icon: FiCheckCircle,
    tile: "bg-mint-soft",
    iconTone: "text-success",
  },
  {
    value: "18+",
    count: 18,
    suffix: "+",
    label: "Age rating",
    detail: "Adults only, unless a tournament states otherwise",
    icon: FiShield,
    tile: "bg-surface",
    iconTone: "text-blue-grey",
  },
];

export default function StatsSection() {
  return (
    <section aria-label="Real Battle at a glance" className="snap-section relative bg-surface py-14 sm:py-16">
      <Container>
        <Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="surface-card flex gap-4 rounded-3xl p-5 transition-transform duration-300 hover:-translate-y-1 motion-reduce:transform-none sm:p-6"
                >
                  <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${stat.tile}`}
                  >
                    <Icon aria-hidden="true" className={`size-5 ${stat.iconTone}`} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-heading text-xl leading-tight font-bold tracking-tight text-foreground sm:text-2xl">
                      {stat.count !== undefined ? (
                        <CountUp to={stat.count} suffix={stat.suffix} />
                      ) : (
                        stat.value
                      )}
                    </p>
                    <p className="mt-1 text-[11px] font-bold tracking-[0.14em] text-brand uppercase">
                      {stat.label}
                    </p>
                    <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                      {stat.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-5 text-center text-[11px] text-dim">
            Platform facts from published rules. Live player and reward totals are
            shown inside the app.
          </p>
        </Reveal>
      </Container>
    </section>
  );
}
