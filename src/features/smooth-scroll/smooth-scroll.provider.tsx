"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

import { SMOOTH_SCROLL_ENABLED } from "./smooth-scroll.config";

const SmoothScrollRuntime = dynamic(
  () => import("./smooth-scroll.runtime"),
  { ssr: false },
);

/**
 * Keeps the server-rendered tree untouched. When the build-time flag is on,
 * the runtime is loaded as a separate client chunk; when it is off, Lenis is
 * never mounted and native scrolling remains in control.
 */
export default function SmoothScrollProvider({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      {children}
      {SMOOTH_SCROLL_ENABLED ? <SmoothScrollRuntime /> : null}
    </>
  );
}
