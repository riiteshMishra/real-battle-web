"use client";

import type { ReactNode } from "react";
import { ParticlesProvider } from "@tsparticles/react";

// FIX: DYNAMICALLY IMPORT SLIM BUNDLE TO KEEP IT OUT OF THE MAIN CHUNK
/** One engine, initialized once with the slim bundle for every particle layer. */
const initEngine = async (engine: unknown) => {
  const { loadSlim } = await import("@tsparticles/slim");
  await loadSlim(engine as Parameters<typeof loadSlim>[0]);
};

export default function ParticlesRoot({ children }: { children: ReactNode }) {
  return <ParticlesProvider init={initEngine}>{children}</ParticlesProvider>;
}
