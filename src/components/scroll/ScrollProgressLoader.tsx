"use client";

import { lazy, Suspense, useSyncExternalStore } from "react";

// Lazy-loaded after mount to keep scroll progress out of the initial bundle.
// Mount-gating (instead of `dynamic(..., { ssr: false })`) avoids a
// CSR-bailout placeholder in server-rendered HTML.
const ScrollProgress = lazy(() => import("./ScrollProgress"));

const emptySubscribe = () => () => {};

export default function ScrollProgressLoader() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (!mounted) return null;

  return (
    <Suspense fallback={null}>
      <ScrollProgress />
    </Suspense>
  );
}
