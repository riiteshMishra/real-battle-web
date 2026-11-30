"use client";

import dynamic from "next/dynamic";

// FIX: CLIENT-ONLY LOADER KEEPS SCROLL PROGRESS OUT OF SSR AND INITIAL BUNDLE
const ScrollProgress = dynamic(
  () => import("./ScrollProgress"),
  { ssr: false },
);

export default function ScrollProgressLoader() {
  return <ScrollProgress />;
}