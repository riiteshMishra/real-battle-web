import Image from "next/image";
import HeroBackground from "@/src/sections/hero/HeroBackground";
import HeroContent from "@/src/sections/hero/HeroContent";
import HeroActions from "@/src/sections/hero/HeroActions";
import HeroVisual from "@/src/sections/hero/HeroVisual";
import Reveal from "@/src/components/ui/Reveal";
import dynamic from "next/dynamic";
import ParallaxVisual from "@/src/components/motion/ParallaxVisual";
import "./hero.css";

const ParticleBackground = dynamic(
  () => import("@/src/components/effects/ParticleBackground"),
);

export default function HeroSection() {
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden select-none"
    >
      <HeroBackground />

      <div className="hero-vignette pointer-events-none absolute inset-0 -z-10" />

      {/* Mobile-only Kelly artwork (< 640px), above the opaque background layers. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-135 overflow-hidden sm:hidden"
      >
        <Image
          src="/kelly.jpg"
          alt=""
          fill
          sizes="(max-width: 639px) 100vw, 0px"
          className="object-cover object-top opacity-65"
        />
      </div>

      <ParticleBackground preset="hero" />

      <div className="container-page relative z-10 px-5 py-12 sm:p-12">
        <div className="grid items-center gap-12 sm:gap-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          <div>
            <HeroContent />
            <HeroActions />
          </div>

          <ParallaxVisual className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <Reveal delay={180}>
              <HeroVisual />
            </Reveal>
          </ParallaxVisual>
        </div>
      </div>
    </section>
  );
}
