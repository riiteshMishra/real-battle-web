"use client";

import { Particles, ParticlesProvider } from "@tsparticles/react";
import type { ISourceOptions } from "@tsparticles/engine";

// Dynamically import the slim bundle to keep it out of the main chunk. The
// init callback must stay module-level/stable: ParticlesProvider throws if it
// changes across the app lifecycle.
const initEngine = async (engine: unknown) => {
  const { loadSlim } = await import("@tsparticles/slim");
  await loadSlim(engine as Parameters<typeof loadSlim>[0]);
};

interface ParticlesEngineProps {
  id?: string;
  options?: ISourceOptions;
  className?: string;
  particlesLoaded?: () => void;
}

/**
 * Leaf-scoped particle layer. The provider only wraps <Particles> itself —
 * never page children — so a slow engine init cannot blank or bail out the
 * server-rendered tree to client-side rendering.
 */
export default function ParticlesEngine({
  id,
  options,
  className,
  particlesLoaded,
}: ParticlesEngineProps) {
  return (
    <ParticlesProvider init={initEngine}>
      <Particles
        id={id}
        options={options}
        className={className}
        particlesLoaded={particlesLoaded}
      />
    </ParticlesProvider>
  );
}
