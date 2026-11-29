"use client";

import type { ReactNode } from "react";
import { ParticlesProvider } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";

/** One engine, initialized once with the slim bundle for every particle layer. */
const initEngine = async (engine: Parameters<typeof loadSlim>[0]) => {
  await loadSlim(engine);
};

export default function ParticlesRoot({ children }: { children: ReactNode }) {
  return <ParticlesProvider init={initEngine}>{children}</ParticlesProvider>;
}
