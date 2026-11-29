import type { ISourceOptions } from "@tsparticles/engine";

/**
 * Real Battle particle presets — custom esports visuals, not a default preset.
 * Palette is restricted to the approved light-theme tokens:
 * soft blue #B3D9FF, mint #C8E6C9, yellow #FFC928 and white.
 */

export type ParticlePreset = "hero" | "ambient" | "timeline" | "cta";
export type ParticleDevice = "mobile" | "tablet" | "desktop";

const BLUE = "#B3D9FF";
const MINT = "#C8E6C9";
const YELLOW = "#FFC928";
const WHITE = "#FFFFFF";

const density: Record<ParticlePreset, Record<ParticleDevice, number>> = {
  hero: { desktop: 42, tablet: 28, mobile: 14 },
  ambient: { desktop: 14, tablet: 10, mobile: 6 },
  timeline: { desktop: 18, tablet: 12, mobile: 7 },
  cta: { desktop: 30, tablet: 20, mobile: 10 },
};

const speed: Record<ParticlePreset, number> = {
  hero: 0.32,
  ambient: 0.22,
  timeline: 0.28,
  cta: 0.42,
};

const linkDistance: Record<ParticlePreset, number> = {
  hero: 125,
  ambient: 90,
  timeline: 70,
  cta: 110,
};

/**
 * Creates memoizable options for a preset and device class.
 * `interactive` enables subtle cursor repulsion on desktop only.
 */
export function createParticleOptions(
  preset: ParticlePreset,
  device: ParticleDevice,
  interactive: boolean,
): ISourceOptions {
  const mobile = device === "mobile";
  const count = density[preset][device];
  const canInteract = interactive && !mobile;
  const colorSet =
    preset === "ambient" ? [BLUE, MINT, WHITE] : [BLUE, WHITE, MINT, YELLOW];

  return {
    fullScreen: { enable: false },
    fpsLimit: mobile ? 30 : 60,
    detectRetina: !mobile,
    pauseOnBlur: true,
    background: { color: { value: "transparent" } },
    particles: {
      number: { value: count, density: { enable: true, width: 1600 } },
      color: { value: colorSet },
      shape: {
        type: ["circle", "star"],
        options: { star: { sides: 5 } },
      },
      opacity: {
        value: {
          min: preset === "hero" || preset === "cta" ? 0.3 : 0.12,
          max:
            preset === "hero" || preset === "cta"
              ? 0.72
              : preset === "ambient"
                ? 0.3
                : 0.4,
        },
        animation: { enable: !mobile, speed: 0.25, sync: false },
      },
      size: {
        value: {
          min: preset === "hero" ? 1.2 : 1,
          max: preset === "hero" ? 5.5 : 3.2,
        },
      },
      rotate: {
        value: { min: 0, max: 360 },
        direction: "random",
        animation: { enable: !mobile, speed: 0.4 },
      },
      links: {
        enable: preset !== "ambient",
        distance: linkDistance[preset],
        color: BLUE,
        opacity: preset === "hero" ? 0.3 : preset === "cta" ? 0.24 : 0.12,
        width: 0.8,
      },
      move: {
        enable: true,
        direction: "top",
        speed: speed[preset],
        random: true,
        straight: false,
        outModes: { default: "out", top: "out", bottom: "out" },
      },
      groups: {
        orbs: {
          color: { value: BLUE },
          size: { value: { min: 4.5, max: 9 } },
          opacity: { value: { min: 0.12, max: 0.26 } },
          number: { value: preset === "hero" || preset === "cta" ? 7 : 4 },
          shape: { type: "circle" },
        },
        sparks: {
          color: { value: YELLOW },
          size: { value: { min: 0.9, max: 2 } },
          opacity: { value: { min: 0.45, max: 0.85 } },
          number: { value: preset === "ambient" ? 2 : 6 },
          shape: { type: "star" },
        },
      },
    },
    interactivity: {
      detectsOn: "window",
      events: {
        onHover: { enable: canInteract, mode: "repulse" },
        resize: { enable: true },
      },
      modes: {
        repulse: { distance: 90, duration: 0.9, factor: 0.18, speed: 0.4 },
      },
    },
  } as ISourceOptions;
}
