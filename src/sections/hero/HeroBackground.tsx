/** Light pastel stage. Decorative only — all gameplay artwork lives in HeroVisual. */
export default function HeroBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-20 overflow-hidden"
    >
      <div className="absolute inset-0 bg-linear-to-b from-soft-blue-soft via-background to-background" />
      <div className="glow-blue absolute -top-48 -left-40 size-[38rem] opacity-90" />
      <div className="glow-brand absolute -top-24 -right-40 size-[32rem] opacity-70" />
      <div className="glow-success absolute -right-24 -bottom-48 size-[34rem] opacity-80" />
      <div className="grid-backdrop absolute inset-0 opacity-30" />

      <div className="absolute top-28 left-[8%] size-20 rotate-12 rounded-3xl border border-soft-blue bg-white/50" />
      <div className="absolute top-52 right-[12%] size-14 rounded-full border border-mint bg-white/60" />
      <div className="absolute bottom-24 left-[14%] size-10 rounded-2xl border border-yellow bg-white/70" />
    </div>
  );
}
