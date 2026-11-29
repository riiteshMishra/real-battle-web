import HeroBackground from "@/src/sections/hero/HeroBackground";
import HeroContent from "@/src/sections/hero/HeroContent";
import HeroActions from "@/src/sections/hero/HeroActions";
import HeroVisual from "@/src/sections/hero/HeroVisual";
import Reveal from "@/src/components/ui/Reveal";
import ParticleBackground from "@/src/components/effects/ParticleBackground";
import ParallaxVisual from "@/src/components/motion/ParallaxVisual";

export default function HeroSection() {
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="snap-section relative isolate overflow-hidden"
    >
      <HeroBackground />
      <div className="hero-vignette pointer-events-none absolute inset-0 -z-10" />
      <ParticleBackground preset="hero" />

      <div className="container-page relative pt-16 pb-20 sm:pt-20 lg:pt-28 lg:pb-32">
        <div className="grid items-center gap-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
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
