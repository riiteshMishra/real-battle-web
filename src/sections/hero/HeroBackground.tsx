export default function HeroBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-20 overflow-hidden"
    >
      <div className="from-soft-blue-soft via-background to-background absolute inset-0 bg-linear-to-b" />

      <div className="glow-blue absolute -top-48 -left-40 size-152 opacity-90" />

      {/* Extra pastel glows are decorative on larger screens; hidden on mobile to reduce stacked paint layers. */}
      <div className="glow-brand absolute -top-24 -right-40 hidden size-128 opacity-70 sm:block" />

      <div className="glow-success absolute -right-24 -bottom-48 hidden size-136 opacity-80 sm:block" />

      <div className="grid-backdrop absolute inset-0 opacity-20 sm:opacity-30" />

      <div className="border-soft-blue absolute top-28 left-[8%] hidden size-20 rotate-12 rounded-3xl border bg-white/50 sm:block" />

      <div className="border-mint absolute top-52 right-[12%] hidden size-14 rounded-full border bg-white/60 sm:block" />

      <div className="border-yellow absolute bottom-24 left-[14%] hidden size-10 rounded-2xl border bg-white/70 sm:block" />
    </div>
  );
}
