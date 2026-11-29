import { FiArrowRight, FiCheckCircle } from "react-icons/fi";
import ButtonLink from "@/src/components/ui/ButtonLink";
import DownloadButton from "@/src/components/ui/DownloadButton";
import Reveal from "@/src/components/ui/Reveal";
import TextReveal from "@/src/components/motion/TextReveal";
import ParticleBackground from "@/src/components/effects/ParticleBackground";

const promises = ["18+ only", "Verified results", "Rules published upfront"];

export default function FinalCtaSection() {
  return (
    <section className="snap-section relative overflow-hidden border-t border-border-subtle">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20">
        <div className="absolute inset-0 bg-linear-to-br from-soft-blue-soft via-background to-brand-soft/70" />
        <div className="glow-brand absolute -top-40 left-1/2 size-[34rem] -translate-x-1/2 opacity-70" />
        <div className="glow-success absolute -right-32 -bottom-40 size-[28rem] opacity-70" />
        <div className="grid-backdrop absolute inset-0 opacity-25" />
      </div>

      <ParticleBackground
        preset="cta"
        className="[mask-image:linear-gradient(to_bottom,black_0%,black_24%,transparent_40%,transparent_64%,black_84%,black_100%)]"
      />

      <div className="container-page py-20 sm:py-24 lg:py-28">
        <Reveal className="surface-card mx-auto max-w-4xl rounded-[2rem] px-6 py-12 text-center shadow-soft sm:px-12 sm:py-16">
          <p className="eyebrow mb-4 justify-center">
            <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-brand-fill ring-2 ring-brand-soft" />
            Your next match
          </p>

          <h2 className="text-[clamp(2.2rem,5vw,4rem)] leading-[1.02] font-bold tracking-[-0.05em]">
            <TextReveal as="span" text="Ready Ho?" className="block" />
            <span className="block text-emphasis">
              Let&apos;s Enter The Battle.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-7 text-muted-foreground">
            Squad ko call karo, loadout set karo, aur agla match lock karo. The
            arena is waiting.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row sm:items-start">
            <ButtonLink
              href="/tournaments"
              className="w-full sm:w-auto"
              icon={
                <FiArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                />
              }
            >
              Explore Tournaments
            </ButtonLink>

            <DownloadButton
              label="Download Android App"
              variant="secondary"
              showMeta={false}
              className="w-full sm:w-auto"
            />
          </div>

          <ul className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-medium text-blue-grey">
            {promises.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <FiCheckCircle aria-hidden="true" className="size-3.5 text-success" />
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
