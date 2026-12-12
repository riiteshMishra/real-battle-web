"use client";

import { memo, useCallback, useId, useMemo, useRef, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  createParticleOptions,
  type ParticleDevice,
  type ParticlePreset,
} from "@/src/components/effects/particle-presets";

// Provider + <Particles> stay inside this lazy, client-only leaf so engine
// loading can never affect the server-rendered page around it.
const ParticlesEngine = dynamic(() => import("./ParticlesEngine"), {
  ssr: false,
});

function subscribeToViewport(onChange: () => void) {
  const mobile = window.matchMedia("(max-width: 767px)");
  const tablet = window.matchMedia("(max-width: 1023px)");
  mobile.addEventListener("change", onChange);
  tablet.addEventListener("change", onChange);
  return () => {
    mobile.removeEventListener("change", onChange);
    tablet.removeEventListener("change", onChange);
  };
}

function getDevice(): ParticleDevice {
  if (window.matchMedia("(max-width: 767px)").matches) return "mobile";
  if (window.matchMedia("(max-width: 1023px)").matches) return "tablet";
  return "desktop";
}

interface ParticleBackgroundProps {
  preset: ParticlePreset;
  className?: string;
  intensity?: number;
  interactive?: boolean;
}

/**
 * Desktop/tablet particle layer. Mounted by the gate below only when the
 * device is not mobile, so on phones none of these hooks (in-view observer,
 * reduced-motion subscription, options memo) ever run.
 */
function ParticleLayer({
  preset,
  className,
  intensity = 1,
  interactive,
  device,
}: ParticleBackgroundProps & { device: Exclude<ParticleDevice, "mobile"> }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapperRef, { margin: "180px" });
  const reduceMotion = useReducedMotion();
  const rawId = useId();
  const id = useMemo(() => `rb-particles-${rawId.replace(/:/g, "")}`, [rawId]);

  const canInteract =
    interactive ?? (preset === "hero" || preset === "cta");

  const options = useMemo(
    () => createParticleOptions(preset, device, canInteract),
    [canInteract, device, preset],
  );

  const onLoaded = useCallback(() => undefined, []);

  if (reduceMotion) return null;

  return (
    <motion.div
      ref={wrapperRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden",
        className,
      )}
      initial={{ opacity: 0 }}
      animate={{ opacity: inView ? intensity : 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {inView && (
        <ParticlesEngine
          id={id}
          options={options}
          particlesLoaded={onLoaded}
          className="pointer-events-none absolute inset-0 size-full"
        />
      )}
    </motion.div>
  );
}

/**
 * Mobile gate: the only hook that runs on phones is the viewport store
 * below. Mobile renders nothing and never mounts `ParticleLayer`.
 */
function ParticleBackground(props: ParticleBackgroundProps) {
  const device = useSyncExternalStore(
    subscribeToViewport,
    getDevice,
    (): ParticleDevice => "desktop",
  );

  if (device === "mobile") return null;

  return <ParticleLayer {...props} device={device} />;
}

export default memo(ParticleBackground);
