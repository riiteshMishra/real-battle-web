# Mobile Animation Performance Audit

**Project:** `real-battle-web` (Next.js / React / Framer Motion / Lenis)  
**Date:** 2026-12-12  
**Scope:** Whole site, with deep focus on homepage Hero section  
**Mode:** Audit only — no source code modified

---

## 1. Executive Summary

The codebase is generally performance-aware (lazy-loaded below-the-fold sections, mount-gated scroll runtime, particle layer disabled on mobile, `prefers-reduced-motion` support in key places, RAF-throttled navbar scroll handling). However, the **homepage Hero still stacks several always-on visual/animation costs on first paint**, and a few **global scroll/animation primitives add continuous main-thread work on mobile**.

**Biggest bottlenecks (evidence-based):**

1. **Hero first-paint asset + layer cost (P0/P1):** Hero renders a priority mobile-only JPG (`/kelly.jpg`, 178,811 bytes) plus a priority AVIF (`/real-battle-avatar.avif`, 35,289 bytes), multiple absolute gradient/glow layers, and a glassmorphism content treatment (`max-sm:backdrop-blur-md` on mobile). This concentrates GPU/compositing and decode work in the initial viewport.
2. **Continuous Hero animations (P1):** `HeroVisual` runs an infinite conic-gradient spin (`animate-[spin_9s_linear_infinite]`) and a floating badge (`animate-float-soft`, 6s infinite). These are transform/paint-driven effects that keep animating even when not needed.
3. **Scroll-coupled animation work is global (P1):** `ScrollProgressLoader` is mounted in `src/app/layout.tsx`, so `useScrollProgress` subscribes to Framer Motion scroll values on every page. `ParallaxVisual` (Hero) and `HowItWorksSection` also use scroll-linked motion values/state updates.
4. **Lenis is enabled in production config but only partially "mobile-neutral" (P1/P2):** `NEXT_PUBLIC_SMOOTH_SCROLL_ENABLED=true` and the runtime mounts unless reduced motion is enabled (no mobile/viewport gate). Touch sync is disabled (`syncTouch: false`) which avoids hijacking touch scrolling, but Lenis + Framer frame integration still adds runtime overhead.
5. **Animation system duplication / avoidable JS on mobile (P2):** Hero dynamically imports `ParticleBackground` (client component) even though `ParticleBackground` returns `null` on mobile. The particle component/hooks are still loaded; only the heavy engine is lazy-loaded internally.

**Overall condition:** *Moderate risk on mid/low-end mobile devices.* No single catastrophic issue was proven by runtime trace in this environment, but there are clear code-level hotspots that explain "lag/stutter on mobile" symptoms, especially around Hero initial render + continuous visual effects.

---

## 2. Measurement Status (important limitation)

### What was measured
- Static code audit (Next.js/React/Framer Motion/Lenis/CSS/asset usage).
- Asset sizes from `public/` (filesystem).
- Dependency/runtime architecture from `package.json`, config, and source.
- Code-level animation/listener inventory via source inspection.

### What was NOT measured (environment limitation)
- **No Chrome DevTools Performance trace was captured** (no interactive browser session/profiling run in this audit context).
- **No Lighthouse mobile run was captured.**
- **No real-device FPS/frame-time/long-task profiling was captured.**
- **No production build runtime profiling / Web Vitals field data** was collected.

**Conclusion rule used in this report:** issues below are labeled as **Measured** (directly observed in code/assets), **Code-level risk** (likely from implementation), or **Hypothesis** (needs device/browser trace confirmation).

---

## 3. Architecture Discovery (Phase 1)

### Framework / rendering
- **Next.js:** `next@16.3.0` (`package.json`), App Router (`src/app/*`).
- **React:** `19.2.8`.
- **Client/server split:** Homepage (`src/app/page.tsx`) is a server component; Hero is rendered eagerly; below-fold homepage sections are dynamically imported (`next/dynamic`).
- **Layout client boundaries:** `src/app/layout.tsx` mounts `MotionProvider`, `SmoothScrollProvider`, `AnnouncementBanner`, `Navbar`, and `ScrollProgressLoader` globally.

### Animation / scroll stack
- **Framer Motion:** `framer-motion@14.14.0` (used widely for reveal/hover/scroll-linked motion).
- **Lenis:** `lenis@1.3.30` with React provider (`lenis/react`) and custom runtime.
- **tsParticles:** `@tsparticles/*` used by decorative `ParticleBackground` (lazy engine load).

### Global styles
- `src/styles/globals.css` imports tokens/components and sets base styles (includes smooth scroll behavior, reduced-motion CSS guard).
- `src/styles/components.css` defines glass effects (`backdrop-filter` blur), glows, grid backdrop, reveal CSS, and custom keyframe animations (`battle-pulse`, `float-soft`).
- `src/styles/tokens.css` defines light theme tokens/shadows.

### Homepage composition (`src/app/page.tsx`)
Eager: `HeroSection`  
Lazy (below fold): `StatsSection`, `TournamentSection`, `HowItWorksSection`, `RewardsSection`, `FairPlaySection`, `DownloadSection`, `CommunitySection`, `FaqSection`, `FinalCtaSection`, `Footer`.

### Animation-related components (inventory)
- **Hero:** `src/sections/hero/HeroSection.tsx`, `HeroBackground.tsx`, `HeroVisual.tsx`, `HeroContent.tsx`, `HeroActions.tsx`, `hero.css` (currently only keyframe defined), `src/components/motion/ParallaxVisual.tsx`, `src/components/effects/ParticleBackground.tsx`.
- **Global/motion infra:** `src/components/motion/MotionProvider.tsx`, `src/lib/motion.ts`, `src/components/ui/Reveal.tsx`, `src/components/motion/TextReveal.tsx`, `src/components/motion/CountUp.tsx`.
- **Scroll/progress:** `src/components/scroll/ScrollProgressLoader.tsx`, `ScrollProgress.tsx`, `useScrollProgress.ts`, `BackToTop.tsx`; also `src/components/policy/ReadingProgress.tsx` (present, not mounted on homepage).
- **Smooth scroll:** `src/features/smooth-scroll/*` (`provider/runtime/options/controller/hooks/config`).
- **Section animations:** `HowItWorksSection` (scroll-linked line/state + particle), `TournamentGrid` (stagger + hover), `FinalCtaSection` (TextReveal + particle), `StatsSection` (CountUp), navbar/menu transitions.
- **Decorative particles:** `src/components/effects/ParticleBackground.tsx`, `particle-presets.ts`, `ParticlesEngine.tsx`.

---

## 4. Hero Section Deep Audit (Phase 2)

### Hero structure (actual)
`src/sections/hero/HeroSection.tsx`
- Renders `HeroBackground` (absolute decorative layers).
- Renders `div.hero-vignette` overlay.
- Renders **mobile-only** image: `next/image` `src="/kelly.jpg"`, `fill`, `priority`, `sizes="(max-width: 639px) 100vw, 0px"`.
- Renders `ParticleBackground preset="hero"` (client component; dynamic import in hero).
- Renders content + actions and `HeroVisual` wrapped in `ParallaxVisual`.

### 4.1 Simultaneous animations/effects on Hero (measured/code-level)

| Item | Location | Type | Runs when | Mobile impact |
|---|---|---|---|---|
| Mobile hero artwork image decode/paint | `HeroSection.tsx` (`/kelly.jpg`, `priority`, `fill`) | Asset decode + paint | Initial load / first viewport | **High**: large LCP candidate on mobile; 178KB source JPG |
| Hero visual poster image | `HeroVisual.tsx` (`/real-battle-avatar.avif`, `priority`, `fill`) | Asset decode + paint | Initial load | Medium: 35KB AVIF but still priority |
| Infinite conic shimmer spin | `HeroVisual.tsx` (`animate-[spin_9s_linear_infinite]`) | Continuous CSS animation (transform) | Always while mounted | Medium: constant compositor/paint work on layered gradient |
| Floating trophy chip | `HeroVisual.tsx` (`animate-float-soft`) | Continuous CSS keyframe transform | Always while mounted (`sm+` only) | Low on mobile (hidden on small screens), Medium on larger phones/tablets |
| Hover scale on poster | `HeroVisual.tsx` (`group-hover:scale-105`) | Interaction animation | Hover/focus hover | Low |
| Scroll parallax on whole visual block | `ParallaxVisual.tsx` + `HeroSection.tsx` | Framer `useScroll` + `useTransform` (`y`) | On scroll while hero in/near viewport | **High on mobile**: scroll-linked updates can add main-thread work during scroll |
| Particle layer mount logic | `HeroSection.tsx` + `ParticleBackground.tsx` | Client component hooks/dynamic engine | Mount; engine load only when active | Low runtime on mobile (returns null), but JS still loaded |
| Background/vignette/glow layers | `HeroBackground.tsx`, `components.css` (`.glow-*`, `.hero-vignette`, `.grid-backdrop`) | Static paint/compositing layers | Initial paint / resize | Medium: extra overdraw and paint area |

### 4.2 Hero-specific findings

#### H-01 (P1, Measured/Code-level): Mobile priority image is a large JPG in the first viewport
- **File:** `src/sections/hero/HeroSection.tsx`
- **Component:** `HeroSection`
- **Exact implementation:** mobile-only `<Image src="/kelly.jpg" ... fill priority sizes="(max-width: 639px) 100vw, 0px" className="object-cover object-top opacity-65" />` inside an absolute `sm:hidden` container.
- **Why it matters:** A 178,811-byte JPG is decoded and painted early (`priority`) for mobile viewport. This competes with Hero text/LCP and JS hydration work.
- **Mobile impact:** Higher LCP / decode/jank risk on slower phones and networks.
- **Evidence:** `public/kelly.jpg` = 178,811 bytes; Hero image is `priority` and full-width on mobile.

#### H-02 (P1, Measured/Code-level): Continuous conic-gradient animation in Hero visual
- **File:** `src/sections/hero/HeroVisual.tsx`
- **Component:** `HeroVisual`
- **Exact implementation:** `<div ... className="... animate-[spin_9s_linear_infinite] bg-[conic-gradient(...)] opacity-35 motion-reduce:animate-none" />`
- **Why it matters:** Infinite animation runs continuously. Although transform-based spin is generally compositor-friendly, the element is a large blurred/gradient layer under a rounded frame and can still increase GPU/compositing load.
- **Mobile impact:** Sustained battery/GPU pressure; can contribute to frame drops when combined with scroll.
- **Evidence:** Class includes `animate-[spin_9s_linear_infinite]`; no viewport pause logic.

#### H-03 (P1, Measured/Code-level): Scroll-linked parallax on Hero visual
- **File:** `src/components/motion/ParallaxVisual.tsx` (used by `src/sections/hero/HeroSection.tsx`)
- **Component:** `ParallaxVisual`
- **Exact implementation:** `useScroll({ target: ref, offset: ["start end", "end start"] })` + `const y = useTransform(scrollYProgress, [0, 1], [28, -28]);` applied to `motion.div style`.
- **Why it matters:** Scroll-coupled motion values update during scroll. This is not layout-thrashing, but it adds work on every scroll frame (and interacts with Lenis-smoothed scroll).
- **Mobile impact:** Can amplify scroll jank on low-end devices; effect is subtle visually relative to cost.
- **Evidence:** `HeroSection` wraps `HeroVisual` in `ParallaxVisual`; no mobile disable.

#### H-04 (P2, Measured/Code-level): Hero visual has multiple stacked decorative layers and glow
- **Files:** `src/sections/hero/HeroVisual.tsx`, `src/sections/hero/HeroBackground.tsx`, `src/styles/components.css`
- **Components:** `HeroVisual`, `HeroBackground`
- **Exact implementation:** multiple absolute `glow-*`/border/blurred glass elements (`glass-panel`, `glass-chip`, `glow-blue`, dashed borders, frosted bezel) plus background glows/grid.
- **Why it matters:** More layers = more paint/compositing work, especially during first render and scroll.
- **Mobile impact:** Overdraw on high-DPR screens; can reduce headroom for smooth scroll.
- **Evidence:** 3 glow layers + grid + 3 decorative shapes in `HeroBackground`; HeroVisual adds glow, dashed frame, frosted bezel, animated conic layer, image, and floating chip.

#### H-05 (P2, Measured/Code-level): Mobile-only backdrop blur on Hero copy container
- **File:** `src/sections/hero/HeroContent.tsx`
- **Component:** `HeroContent`
- **Exact implementation:** container class includes `max-sm:rounded-2xl max-sm:border ... max-sm:bg-white/82 ... max-sm:backdrop-blur-md`.
- **Why it matters:** `backdrop-filter` blur is expensive on mobile GPUs, especially over images/gradients.
- **Mobile impact:** Paint/compositing cost during initial render and scroll.
- **Evidence:** Mobile-only blur class in hero text block; background contains image+gradients behind it.

#### H-06 (P2, Measured/Code-level): Hero particle component is imported on mobile even though it renders nothing
- **Files:** `src/sections/hero/HeroSection.tsx`, `src/components/effects/ParticleBackground.tsx`
- **Components:** `HeroSection`, `ParticleBackground`
- **Exact implementation:** Hero does `const ParticleBackground = dynamic(() => import("@/src/components/effects/ParticleBackground"));` and renders it unconditionally; `ParticleBackground` returns `null` when `device === "mobile"`.
- **Why it matters:** Mobile avoids engine startup (good), but still pays JS download/evaluation for the wrapper module and Framer Motion hooks inside it.
- **Mobile impact:** Unnecessary JS/main-thread work during hydration.
- **Evidence:** explicit mobile early return in `ParticleBackground.tsx` (`// FIX: SKIP PARTICLE LAYER ON MOBILE...`).

#### H-07 (P3, Code-level risk): Hidden/conditional animated elements still exist in tree
- **File:** `src/sections/hero/HeroVisual.tsx`
- **Component:** `HeroVisual`
- **Exact implementation:** floating chip `hidden ... sm:flex animate-float-soft ...` (hidden on small screens, visible >=sm).
- **Why it matters:** Not a mobile-phone issue when hidden, but becomes active on larger mobile/tablet widths.
- **Mobile impact:** Low on small phones, medium on large phones/tablets.
- **Evidence:** responsive class + infinite animation.

### 4.3 Layout/Paint/Composite classification (Hero)

| Effect | Likely browser work | Notes |
|---|---|---|
| `kelly.jpg` / avatar image decode | Paint + memory + decode | Priority images increase startup pressure |
| `animate-[spin_9s_linear_infinite]` | Composite (transform) + GPU | Continuous; gradient layer may increase raster/composite cost |
| `animate-float-soft` | Composite (transform) | Continuous but small element |
| `ParallaxVisual` y transform | Composite + JS scroll updates | Scroll-linked; no layout expected |
| `backdrop-blur-*` / glass blur | Paint/composite (expensive) | Stronger cost on mobile GPUs |
| box-shadows / gradients / glows | Paint | Static mostly, but add overdraw |
| hover scale on image | Composite/paint | Interaction-only |

**No evidence found of layout-thrashing loops** (no DOM read/write measurement loops in Hero). Main risks are paint/compositing, decode, and scroll-driven JS updates.

---

## 5. Mobile-Specific Audit (Phase 3)

### Findings (evidence-based)

#### M-01 (P1): GPU/compositing load concentrated in Hero
- **Evidence:** stacked glows (`HeroBackground`), glass panel + frosted bezel + conic animated gradient (`HeroVisual`), mobile backdrop blur (`HeroContent`), two priority images.
- **Mobile impact:** First screen can stutter during load/scroll.
- **Classification:** Code-level risk.

#### M-02 (P1): Continuous animations run regardless of viewport visibility
- **Evidence:** `HeroVisual.tsx` has infinite spin and floating animation with no IntersectionObserver pause; `components.css` defines always-on keyframes (`battle-pulse`, `float-soft`) used in UI.
- **Mobile impact:** wasted CPU/GPU when section offscreen (Hero anims stop mattering once scrolled away but still mounted in page).
- **Classification:** Code-level risk.

#### M-03 (P1): Global scroll listeners/motion values active on all pages
- **Evidence:** `ScrollProgressLoader` mounted in `src/app/layout.tsx`; `useScrollProgress` uses `useScroll()` + `useMotionValueEvent`; Navbar adds `window` scroll listener (`passive: true`) and RAF-throttled state updates.
- **Mobile impact:** persistent scroll-path work; usually small but stacks with other effects.
- **Classification:** Measured/code-level.

#### M-04 (P2): Lenis runtime mounts on mobile (when reduced motion is off)
- **Evidence:** `SmoothScrollProvider` mounts runtime when `SMOOTH_SCROLL_ENABLED && mounted`; `SmoothScrollRuntime` only returns `null` for reduced motion. `.env` sets `NEXT_PUBLIC_SMOOTH_SCROLL_ENABLED=true`.
- **Mobile impact:** Extra JS and frame hook overhead; touch scrolling remains native due to `syncTouch:false`, but runtime is not fully disabled.
- **Classification:** Measured/code-level.

#### M-05 (P2): `backdrop-filter` blur used in shared UI primitives
- **Evidence:** `src/styles/components.css` defines `.glass-panel` and `.glass-chip` with `backdrop-filter: blur(18px/14px)` (+ webkit prefix). Used by navbar menus/panels/chips.
- **Mobile impact:** Expensive on mobile GPUs during scroll/transparency compositing.
- **Classification:** Measured/code-level risk.

#### M-06 (P2): Scroll-linked parallax and timeline progress in homepage sections
- **Evidence:** `ParallaxVisual.tsx` (`useScroll`/`useTransform`), `HowItWorksSection.tsx` (`useScroll`, `useTransform`, `useMotionValueEvent`, state updates on progress thresholds).
- **Mobile impact:** Additional scroll-phase work beyond normal scrolling.
- **Classification:** Measured/code-level.

#### M-07 (P3): Announcement banner performs client fetch on mount
- **Evidence:** `AnnouncementBanner.tsx` fetches announcements in `useEffect` via `getPublicAnnouncements()`.
- **Mobile impact:** Not an animation jank source directly, but adds network/main-thread work during startup.
- **Classification:** Measured (startup cost), low animation relevance.

### Items checked with no evidence of a problem
- **No obvious scroll event listener leak:** Navbar/BackToTop listeners clean up on unmount.
- **No `setInterval` animation loops found** in source scan.
- **No huge particle engine on mobile:** `ParticleBackground` explicitly returns `null` on mobile.
- **No layout-thrashing read/write loops observed** in Hero/scroll code.
- **No large video/canvas backgrounds** in Hero.

---

## 6. Lenis + Framer Motion Audit (Phase 4)

### Integration architecture (measured)
- **Provider:** `src/features/smooth-scroll/smooth-scroll.provider.tsx`
  - Lazy-loads `SmoothScrollRuntime` after mount (`useSyncExternalStore` mount gate).
  - Mounts only when `SMOOTH_SCROLL_ENABLED` is true.
- **Config:** `src/features/smooth-scroll/smooth-scroll.config.ts`
  - Enabled via `NEXT_PUBLIC_SMOOTH_SCROLL_ENABLED` (`true` in `.env`).
- **Options:** `src/features/smooth-scroll/smooth-scroll.options.ts`
  - `autoRaf: false`, `smoothWheel: true`, `syncTouch: false`, `anchors: true`, `stopInertiaOnNavigate: true`, `autoResize: true`, `respectReducedMotion: true`.
- **Runtime:** `src/features/smooth-scroll/smooth-scroll.runtime.tsx`
  - Registers Lenis RAF with Framer Motion `frame.update(update, true)` and cancels on cleanup.
  - Registers controller (`scrollToTop/stop/start`) for UI.
  - Resizes on route change and on `popstate`.
  - Disables runtime when `usePrefersReducedMotion()` is true (unmounts Lenis).

### Is there a RAF conflict?
- **No evidence of duplicate RAF loops driving Lenis.** Lenis is configured with `autoRaf: false` and driven by a single `frame.update` callback.
- **Potential competition (low/medium):** Framer Motion frame loop now also runs Lenis updates every frame while mounted. This is a design tradeoff, not a duplicate-loop bug.

### Scroll synchronization / lifecycle
- **Good:** route-change `resize()` and `popstate` `reset()+resize()` are handled.
- **Good:** `scrollToTopWithSmoothScroll()` fallback exists in scroll button.
- **Good:** modal/sheet scroll locking uses reference-counted lock (`useSmoothScrollLock` -> `lockBodyScroll` + `lockSmoothScroll`), preventing one overlay from unlocking another.
- **Watchpoint:** `lockSmoothScroll()` calls controller `stop()`/`start()` but `lockBodyScroll()` also sets `body.style.overflow = hidden`; this is safe but means two lock mechanisms are coupled (intentional redundancy).

### Mobile touch behavior
- **Measured config:** `syncTouch: false`, `touchMultiplier: 1`.
- **Interpretation:** native touch scrolling should remain primary; Lenis is not configured to fully take over touch gestures.
- **Residual risk:** runtime still mounts on mobile (unless reduced motion), so JS overhead remains.

### Reduced motion
- **Good:** `SmoothScrollRuntime` unmounts when reduced motion is enabled (stronger than only respecting programmatic scroll).
- **Good:** `MotionProvider` sets `<MotionConfig reducedMotion="user">`.
- **Good:** many CSS animations use `motion-reduce`/media query fallbacks.

### Potential lifecycle/conflict risks (not proven bugs)
1. **Global scroll consumers + Lenis smoothing**: `useScroll()` subscribers (`ScrollProgress`, `ParallaxVisual`, `HowItWorksSection`, policy `ReadingProgress` component when used) react to scroll changes; with Lenis this can create more frequent/interpolated updates than native scrolling.
2. **No viewport-based disable for Lenis on touch/mobile:** behavior may be okay but overhead is avoidable.
3. **BackToTop fallback uses `window.scrollTo` when Lenis not active:** correct fallback; no conflict observed.

**Conclusion:** No evidence of a Lenis/Framer RAF double-drive bug. The main Lenis-related risk is **unnecessary runtime cost on mobile** and **extra per-frame scroll-reactive work from global motion consumers**.

---

## 7. Asset & DOM Analysis (Phase 5/6 support)

### Public asset sizes (measured)
Largest relevant assets:
- `public/kelly.jpg` — **178,811 B** (used in Hero mobile-only, priority)
- `public/icons/realbattle-512.png` — 82,634 B
- tournament thumbnails AVIFs — ~45 KB to ~69 KB each
- `public/real-battle.avif` — 39,685 B
- `public/real-battle-avatar.avif` — **35,289 B** (Hero visual, priority)

### Hero asset observations
- **Good:** Hero visual uses AVIF (`real-battle-avatar.avif`).
- **Risk:** Mobile overlay uses JPG (`kelly.jpg`) and is priority. JPG is much larger than AVIF alternatives in repo.
- **Risk:** two priority images in/near hero viewport (one mobile-only, one main visual).

### DOM / rendering observations
- Hero DOM depth is moderate, not extreme.
- No canvas/particle DOM on mobile (particle component returns null).
- Below-fold sections are code-split (good for initial JS), but still render substantial content once hydrated.

---

## 8. Entire Homepage Audit (Phase 6)

### Section-by-section animation/effect audit

| Section | Files | Animations/effects | Offscreen behavior | Risk |
|---|---|---|---|---|
| **Hero** | `sections/hero/*`, `components/motion/ParallaxVisual.tsx` | priority images, continuous spin/float, parallax scroll, glows/glass/backdrop blur | Continuous CSS anims keep running while mounted | **P1** |
| **Stats** | `sections/stats/StatsSection.tsx`, `components/motion/CountUp.tsx`, `ui/Reveal.tsx` | reveal-on-view, number count-up (JS animate once in view) | Count-up stops after animation; reveal one-shot | P3 |
| **Tournaments** | `sections/tournaments/*` | `ParticleBackground` ambient (desktop only), filter state, `TournamentGrid` stagger + card hover transforms, image hover scale | Particle uses InView gate; Framer reveal uses viewport once | P2 (desktop), P3 mobile |
| **How It Works** | `sections/how-it-works/*` | `useScroll` progress line, `useMotionValueEvent` state updates, timeline particle (desktop only), per-card reveal + active scale | Scroll-linked values active while section is scroll target; particle InView-gated | P2 |
| **Rewards** | `sections/rewards/RewardsSection.tsx` | static/reveal-heavy, no continuous custom loops found | N/A | P3 |
| **Fair Play** | `sections/fair-play/FairPlaySection.tsx` | reveal/static image | N/A | P3 |
| **Download** | `sections/download/DownloadSection.tsx` | reveal/static gradients | N/A | P3 |
| **Community** | `sections/community/CommunitySection.tsx` | reveal/static | N/A | P3 |
| **FAQ** | `sections/faq/FaqSection.tsx`, `FaqItem.tsx` | accordion height/opacity transition (CSS grid rows) | only on interaction | P3 |
| **Final CTA** | `sections/final-cta/FinalCtaSection.tsx` | `ParticleBackground` cta (desktop only), `TextReveal` word-by-word stagger, reveal | particle InView-gated; text reveal once in view | P2 (desktop), P3 mobile |
| **Global** | `layout.tsx`, `Navbar.tsx`, `ScrollProgress*`, `SmoothScroll*` | navbar scroll hide/show + blur panel, global progress bar + back-to-top, Lenis runtime | always active globally | **P1/P2** |

### Notable observations
- **Good:** `ParticleBackground` is viewport-gated (`useInView` margin) and disabled on mobile/reduced motion.
- **Good:** many reveals are `whileInView` + `viewportOnce`.
- **Risk:** several scroll-reactive features coexist (Lenis frame hook + scroll progress + parallax + how-it-works progress).
- **Risk:** repeated glass/backdrop blur styling across UI can compound on mobile.

---

## 9. Critical Issues (Prioritized)

## P0 — Critical

### P0-1: Hero mobile first paint combines priority image decode + layered visual effects
- **File(s):** `src/sections/hero/HeroSection.tsx`, `src/sections/hero/HeroVisual.tsx`, `src/sections/hero/HeroBackground.tsx`, `src/sections/hero/HeroContent.tsx`, `src/styles/components.css`
- **Component/function:** `HeroSection`, `HeroVisual`, `HeroBackground`, `HeroContent`
- **Exact problematic implementation (summary):**
  - `HeroSection`: priority mobile `<Image src="/kelly.jpg" fill priority ... />`
  - `HeroVisual`: priority `<Image src="/real-battle-avatar.avif" ... priority ... />`, infinite `animate-[spin_9s_linear_infinite]` conic layer, floating chip
  - `HeroContent`: mobile `max-sm:backdrop-blur-md` over image/gradient
  - `HeroBackground`: multiple glow/gradient/grid layers
- **Why it causes performance issues:** Concentrates decode, paint, compositing, and animation work in the first viewport during startup.
- **Mobile impact:** Stutter/jank on initial load and first scrolls; potential LCP delay.
- **Evidence:** code inspection + asset sizes (`kelly.jpg` 178,811B, avatar AVIF 35,289B). **No runtime trace captured** (hypothesis on exact FPS impact).

## P1 — High

### P1-1: Continuous Hero animations (infinite spin / float)
- **File(s):** `src/sections/hero/HeroVisual.tsx`, `src/styles/components.css`
- **Component/function:** `HeroVisual`; `.animate-float-soft`
- **Exact problematic implementation:** `animate-[spin_9s_linear_infinite] ...` conic gradient; `animate-float-soft ... motion-reduce:animate-none` on trophy chip.
- **Why it causes performance issues:** Continuous animation keeps compositor/GPU active even when user is idle.
- **Mobile impact:** Reduced scroll smoothness/battery headroom on weaker devices.
- **Evidence:** source shows infinite animations, no pause-on-offscreen logic.

### P1-2: Global scroll-linked motion work on every page
- **File(s):** `src/app/layout.tsx`, `src/components/scroll/useScrollProgress.ts`, `src/components/scroll/ScrollProgress.tsx`, `src/components/scroll/BackToTop.tsx`, `src/components/layout/Navbar.tsx`
- **Component/function:** `ScrollProgressLoader`, `useScrollProgress`, `Navbar`
- **Exact problematic implementation:**
  - Layout mounts `<ScrollProgressLoader />` globally.
  - `useScrollProgress()` calls `useScroll()` and `useMotionValueEvent(scrollY, "change", ...)`.
  - Navbar attaches `scroll` listener and uses `requestAnimationFrame` + `setState` on direction threshold.
- **Why it causes performance issues:** Scroll-path work runs continuously during scrolling across all routes.
- **Mobile impact:** Can contribute to frame drops when combined with Hero effects/Lenis.
- **Evidence:** code inspection. (Note: implementation is throttled/optimized somewhat; risk is cumulative.)

### P1-3: Hero parallax uses scroll-linked Framer values
- **File(s):** `src/components/motion/ParallaxVisual.tsx`, `src/sections/hero/HeroSection.tsx`
- **Component/function:** `ParallaxVisual`
- **Exact problematic implementation:** `useScroll` + `useTransform` produces `y` motion value applied on every scroll update.
- **Why it causes performance issues:** Adds per-scroll animation computation and style updates.
- **Mobile impact:** Scroll stutter risk, especially during initial page load.
- **Evidence:** code inspection; no mobile/reduced-cost fallback.

### P1-4: Lenis smooth-scroll runtime enabled globally (including mobile) when reduced motion is off
- **File(s):** `.env`, `src/features/smooth-scroll/smooth-scroll.config.ts`, `smooth-scroll.provider.tsx`, `smooth-scroll.runtime.tsx`, `smooth-scroll.options.ts`
- **Component/function:** `SmoothScrollProvider`, `SmoothScrollRuntime`, `ScrollLifecycle`
- **Exact problematic implementation:** `.env` has `NEXT_PUBLIC_SMOOTH_SCROLL_ENABLED=true`; provider mounts runtime on mount (not mobile-gated); runtime only disables for reduced motion. Runtime registers Lenis update on `frame.update`.
- **Why it causes performance issues:** Adds JS and frame-loop work even when touch scrolling remains native (`syncTouch:false`).
- **Mobile impact:** Extra overhead on mobile devices that do not benefit from wheel smoothing.
- **Evidence:** code + env config.

## P2 — Medium

### P2-1: ParticleBackground wrapper JS loads on mobile even though effect is disabled
- **File(s):** `src/sections/hero/HeroSection.tsx`, `src/components/effects/ParticleBackground.tsx`, `src/sections/tournaments/TournamentSection.tsx`, `src/sections/how-it-works/HowItWorksSection.tsx`, `src/sections/final-cta/FinalCtaSection.tsx`
- **Component/function:** `ParticleBackground`
- **Exact problematic implementation:** component imported/rendered normally; mobile guard `if (device === "mobile") return null;` happens inside component after hooks (`useInView`, `useReducedMotion`, `useSyncExternalStore`, `useMemo`).
- **Why it causes performance issues:** Avoids heavy engine but still ships/evaluates wrapper logic.
- **Mobile impact:** unnecessary JS/hydration cost.
- **Evidence:** code inspection.

### P2-2: Backdrop blur glass effects used in shared UI
- **File(s):** `src/styles/components.css`, used in `HeroContent.tsx`, `Navbar.tsx`, `HeroVisual.tsx` etc.
- **Component/function:** `.glass-panel`, `.glass-chip`
- **Exact problematic implementation:** `backdrop-filter: blur(18px/14px) saturate(...)` and webkit prefix.
- **Why it causes performance issues:** Blur over translucent layers is expensive to paint/composite.
- **Mobile impact:** Jank during scroll/transitions, especially over hero imagery.
- **Evidence:** CSS definitions and usage.

### P2-3: Scroll-linked HowItWorks timeline state updates
- **File(s):** `src/sections/how-it-works/HowItWorksSection.tsx`
- **Component/function:** `HowItWorksSection`
- **Exact problematic implementation:** `useScroll` + `useTransform` + `useMotionValueEvent(scrollYProgress, "change", ...)` with `setActiveIndex` on threshold crossings.
- **Why it causes performance issues:** Scroll observer work + React state updates (throttled by threshold check, but still on scroll).
- **Mobile impact:** minor to moderate during section traversal.
- **Evidence:** code inspection.

### P2-4: Multiple motion systems on same page (Framer Motion + Lenis + CSS keyframes)
- **File(s):** `src/lib/motion.ts`, `src/components/motion/*`, `src/features/smooth-scroll/*`, `src/styles/components.css`
- **Component/function:** site-wide
- **Exact problematic implementation:** Framer reveals/parallax/scroll progress + Lenis frame hook + infinite CSS animations.
- **Why it causes performance issues:** cumulative main-thread and compositor load.
- **Mobile impact:** performance headroom reduction.
- **Evidence:** architecture inventory.

## P3 — Low

### P3-1: `TextReveal` splits words into many animated spans
- **File(s):** `src/components/motion/TextReveal.tsx`, used by `src/sections/final-cta/FinalCtaSection.tsx`
- **Component/function:** `TextReveal`
- **Exact problematic implementation:** splits text by spaces and renders per-word `motion.span` with variants.
- **Why it causes performance issues:** extra nodes and animation objects (small scale here).
- **Mobile impact:** low.
- **Evidence:** implementation.

### P3-2: `CountUp` uses JS-driven animation
- **File(s):** `src/components/motion/CountUp.tsx`, `src/sections/stats/StatsSection.tsx`
- **Component/function:** `CountUp`
- **Exact problematic implementation:** `animate(0, to, { ... onUpdate: setValue(...) })` updates React state during count.
- **Why it causes performance issues:** state updates per animation tick (short, once in view).
- **Mobile impact:** low.
- **Evidence:** code inspection.

### P3-3: Duplicate/unused scroll-related components exist
- **File(s):** `src/components/policy/ReadingProgress.tsx`, `src/components/policy/BackToTop.tsx`, `src/hooks/useReveal.ts`
- **Component/function:** unused/legacy alternatives
- **Exact problematic implementation:** present in codebase but not used on homepage; policy layout notes global scroll progress replaced policy back-to-top.
- **Why it causes performance issues:** maintenance confusion; small bundle risk if imported later.
- **Mobile impact:** none currently proven.
- **Evidence:** code comments and lack of homepage wiring.

---

## 10. Lenis + Framer Motion Analysis (detailed)

### Measured architecture facts
- Lenis is **enabled** by env (`NEXT_PUBLIC_SMOOTH_SCROLL_ENABLED=true`).
- Lenis is **lazy-mounted** after client mount (`SmoothScrollProvider`).
- Lenis uses **`autoRaf: false`** and is driven by Framer Motion `frame.update` (`SmoothScrollRuntime`).
- Lenis is **disabled on reduced motion** by unmounting runtime (not only option-level).
- Touch syncing is disabled (`syncTouch: false`), so touch scrolling should remain native.

### Potential conflicts / risks
- **No duplicate RAF loop detected.** (Good)
- **Frame-loop coupling exists:** Lenis work runs inside Framer frame loop; acceptable but adds per-frame overhead.
- **Scroll consumers multiply work:** global `useScroll()` in progress/parallax/how-it-works means more motion value updates during Lenis interpolation.
- **Mobile gating missing:** Lenis mounts on mobile unless reduced motion is enabled.

### Recommendation boundary (audit-only)
Do **not** redesign Lenis architecture without measurements. If optimization is approved later, first validate with traces whether Lenis runtime is a measurable contributor on target mobile devices.

---

## 11. Asset Analysis

| Asset | Size (bytes) | Used by | Notes / Risk |
|---|---:|---|---|
| `/kelly.jpg` | 178,811 | Hero mobile-only (`HeroSection`) | **Largest homepage-relevant image; priority + full-width mobile viewport** |
| `/icons/realbattle-512.png` | 82,634 | icon/manifest context | not hero-critical |
| `/thumbnails/lone-wolf-2v2.avif` | 69,146 | tournament visual | below fold/lazy section |
| `/thumbnails/hayato.avif` | 69,110 | fair play section | below fold |
| `/thumbnails/lone-wolf-1v1.avif` | 62,997 | tournament visual | below fold |
| `/thumbnails/clash-squad-2v2.avif` | 56,310 | tournament visual | below fold |
| `/thumbnails/squad-battle-royale.avif` | 55,077 | tournament visual | below fold |
| `/thumbnails/clash-squad-1v1.avif` | 54,165 | tournament visual | below fold |
| `/thumbnails/duo-battle-royale.avif` | 52,379 | tournament visual | below fold |
| `/thumbnails/solo-battle-royale.avif` | 45,951 | tournament visual | below fold |
| `/real-battle.avif` | 39,685 | brand asset | not hero-critical |
| `/real-battle-avatar.avif` | 35,289 | Hero visual (`HeroVisual`) | priority; reasonable size but still startup paint cost |

### Asset recommendations (no implementation done)
- Prioritize optimizing/replacing `kelly.jpg` with a mobile-tuned AVIF/WebP variant and/or lower-resolution mobile crop (keep visual intent).
- Confirm `sizes`/priority necessity for both hero images on small screens.
- Keep thumbnails AVIF (good) and avoid loading below-fold images eagerly.

---

## 12. Optimization Recommendations (per issue)

### P0-1 Hero mobile first-paint overload
- **Current behavior:** Hero paints multiple decorative layers and two priority images at first viewport; mobile text block uses backdrop blur.
- **Recommended behavior:** Reduce first-paint hero cost (single primary LCP image strategy, lighter mobile decorative treatment, defer/disable non-essential continuous effects until after idle/viewport interaction).
- **Expected benefit:** Better LCP and smoother first scroll on mobile.
- **Risk of changing:** Visual regression in hero "premium" feel if over-simplified.

### P1-1 Continuous Hero animations
- **Current behavior:** conic spin and float run infinitely.
- **Recommended behavior:** pause when offscreen/reduced-motion/low-power conditions, slow down, or replace with static gradient on mobile.
- **Expected benefit:** Lower continuous GPU/compositor usage.
- **Risk of changing:** Slightly less "alive" hero.

### P1-2 Global scroll-linked motion work
- **Current behavior:** scroll progress + navbar scroll handler run globally.
- **Recommended behavior:** keep passive/RAF patterns (already good), but consider rendering progress only on routes that need it or after scroll threshold/mount idle; ensure no unnecessary re-renders.
- **Expected benefit:** Lower scroll-path CPU on mobile.
- **Risk of changing:** minor UX changes to progress/back-to-top appearance timing.

### P1-3 Hero parallax
- **Current behavior:** parallax active on all devices.
- **Recommended behavior:** disable on small screens / coarse pointers or reduce range; keep static on mobile.
- **Expected benefit:** smoother mobile scrolling.
- **Risk of changing:** less depth effect on mobile.

### P1-4 Lenis on mobile
- **Current behavior:** enabled whenever smooth scroll flag is on and reduced motion is off.
- **Recommended behavior:** gate by pointer/viewport capability (e.g., desktop/wheel-first) after measurement; keep touch-native behavior.
- **Expected benefit:** less JS/frame overhead on mobile.
- **Risk of changing:** scroll feel changes; must validate anchor/scroll-to behaviors.

### P2-1 Particle wrapper loaded on mobile
- **Current behavior:** component imported/rendered; returns null on mobile.
- **Recommended behavior:** conditionally render/import only when device is eligible (desktop/tablet) or move gate higher.
- **Expected benefit:** reduced mobile JS/hydration.
- **Risk of changing:** need to avoid hydration mismatch.

### P2-2 Backdrop blur in shared UI
- **Current behavior:** `.glass-panel` / `.glass-chip` always blur.
- **Recommended behavior:** reduce blur/saturation on mobile or fallback to opaque/translucent surface without blur on small screens.
- **Expected benefit:** lower paint cost.
- **Risk of changing:** less glassy look.

### P2-3 HowItWorks scroll state updates
- **Current behavior:** updates active step based on scroll progress.
- **Recommended behavior:** keep thresholded updates (already done) but consider IntersectionObserver-based step activation or CSS-only progress if sufficient.
- **Expected benefit:** reduced scroll work.
- **Risk of changing:** behavior drift in step activation timing.

### P2-4 Motion system accumulation
- **Current behavior:** multiple animation technologies used together.
- **Recommended behavior:** standardize "cheap by default" patterns (transform/opacity only, no continuous effects offscreen, no scroll-linked motion on mobile unless essential).
- **Expected benefit:** consistent performance budget.
- **Risk of changing:** requires design coordination.

### P3 items
- **TextReveal / CountUp:** keep as-is unless traces show issues; optimize only if they appear in traces.
- **Unused legacy components:** clean up later (after confirming no imports) to reduce confusion.

---

## 13. Prioritized Implementation Roadmap (for approval phase)

### Phase A — Critical mobile performance (Hero first paint)
- Audit/optimize hero image strategy (`kelly.jpg` priority mobile path, avatar priority).
- Reduce mobile-only expensive effects in Hero (backdrop blur / layered glows / continuous shimmer).
- Add mobile/perf guards for parallax and non-essential hero motion.
- Verify with mobile Lighthouse + trace.

### Phase B — Hero optimization (visual parity)
- Rework conic shimmer to cheaper static or paused-when-offscreen treatment.
- Tune floating/hover effects for touch devices.
- Validate LCP element and CLS after changes.

### Phase C — Scroll and animation optimization
- Gate Lenis runtime on mobile/touch devices (if measurements support).
- Reduce global scroll subscribers on mobile (progress/parallax/how-it-works).
- Keep a single RAF source (no Lenis architecture rewrite unless proven necessary).

### Phase D — Asset optimization
- Convert/resize `kelly.jpg` for mobile target DPR/viewport.
- Recheck all hero/above-fold images for priority/sizes correctness.
- Confirm thumbnail/image loading remains lazy below fold.

### Phase E — Final verification
- Capture before/after traces (desktop + mid-tier Android profile).
- Run Lighthouse mobile (home route).
- Compare FPS/frame-time, long tasks, LCP/CLS/INP, and JS execution.

---

## 14. Before vs After Targets (measurable)

> Targets are proposals (not guarantees). Baselines must be captured on the same device/profile before implementation.

| Metric | Current baseline | Target after optimization |
|---|---|---|
| Mobile Lighthouse Performance (home) | Not measured in this audit | >= 85 (mid-tier mobile emulation), stretch 90+ |
| LCP (mobile) | Not measured | < 2.5s on target test profile |
| INP (mobile) | Not measured / lab proxy only | < 200ms |
| CLS (mobile) | Not measured | < 0.1 |
| Main-thread long tasks (>50ms, load + first scroll) | Not measured | Reduce count by 30%+ vs baseline |
| Hero scroll FPS (first 5s interaction) | Not measured | Sustain near 60 FPS on mid-tier Android profile; eliminate visible stutter bursts |
| Total hero image payload (mobile first viewport) | `kelly.jpg` 178,811B + `real-battle-avatar.avif` 35,289B (source sizes) | Reduce by >= 30% without visible quality loss |
| Continuous animations in hero on mobile | 1+ infinite CSS anim + scroll-linked parallax | 0 non-essential continuous animations on mobile |

---

## 15. Notes / Constraints Respected

- No source code was modified during the audit phase.
- No dependencies were installed or removed.
- No animation design was changed.
- No global animation disable was applied.
- Recommendations preserve the existing premium visual direction and focus on evidence-based performance reduction.

---

## 16. Phase A Implementation Record (2026-12-12)

> Phase A implemented mobile-only Hero optimizations. Desktop (`sm`/`lg` and up, per-change below) appearance and behaviour were preserved. Lenis architecture and Framer Motion were not disabled or redesigned. No FPS/Lighthouse improvement is claimed — no browser/device trace was available in this environment (see Verification).

### 16.0 Correction to earlier audit statements
- The audit incorrectly stated that the mobile kelly image (`/kelly.jpg`) used `priority`. Inspection of HEAD showed it never did: it is a decorative, `aria-hidden`, non-priority image with `sizes="(max-width: 639px) 100vw, 0px"`. The priority image is the hero visual avatar (`/real-battle-avatar.avif` in `HeroVisual.tsx`). Phase A therefore kept avatar priority and left `HeroSection.tsx` unchanged (zero diff).

### 16.1 Changes implemented

| # | File | Change | Mobile (<640px unless noted) | Desktop |
|---|---|---|---|---|
| 1 | `src/sections/hero/HeroBackground.tsx` | Hide `glow-brand`, `glow-success` and the 3 floating border shapes below `sm`; reduce grid opacity below `sm` (`opacity-20 sm:opacity-30`). One blue glow kept. | Fewer stacked paint layers over/behind hero artwork | Unchanged (`sm:block` restores all layers) |
| 2 | `src/sections/hero/HeroContent.tsx` | Remove `max-sm:backdrop-blur-md`; mobile backing `bg-white/82` → `bg-white/90` (opaque backing instead of blur). Layout classes otherwise unchanged. | No backdrop-blur paint over hero image; slightly more opaque card | Unchanged (classes were `max-sm:` only) |
| 3 | `src/styles/components.css` | New `@media (max-width: 639px)` rule: `.glass-panel`/`.glass-chip` lose `backdrop-filter` and become more opaque (92%/94% card). | No expensive blur on mobile glass surfaces (hero panel/chips, mobile menus) | Unchanged (blur styles intact ≥640px) |
| 4 | `src/sections/hero/HeroVisual.tsx` | Infinite conic shimmer hidden below `sm`, animated only at `sm`+ (`hidden sm:block sm:animate-[spin_9s_linear_infinite]`); frosted bezel backdrop-blur only at `sm`+; decorative corner shapes hidden below `sm`. Floating trophy chip was already `hidden … sm:flex`, so it never rendered/animated on phones. | No continuously spinning gradient layer on phones; no bezel blur | Unchanged at `sm`+ (spin, blur, shapes, float all as before) |
| 5 | `src/sections/hero/HeroVisual.tsx` (image) | Avatar keeps `priority` (preserved LCP candidate). `sizes` corrected from `(max-width: 1024px) 92vw, 44vw` to `(max-width: 640px) 92vw, (max-width: 1024px) 512px, 44vw` (slot is capped by `max-w-lg` below `lg`, so 92vw overserved tablet candidates). Added `decoding="async"`. Container aspect ratio unchanged, so no layout shift introduced. `kelly.jpg` inspected in `HeroSection.tsx`: already non-priority with the `0px` desktop sizes trick — no change. | Less oversized avatar candidate on tablets; kelly still not preloaded | Avatar priority/preload preserved; desktop slot `44vw` unchanged |
| 6 | `src/components/motion/ParallaxVisual.tsx` | Split into a wrapper gate + `DesktopParallax`. Parallax (`useScroll`/`useTransform`, ±28px) now only mounts when `(min-width: 1024px) and (pointer: fine)` matches and reduced motion is off. Otherwise renders a static `motion.div` (same element type, so crossing the breakpoint on resize does not remount children) and creates no scroll subscription. Gate is live via `matchMedia` change events, so resize/orientation changes re-evaluate. | No Hero parallax and no `useScroll` subscription on mobile/tablet touch | Unchanged at ≥1024px fine-pointer (same ±28px transform) |
| 7 | `src/features/smooth-scroll/smooth-scroll.runtime.tsx` (Task 4, comparison only) | Added opt-in `?native-scroll=1` comparison flag: when present, the Lenis runtime returns `null` (native scrolling). Default behaviour is byte-for-byte unchanged. No mobile gating of Lenis was applied. | Comparison aid only | Comparison aid only |

### 16.2 Lenis mobile investigation (Task 4) — outcome
- **No default change recommended yet.** Evidence in code: Lenis uses `autoRaf:false` driven by a single Framer `frame.update` callback (no duplicate RAF loop), and `syncTouch:false` leaves touch scrolling native. Claiming Lenis is the mobile bottleneck cannot be justified without a device/browser trace.
- **Controlled comparison now available:** load the homepage normally (existing Lenis behaviour) vs with `?native-scroll=1` appended (native scrolling). Compare, on a real mid-tier Android device: scroll smoothness/frame stability during Hero scroll, anchor navigation, bottom-sheet scroll lock, BackToTop, and navbar hide/show. Only if native scrolling is measurably smoother should a later phase gate Lenis on touch/mobile.
- Preserved in both modes: reference-counted scroll locks (`useSmoothScrollLock` body-overflow fallback applies when Lenis is absent), route-change resize/popstate handling, BackToTop fallback to `window.scrollTo`, navbar behaviour, and `prefers-reduced-motion` unmount.

### 16.3 Verification results (actually run)
- `npx tsc --noEmit` — **exit 0**.
- `npm run lint` (ESLint) — **exit 0**.
- `npm run build` (Next.js 16.3.0 Turbopack) — **exit 0**, all 21 routes generated.
- Production server smoke check (`next start`, homepage HTTP 200):
  - Avatar image has a `rel="preload" as="image"` link (priority preserved); **no preload link for `kelly.jpg`** (decorative image not competing for priority).
  - SSR HTML contains the corrected avatar `sizes` (`512px` cap) and the `sm:animate-[spin…]` responsive classes.
  - Built CSS contains the `@media (max-width: 639px)` glass rule with `backdrop-filter:none`.
  - Built JS chunks contain the `1024px` parallax gate query and the `native-scroll` comparison string.
- **Not available in this environment:** Chrome DevTools Performance trace, Lighthouse mobile run, and real-device FPS/frame-time measurement. No FPS, LCP, INP, CLS, or Lighthouse improvement is claimed. Responsive visual parity, reduced-motion rendering, and scroll behaviour were verified by code/SSR/CSS inspection only.

### 16.4 Remaining bottlenecks (not addressed in Phase A)
- `public/kelly.jpg` asset itself is still 178,811 B JPG (conversion/resizing is asset work, Phase D territory) — it is not preloaded, but still decodes on mobile.
- Global scroll progress (`ScrollProgressLoader` + `useScrollProgress`) and the HowItWorks scroll timeline remain active (Phase C).
- Sticky navbar header blur (`backdrop-blur-xl` in `Navbar.tsx`) was intentionally left untouched in Phase A (small, isolated change principle); it remains a mobile paint cost during scroll.
- `ParticleBackground` wrapper JS still loads on mobile even though it renders `null` there (Phase B/C candidate).
- At `sm`–`lg` (tablet / large-phone landscape), the conic spin and floating chip still animate continuously, and CSS animations are not paused when offscreen — desktop/tablet behaviour preserved deliberately; pause-on-offscreen would need a client observer (Phase B candidate).
- Reduced-motion handling is unchanged: CSS global guard, `MotionConfig reducedMotion="user"`, parallax/static fallbacks, and Lenis unmount all remain intact.

### 16.5 Items requiring real-device testing before Phase B
1. Hero visual parity on a phone: mobile glass opacity change, hidden glows/shapes/spin — confirm the premium look still reads correctly over `kelly.jpg`.
2. LCP confirmation (is the avatar, the kelly backdrop, or the H1 the LCP element on mobile?) before any further priority changes.
3. Lenis vs `?native-scroll=1` comparison per §16.2 (smoothness, anchors, sheet lock, BackToTop, navbar).
4. Resize/orientation crossing 1024px for `ParallaxVisual` (no flash/remount of the hero visual; children preserved by same `motion.div` type).
5. `prefers-reduced-motion` enabled spot-check (hero static, no spin/float/parallax, native scroll).
6. Mid-tier Android trace (Performance panel, 4× CPU throttle) for before/after FPS and long-task comparison — the missing measurement from the audit phase.

---

## 17. Phase B Implementation Record — Animation Engine Optimization (2026-12-12)

> Scope: animation lifecycle only. Visual identity, Lenis architecture, and desktop behaviour preserved. Phase C not started.

### 17.0 Framer Motion usage audit (complete inventory)

| Usage | Location | Verdict |
|---|---|---|
| `useAnimation` controls | — | **None found anywhere.** No change. |
| FM `repeat: Infinity` | — | **None found.** All infinite loops are CSS keyframes (below). |
| Infinite CSS: conic spin (9s) + float chip (6s) | `HeroVisual.tsx` (`sm`+ only since Phase A) | **Optimized:** now visibility-paused, see §17.2. |
| Infinite CSS: `battle-pulse` live dots | `TournamentCard.tsx` status pill | Left unchanged: 6px transform/opacity dot; wrapping it in a gate would disturb the pill flex layout for negligible gain. |
| Infinite CSS: `animate-spin` loaders | `ContactForm.tsx`, `ui/States.tsx` | Left unchanged: transient loading indicators, important interaction feedback, only mounted while loading. |
| One-time `whileInView` reveals | `ui/Reveal.tsx`, `TextReveal.tsx`, `StepCard.tsx`, `TournamentGrid.tsx`, `Footer.tsx` (all `viewportOnce`, margin −80px) | Already lifecycle-correct: run once, never repeat. No change. |
| `useInView(once)` count-up | `CountUp.tsx` (Stats) | One-shot, stops after ~1.1s. State-per-tick is inherent and brief. No change. |
| Global `useScroll` progress | `useScrollProgress.ts` → `ScrollProgress.tsx` + `BackToTop.tsx` | Already optimal: bar `scaleX` and ring `pathLength` are MotionValues applied directly; `visible` state flips only at the 300px threshold (equality-guarded). No per-frame React renders. No change (§17.3). |
| Section `useScroll` timeline | `HowItWorksSection.tsx` | Already optimal: line is a MotionValue `scaleX`; `activeIndex` state is equality-guarded and changes ≤3 times per pass; step scale animates only on index change. No change (§17.3). |
| Hero parallax `useScroll` | `ParallaxVisual.tsx` | Gated to desktop in Phase A; unchanged in Phase B. |
| Policy `useScroll` bar | `ReadingProgress.tsx` in `PolicyLayout.tsx` | **Problem found & fixed:** duplicate of the global progress bar (extra subscription + a second, effectively buried bar at `z-60` under the `z-100` navbar). Removed, §17.4. |
| Particle `useInView` gate | `ParticleBackground.tsx` | Engine already mounts only in-view; wrapper hooks on mobile optimized, §17.5. |
| Navbar scroll listener | `Navbar.tsx` | Listener was already passive + RAF-throttled; redundant `setState` calls and mobile blur fixed, §17.3. |
| Unused `useReveal` hook | `src/hooks/useReveal.ts` | Dead code (zero imports — no runtime cost). Left in place; its shared-observer pattern is the precedent for §17.2. Correction to audit P3-3: `ReadingProgress` was in fact used (policy pages), `useReveal` is the unused one. |

### 17.1 Problems identified
1. Decorative infinite CSS animations (hero conic spin, float chip) ran continuously even when the hero was scrolled offscreen.
2. Navbar called `setHidden` on every qualifying scroll frame even when the value was unchanged, and paid `backdrop-blur-xl` compositing on mobile during every scroll.
3. Policy pages ran two scroll-progress systems simultaneously (global bar + `ReadingProgress`).
4. On mobile, `ParticleBackground` still executed its full hook set (`useInView` observer, reduced-motion subscription, options memo, engine readiness) before returning `null`.

### 17.2 Visibility-aware animation lifecycle (new)
- **New file `src/components/motion/PauseWhenOffscreen.tsx`:** one module-shared `IntersectionObserver` (rootMargin 120px, following the existing `useReveal` shared-observer pattern; released/disconnected when the last instance unmounts) toggles an `animation-paused` class **directly on the DOM node** — zero React renders on visibility changes. CSS rule added in `components.css`: `.animation-paused, .animation-paused * { animation-play-state: paused !important; }`.
- Applied in `HeroVisual.tsx` to the conic shimmer layer and the floating trophy chip (the gate *is* the animated element, so no layout wrapper is added). Hero `sm`+ behaviour unchanged while visible; animations now pause offscreen and resume on re-entry. One-time entrance animations are untouched (they use `whileInView once`). Reduced-motion: the existing global CSS guard still dominates; the gate does not interfere.

### 17.3 Navbar + scroll-progress outcomes
- **`Navbar.tsx`:** (a) header blur is now `sm:`-only — below 640px the bar is `bg-background/95` with no `backdrop-blur-xl`, identical at `sm`+; (b) a closure mirror (`hiddenNow`) ensures `setHidden` fires only on real hide/show transitions. Listener remains passive, RAF-throttled, cleaned up; thresholds (±8px, ≤80px show) unchanged.
- **Scroll progress:** verified already MotionValue-driven (global bar + BackToTop ring + HowItWorks line); no code change justified. The only state in either path flips on threshold/index changes, not per frame.

### 17.4 Duplicate policy progress bar removed
- `PolicyLayout.tsx`: removed `ReadingProgress` import/usage. `src/components/policy/ReadingProgress.tsx` deleted (zero remaining imports, verified by search). Policy pages keep the single global progress bar + BackToTop from the root layout. Visual impact: none expected — the removed bar sat at `z-60` beneath the `z-100` sticky navbar.

### 17.5 ParticleBackground mobile path
- Split into a gate (`ParticleBackground`, viewport store only) + `ParticleLayer` (all previous hooks/render). On mobile the gate returns `null` and `ParticleLayer` **never mounts**: no `useInView` observer, no reduced-motion subscription, no options computation, no engine import. Desktop/tablet rendering, presets, intensity and in-view gating are byte-identical. (Hydration behaviour unchanged: server snapshot is `desktop`, as before.)

### 17.6 Files changed (Phase B only)
- **Added:** `src/components/motion/PauseWhenOffscreen.tsx`
- **Modified:** `src/components/layout/Navbar.tsx`, `src/components/effects/ParticleBackground.tsx`, `src/components/policy/PolicyLayout.tsx`, `src/sections/hero/HeroVisual.tsx`, `src/styles/components.css`
- **Deleted:** `src/components/policy/ReadingProgress.tsx`
- **Inspected, no change (already optimal):** `useScrollProgress.ts`, `ScrollProgress.tsx`, `BackToTop.tsx`, `HowItWorksSection.tsx`, `Reveal.tsx`, `TextReveal.tsx`, `CountUp.tsx`, `TournamentGrid.tsx`, `StepCard.tsx`, `Footer.tsx`, `MotionProvider.tsx`, `src/lib/motion.ts`

### 17.7 Verification
- `npx tsc --noEmit` — **exit 0**. `npm run lint` — **exit 0**. `npm run build` — **exit 0** (21 routes).
- Production smoke test (`next start`): home HTTP 200; navbar SSR classes contain `bg-background/95` + `sm:backdrop-blur-xl`; built CSS contains `.animation-paused`; built JS contains the gate logic; policy page `/terms` HTTP 200 with **no** duplicate `z-60` progress bar in SSR HTML.
- **Desktop behaviour:** verified by responsive-class inspection (all Phase B changes are `<sm`/mobile-gated or visibility-gated; `sm`+ classes and animations unchanged) and successful build — *not* by interactive browser testing.
- **Mobile behaviour:** verified by SSR/CSS/JS artifact inspection only (no device/browser available here, same limitation as Phases A–B audits). No FPS/Lighthouse improvement is claimed; improvements above are code-level (fewer subscriptions, no redundant state calls, no mobile blur, paused offscreen loops).
- **Reduced motion:** untouched paths — global CSS guard, `MotionConfig reducedMotion="user"`, parallax gate, particle reduced-motion null, Lenis unmount. The new gate only adds `animation-play-state: paused`, which cannot re-enable motion.

### 17.8 Remaining risks / open items
1. `PauseWhenOffscreen` initial state is "playing" until the first observer callback (runs within a frame of mount); offscreen instances pause immediately after. Verify on device that resume has no visible jump (CSS animations resume from frozen position by design).
2. The spin layer is oversized (`-inset-1/2`); its intersection is computed on the unclipped box — verify pause engages reliably when the hero is fully scrolled past on tablet/desktop.
3. `battle-pulse` dots and `sm`–`lg` continuous animations still run offscreen (deliberate, §17.0) — candidates only if a future trace shows cost.
4. Particle gate still loads the small wrapper module on mobile (engine/hooks now effectively free); eliminating the wrapper import at server call sites would need a shared client gate at each call site — not justified without bundle evidence.
5. All Phase A device-test items (§16.5) remain outstanding, plus: navbar hide/show feel with the state guard (should be identical), policy-page scroll indicator spot-check after duplicate removal.

---

## 18. Phase C Record — Scroll Architecture (PARTIAL: prompt truncated)

> **Scope notice:** the Phase C instruction received for this session ended mid-specification at the heading “## 3. Scroll Event Optimization” — sections 3 onward (tasks, rules, deliverables) were not transmitted. This record covers the fully specified parts only: §1 Lenis runtime inspection/fixes and §2 comparison protocol/outcome, plus an inventory against the §3 heading. **No default scroll behaviour was changed. Phase C is not complete until the truncated remainder is supplied.**

### 18.1 Lenis runtime inspection (§1) — findings
- **RAF lifecycle (verified correct):** single scheduling path — `autoRaf:false` + one `frame.update(update, true)` callback in `ScrollLifecycle`, cancelled via `cancelFrame` on cleanup. No duplicate RAF loop drives Lenis (Navbar's rAF is scroll-event-only; resize rAFs are one-off). No architecture change made or warranted.
- **Route transitions:** `pathname` resize effect + `popstate` reset/resize handle App Router navigation and history restoration; `stopInertiaOnNavigate:true` in options. **Micro-fix applied:** the popstate handler overwrote its pending resize `frameId` without cancelling the previous one (rapid successive popstates could stack resizes) — now cancels before rescheduling (`smooth-scroll.runtime.tsx`, one line, no behavioural change otherwise).
- **Provider lifecycle:** mount-gated lazy runtime (`SmoothScrollProvider`) keeps SSR untouched; runtime unmounts cleanly for reduced-motion and for the `?native-scroll=1` comparison. Controller registration/cleanup, reference-counted locks, and the “pending lock applied on register” path were traced and are correct, including the runtime-unmounts-while-locked case (body lock persists independently; `lockCount` reapplies on re-register).
- **Scroll-lock inconsistency (fixed):** the mobile bottom sheet uses `useSmoothScrollLock` (body overflow + Lenis `stop()`), but the announcement modal (`AnnouncementBanner.tsx`) hand-rolled `body.style.overflow` save/restore and never stopped Lenis — desktop wheel input could scroll the page behind the modal, and its overflow save/restore would clobber the shared lock's captured value. **Fix:** banner now calls `useSmoothScrollLock(isOpen)`; manual overflow lines removed; focus/Escape/Tab-trap effect unchanged. Behaviour when Lenis is absent/native is identical (body lock still applies).
- **Memory:** no leak found — every listener/frame/controller registration has a matching cleanup; module lock counters are balanced by effect cleanups.

### 18.2 Mobile native-scroll comparison (§2) — outcome: no default change
- **Harness exists (Phase A):** `?native-scroll=1` forces native scrolling (runtime returns `null`); without it, existing Lenis behaviour applies. Scroll locks fall back to body-overflow, BackToTop to `window.scrollTo`, navbar native — so the comparison is safe on any route.
- **Measurement status: not measured.** No browser/DevTools or real device is available in this environment, so scroll responsiveness, touch behaviour, frame stability, input latency, inertia feel, and battery/CPU overhead **were not compared empirically**. Per instructions, default configuration is unchanged.
- **Protocol for the reviewer (mid-tier Android, Chrome, 4× CPU throttle):** (1) load `/` (Lenis) and `/?native-scroll=1` (native) with Performance traces while scrolling the hero and a full-page pass; compare long tasks, frame drops, and scroll-input latency; (2) check anchor links (`#tournaments`, `#how-it-works`), BackToTop, announcement modal wheel containment, bottom-sheet lock, and route changes in both modes; (3) only gate Lenis off on mobile if native is measurably smoother on the target device class.

### 18.3 Scroll-event inventory (against the truncated §3 heading — no new changes beyond §18.1)
Already optimized in Phases A–B and re-verified: Navbar passive listener + RAF + transition-only state; global progress and HowItWorks MotionValue-driven with threshold/index-guarded state; BackToTop state-free (MotionValue `pathLength`); hero parallax desktop-gated (no mobile subscription); duplicate policy progress removed. Remaining known scroll consumers are the Lenis wheel handler itself (`syncTouch:false`) and one-off rAF focus calls in policy navigation. Any further §3 work awaits the complete specification.

### 18.4 Phase C changes + verification (partial)
- **Files changed:** `src/components/announcement/AnnouncementBanner.tsx` (shared scroll lock), `src/features/smooth-scroll/smooth-scroll.runtime.tsx` (popstate rAF cancel guard). No config/env/default changes.
- `npx tsc --noEmit` exit 0 · `npm run lint` exit 0 · `npm run build` exit 0 (21 routes).
- Production smoke test: `/`, `/?native-scroll=1`, `/terms`, `/tournaments` all HTTP 200. Client-side scroll behaviour (locks, comparison feel) **not** verifiable in this environment — device testing per §18.2 protocol remains required.
- **Outstanding:** the truncated remainder of the Phase C spec (§3 onward). Resend it to complete Phase C; do not treat this partial record as Phase C completion.

---

## 18.3 Phase C — Scroll Architecture Optimization

> Continuation covering §3–§8 of the completed Phase C specification. §1–§2 above (§18.1–§18.2) not repeated; no regression found there. Evidence classes are labelled: **[Inspection]** code/source, **[Automated]** commands actually run, **[Browser/device]** none available in this environment — marked NOT TESTED, never claimed as passed.

### 1. Files inspected
All of `src/features/smooth-scroll/*`; scroll consumers: `Navbar.tsx`, `scroll/useScrollProgress.ts`, `ScrollProgress.tsx`, `scroll/BackToTop.tsx`, `HowItWorksSection.tsx` + `StepCard.tsx`, `ParallaxVisual.tsx`, `ParticleBackground.tsx` (viewport gate); lock consumers: `AnnouncementBanner.tsx`, `mobile-bottom-nav.tsx`, `more-bottom-sheet.tsx`, `smooth-scroll.hooks.ts`, `smooth-scroll.controller.ts`; policy nav (`PolicySidebar`/`PolicyMobileNavigation` focus rAF, by grep); `TournamentFilters.tsx` (`data-lenis-prevent-touch` verified against installed `lenis@1.3.30` dist, which does honour that attribute); whole-`src` greps for `addEventListener`, `useScroll`/`useMotionValueEvent`/`useTransform`, `body.style.overflow`, `backdrop-blur/filter`, Dialog/Drawer/Sheet components (none exist in `src/components/ui`).

### 2. Scroll consumers inventory (§3)

| # | Consumer | Needs | State vs MotionValue | Passive/RAF | Duplicates | Mobile/offscreen waste | Cleanup |
|---|---|---|---|---|---|---|---|
| 1 | `Navbar` header | direction + `scrollY` thresholds | Discrete `hidden` state, transition-only since Phase B | Passive + rAF-throttled ✓ | None (unique info) | Runs everywhere; mobile blur removed Phase B | Listener + rAF cancelled ✓ |
| 2 | `useScrollProgress` (global bar + ring) | page progress + >300px visibility | **MotionValues** (`scaleX`, `pathLength`); state flips only at threshold | FM-managed; no blind throttle added | None after Phase B dedup (§17.4) | Meaningful on mobile; spring still integrates under reduced-motion (unused value selected away) — accepted, trivial; fixing needs a split-component restructure for negligible gain | FM subscriptions auto-clean ✓ |
| 3 | `HowItWorksSection` | section progress → line + active step | Line = MotionValue; `activeIndex` equality-guarded (≤3 changes/pass) | FM-managed | None | Subscription runs on mobile too, but step highlighting is a real mobile interaction — kept deliberately (§6 rule) | FM auto-clean ✓ |
| 4 | `ParallaxVisual` (hero) | target progress → `y` | MotionValue only | FM-managed | None | **None on mobile**: subscription never created <1024px/coarse (Phase A) | matchMedia unsubscribed; branch unmounts cleanly ✓ |
| 5 | `scroll/BackToTop` | >300px visibility (via #2) | No own listener/state per frame; AnimatePresence on flip | n/a | None | Renders nothing <300px | FM/Lenis controller fallbacks ✓ |
| 6 | `policy/BackToTop` | >480px visibility | `setVisible` on **every** scroll event, unthrottled | Passive but unthrottled | **Duplicate implementation — but zero imports (dead code)** | None at runtime (never mounted) | n/a → **deleted** (§18.3.5) |
| 7 | Lenis runtime | wheel/touch/anchors | Internal virtual-scroll state; `syncTouch:false` | Single FM `frame.update` loop | None (see §18.1) | Mounts on mobile (unchanged pending §18.2 device evidence) | frame/controller/popstate all cleaned ✓ |
| 8 | matchMedia gates (`ParticleBackground`, `ParallaxVisual`, reduced-motion hook) | breakpoint / motion preference | Store snapshots, no scroll work | change events only | Particle gate now single-store (Phase B) | None | Each unsubscribes ✓ |
| 9 | Policy nav focus (`requestAnimationFrame(focusPolicySection)`) | one-off focus after click | — | One-off rAF | None | None | Self-completing ✓ |

No `document` scroll listeners and no `resize`/`orientationchange` listeners exist in `src` (Lenis `autoResize` handles resize internally). Only two raw `window` scroll listeners existed in the codebase: #1 and the dead #6.

### 3. Findings (§3–§6) and issues discovered
- **[Inspection] §3:** Remaining consumers are already MotionValue/threshold based; no per-scroll-frame React renders found anywhere. Issues: dead unthrottled listener implementation (#6, deleted); reduced-motion spring waste (#2, accepted/documented).
- **[Inspection] §4 locks:** Inventory of overlays is exactly: announcement modal, mobile bottom sheet (both now on the shared ref-counted lock after §18.1), Navbar mobile menu (non-modal dropdown, no lock by design — Escape/outside-tap/popstate close it), tournament filter strip (nested horizontal scroller; `data-lenis-prevent-touch` **verified honoured** by installed Lenis), radix Accordion (inline expander, correctly lock-free). Body-overflow manipulation now exists in exactly one place (`smooth-scroll.hooks.ts`). Nested-lock, unmount-while-locked, previous-overflow, Lenis/native, wheel/touch/keyboard and inner-scroll behaviour all trace correctly in code (ref-counted counters; capture-at-first-lock; `data-lenis-prevent` on sheet/modal scroll regions; focus trap in banner untouched). **Issue:** sheet and modal survived browser back/forward while the Navbar menu closed on `popstate` — inconsistent overlay lifecycle in a layout-persistent shell (§5). Fixed (§18.3.5).
- **[Inspection] §5 navigation:** Installed `lenis.d.ts` confirms `reset()` = “stop animation and sync Lenis to the page” — the runtime's popstate `reset()+resize()` preserves browser restoration, it does not scroll to top. Push navigation relies on Next's default top-reset + pathname resize effect; stale rAFs are cancelled by effect cleanups; lock owners in the persistent layout release via effect cleanup or their popstate handlers. **Residual risk (uncertain, not changed):** Lenis `anchors:true` with no explicit offset vs CSS `scroll-padding-top:6rem` (native-mode only) — anchor landing under the sticky header in Lenis mode needs a device check before any offset change.
- **[Inspection] §6 mobile:** Remaining mobile scroll work = global progress (MotionValue), navbar (passive/RAF, no blur <640px), HowItWorks (meaningful, guarded), one-time reveals, lazy particles (now hook-free on mobile). Blur inventory re-checked: modal backdrops `blur-sm` are transient (page locked beneath); **issue:** `ContactForm` carried `backdrop-blur-xl` over opaque `surface-card` (solid `--card`) — zero visual effect, nonzero paint cost. Fixed (§18.3.5). Parallax already desktop-only; reduced-motion paths unchanged throughout.

### 4. Changes made (each with reason; all small/reversible)
| File | Change | Reason |
|---|---|---|
| `src/components/mobile-nav/mobile-bottom-nav.tsx` | `popstate` closes the More sheet (releases shared lock) | §5 consistency with Navbar menu precedent (§18.3.3) |
| `src/components/announcement/AnnouncementBanner.tsx` | `popstate` closes the modal (releases shared lock) | Same §5 inconsistency, both layout-persistent overlays |
| `src/components/policy/BackToTop.tsx` | **Deleted** | Dead competing scroll listener (zero imports; code comments already record global replacement) |
| `src/components/forms/ContactForm.tsx` | Removed `backdrop-blur-xl` | No-op blur over opaque card (§6) |

(+ §18.1 fixes earlier in Phase C: shared lock in banner, popstate rAF guard in runtime.)

### 5. Files changed in Phase C (§18.1 + continuation)
Modified: `AnnouncementBanner.tsx`, `mobile-bottom-nav.tsx`, `ContactForm.tsx`, `smooth-scroll.runtime.tsx` (Phase A comparison hook + §18.1 guard). Deleted: `ReadingProgress.tsx` (Phase B), `policy/BackToTop.tsx`. Added: none in Phase C. No defaults, dependencies, or visual design changed.

### 6–7. Verification — commands actually run **[Automated]**
- `npx tsc --noEmit` → exit 0. `npm run lint` → exit 0. `npm run build` → exit 0 (Next.js 16.3.0, 21 routes).
- Production smoke (`next start` + HTTP): `/`, `/?native-scroll=1`, `/contact-us`, `/terms`, `/tournaments` → all 200; built JS chunks contain the new `popstate` handlers.
- **[Browser/device] performance:** none captured. No FPS/CPU/battery/input-latency/smoothness improvement is claimed anywhere in this section.

### 8–9. Functional tests
**Performed:** build/lint/types, HTTP 200 smoke on the routes above, SSR/DOM artifact checks from prior phases (§17.7, §18.4), code-trace verification of lock counting/cleanup and Lenis `reset()` semantics.
**NOT TESTED (no browser/device in this environment — explicitly not claimed as passed):** homepage/hero scrolling feel; navbar hide/show; BackToTop; progress indicator; anchor navigation; route navigation; browser back/forward (incl. new popstate-close behaviour); announcement modal & bottom-sheet open/close and nested scrolling; scroll-lock cleanup after unmount; reduced-motion rendering; native-scroll comparison mode; mobile/tablet/desktop viewports; resize/orientation changes. All require the §18.2 device protocol plus a pass over this list.

### 10. Remaining risks / recommendations
1. Anchor offset under sticky header in Lenis mode (§18.3.3) — device-check first; do not add offset blindly.
2. Reduced-motion spring in `useScrollProgress` still subscribes — trivial; revisit only with trace evidence.
3. Lenis-on-mobile default remains undecided pending §18.2 measurements (by design).
4. `sm`–`lg` decorative animations still run offscreen on tablet (Phase B accepted risk, §17.8).
5. New popstate-close behaviour for sheet/modal needs one device pass (back button with overlay open, both Lenis and `?native-scroll=1`).

---

## 19. Phase D — Animation Rendering & Asset Performance

> Evidence classes: **[Measured]** values actually obtained this session; **[Inspection]** code/source; **[Browser/device]** NOT TESTED (none available). No FPS/LCP/CLS/INP/CPU/battery claim is made.

### 19.1 Hero assets (§2) — measured delivery, no conversion justified
Source dimensions via Sharp metadata (already in Next's dependency tree; no install): `kelly.jpg` **1080×1920**, 178,811 B JPEG; `real-battle-avatar.avif` **1254×1254**, 35,289 B; tournament-detail/`hayato.avif` 736×1104 (matches its 720×1080 attrs).
Delivered sizes measured against the production optimizer (`/_next/image`, q75) **[Measured]**:

| Request | AVIF-capable client | JPEG fallback client |
|---|---|---|
| kelly `w=640` | **29,905 B** `image/avif` | 61,464 B `image/jpeg` |
| kelly `w=1080` | 69,791 B `image/avif` | — |
| avatar `w=640` | **15,910 B** `image/avif` | — |
| avatar `w=828` | 22,019 B `image/avif` | 50,573 B `image/jpeg` |

Findings: `next.config.ts` already negotiates AVIF→WebP→JPEG (`images.formats`) and serves responsive variants from the corrected `sizes` (Phase A), so **manual source conversion would change only repository/origin bytes, not delivered bytes — not done** (no blind conversion, no quality sacrifice; delivered quality is the existing q75 throughout). Priority audit: exactly two `priority` images exist site-wide — hero avatar (LCP candidate, preloaded; re-verified Phase D smoke) and the tournament-detail hero — kelly is correctly non-preloaded decorative. No duplicate downloads (kelly `<640px` only via the `0px`-sizes desktop trick; avatar single `fill` in an aspect container). Below-fold images (thumbnails, hayato) are non-priority with correct `sizes`/aspect containers. **No asset files changed in Phase D.**

### 19.2 CSS animation classification (§3)
| Animation | Where | Class | Disposition |
|---|---|---|---|
| Conic spin 9s infinite | HeroVisual, `sm`+ only | Compositor (transform) on a large gradient layer — paint-heavy while running | Hidden on phones (A), paused offscreen (B) |
| `float-soft` 6s infinite | Hero trophy chip, `sm`+ | Compositor (transform) | Paused offscreen (B) |
| `battle-pulse` 2.4s infinite | Live-status 6px dots | Compositor, negligible area | Kept (§17.0 reasoning) |
| `animate-spin` loaders | ContactForm, States | Compositor; transient/important feedback | Kept |
| Accordion down/up (height) | doc FAQ accordion (legal pages) | **Layout-triggering**, brief + interaction-only | Kept; not on homepage hero path |
| FAQ grid-rows transition | `FaqItem` | Layout-ish, brief + interaction-only | Kept |
| `[data-reveal]` 700ms opacity/transform | 31 Reveal call sites | Compositor properties, **but permanent `will-change`** | **Fixed — §19.4** |
| Hover transitions (`transition-all`, shadows) | cards/buttons/nav underline | Interaction-only paint/transform | Kept |
| `frame-sheen` keyframes | `hero.css` | **Unused/redundant** (zero references; distinct from static `.card-sheen`) | **Removed — §19.4** |

No background-position, box-shadow, or filter/backdrop-filter **animations** exist (grep-verified); no animated pseudo-elements (`.card-sheen::after` is a static masked gradient).

### 19.3 Visual effects (§4) and JS costs (§5)
- **[Inspection]** No grain/noise textures, blend modes, or animated blur/glow effects exist in `src`. Static costs are the hero gradient/glow stacks and glass shadows — already reduced on mobile (Phase A: fewer layers, no mobile backdrop blur; Phase B: mobile glass off; navbar blur `sm`+ only), and modal `blur-sm` backdrops are transient with the page locked beneath. Grid backdrop paints once (static gradients + mask).
- **[Inspection]** No `memo`/`useMemo`/`useCallback` scatter was added: the only animation-state renders are threshold/index-guarded (Phases B–C), `CountUp` ticks are one-shot and brief, tournament lists are ≤9 cards, and all heavy modules (Lenis, particles engine, scroll progress, below-fold sections) are already lazy/dynamic with `optimizePackageImports` for framer-motion/lucide/react-icons. No demonstrable JS-cost change was justified in Phase D.

### 19.4 Changes made
| File | Change | Reason |
|---|---|---|
| `src/styles/components.css` | Removed permanent `will-change: opacity, transform` from `[data-reveal]` | The FM reveal path never adds `.is-visible`, so the hint promoted all 31 Reveal wrappers (large section containers) for page lifetime. Hint-only property: zero visual/behaviour change; browsers promote during the animation itself. |
| `src/sections/hero/hero.css` | Removed dead `@keyframes frame-sheen` (file now comment-only; import retained) | Zero references in code; `grep` + built-CSS check confirm absence |

### 19.5 Mobile viewports 360/375/390/430px (§6) — inspection only
All four widths fall in the `<640px` band, so Phase A/B/C mobile treatments apply uniformly: kelly cover (optimizer `w=640` AVIF ≈29.9 KB measured), avatar `92vw` aspect-square slot (no CLS source: aspect containers everywhere — avatar, kelly absolute, tournament `16/8.5`, hayato width/height attrs), opaque text card, stacked full-width CTAs, wrapping highlight chips, fixed bottom nav with `pb-20` spacer + safe-area BackToTop offset, `overflow-x: clip` + hero `overflow-hidden` against glow overflow. No horizontal-overflow or layout-shift source was found by inspection; **actual rendering at these widths is NOT TESTED** (no browser/device — see §19.6).

### 19.6 Verification (§7–§8)
- **[Automated]** `npx tsc --noEmit` exit 0 · `npm run lint` exit 0 · `npm run build` exit 0 (21 routes) · prod smoke: `/`, `/tournaments`, `/contact-us` HTTP 200 (home initially raced server-ready, 200 on retry; avatar preload + kelly present in SSR); built CSS verified to contain **no** `will-change:opacity,transform` and **no** `frame-sheen`, while `battle-pulse` remains.
- **[Measured]** Optimizer delivered-byte probes in §19.1 (endpoint responses on this machine's production build).
- **[Browser/device] NOT TESTED:** Lighthouse/LCP/CLS/INP/long-tasks/paint-composite costs/frame stability; hero appearance at 360–430px; reduced-motion visual pass; navbar/scroll interaction feel; console-error sweep in a real browser. Exact device protocol: mid-tier Android, Chrome 4× CPU + Slow-4G throttling, traces for `/` with and without `?native-scroll=1`, Lighthouse mobile on `/`, and screenshot diffs of the hero at 360/390/430px before/after §19.4.

### 19.7 Remaining risks
1. `[data-reveal]` CSS transition still overlaps FM's JS-driven transform (pre-existing, works; untouched).
2. Delivered-byte gains assume AVIF-capable clients; JPEG fallback is ~2× (measured) — inherent, not addressable without quality trade-offs.
3. Modal `blur-sm` backdrops and `sm`–`lg` continuous animations remain (transient/paused-where-visible; §17.8 carries forward).
4. All §18.3.9 / §16.5 device-test items remain outstanding; Phase E verification still requires a real browser/device session.

---

## 20. Phase E — Real-World Performance Validation & Final Optimization

### 20.1 Testing environment
- **OS:** Windows NT 10.0.22631. **Browser:** Microsoft Edge **158.0.4370.61** (`--headless=new`, Chromium; no Google Chrome installed). **Lighthouse:** 13.8.0 via `npx` with `CHROME_PATH`→Edge (chrome-launcher ignores `--chrome-path` for Edge in this setup). **Node:** v26.13.1. **Playwright/Puppeteer:** not installed. **Real device:** none available.
- **Build:** production (`next build` + `next start` on `localhost:3100`; not dev server). Working tree at commit `b4933c4` plus uncommitted Phase A–E changes.
- **Emulation:** Lighthouse mobile preset (Moto G Power 412×823, simulated Slow-4G, 4× CPU) and desktop preset; custom CDP at 390×844 DSF 2 + touch, screenshots at 360/375/390/430×844 and 844×390 landscape. **Caveat:** Lighthouse “simulate” throttling over a localhost origin understates real-network RTT; scores are lab comparisons under identical conditions, **not field Core Web Vitals**. Lab INP audit was absent (`n/a`) — INP is **NOT MEASURED** in either mode; field INP requires real-user data (CrUX/RUM), unavailable here.

### 20.2 Core Web Vitals lab results (baseline = Phases A–D code) **[Measured — Lighthouse lab]**

| Route | Preset | Score | FCP | LCP | CLS | TBT | TTI | Server resp. | Long tasks | Bytes |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | mobile | 30 | 3.5s | 6.9s | 0 | 7,600ms | 13.5s | 550ms | 20 | 692KiB |
| `/` | desktop | 61 | 0.6s | 0.6s | 0 | 2,840ms | 6.2s | 30ms | 17 | 704KiB |
| `/tournaments` | mobile | 40 | 2.4s | 5.8s | 0 | 2,820ms | 6.5s | 20ms | 20 | 612KiB |
| `/tournaments` | desktop | 76 | 0.4s | 1.5s | 0 | 400ms | 2.4s | 20ms | 11 | 664KiB |
| `/contact-us` | mobile | 48 | 1.0s | 5.9s | 0 | 3,150ms | 6.5s | 30ms | 20 | 598KiB |
| `/contact-us` | desktop | 95 | 0.4s | 0.4s | 0 | 180ms | 1.3s | 10ms | 6 | 597KiB |
| `/terms` | mobile | 73 | 1.0s | 1.0s | 0 | 1,800ms | 5.6s | 30ms | 14 | 628KiB |
| `/terms` | desktop | 98 | 0.4s | 0.4s | 0 | 130ms | 1.3s | 20ms | 6 | 628KiB |

CLS is 0 on every route/preset. Homepage LCP element (mobile) is the kelly `<img>` (412×540); its breakdown was **resourceLoadDelay 4,035ms / resourceLoadDuration 10,357ms / elementRenderDelay 1,253ms** — the image carried `loading="lazy"` despite being the LCP element. Home main-thread (mobile): Script Evaluation 7.2s + Style&Layout 6.4s + Other 5.0s of 20.7s total; biggest boot-up chunks are the shared framer/React chunks (72.6KiB + 43.3KiB transferred). No tsparticles chunk loads on mobile (verified in network list). Tournaments/contact mobile LCP (5.8s/5.9s) share the heavy-JS pattern; not deep-dived (see §20.9).

### 20.3 Animation / frame profiling **[Measured — CDP headless emulation, not a real GPU]**
390×844 DSF-2 touch emulation, 26 wheel events + settle, rAF-delta sampler + longtask/layout-shift observers:
- **Lenis (default):** median frame 25ms, p95 27ms, max 125ms, >33ms: 7/362 frames, >50ms: 3; long tasks 2 (longest 93ms); CLS 0.0003.
- **Native (`?native-scroll=1`):** median 25ms, p95 50ms, max 177ms, >33ms: 19, >50ms: 11; long tasks 2 (57ms); CLS 0.0003.
Headless rAF cadence caps both medians (~40Hz), native mode travelled farther (14,804px vs 8,450px) with instant jumps, so this compares *frame stability under identical injected wheel input in emulation only*. It leans “keep Lenis” but is **not** real-device evidence (§20.6).

### 20.4 Mobile viewport checks **[Measured — CDP screenshots, visually inspected]**
360/375/390/430×844 portrait + 844×390 landscape screenshots captured; 360, 390 and landscape visually verified: hero renders correctly (kelly cover → opaque text card → wrapping chips → full-width CTAs → bottom nav), no horizontal overflow, no overlap, premium identity intact; landscape correctly switches to `sm`+ layout (kelly hidden, full “Download App” label). The CDP “desktop” screenshot is **invalid as a desktop check** (`clearDeviceMetricsOverride` retained the small viewport) — desktop layout evidence rests on the Lighthouse desktop runs (CLS 0) and code inspection. Emulation ≠ device GPU (per spec).

### 20.5 CPU / memory **[Measured — CDP Performance.getMetrics]**
Sequence home → SPA-click `/tournaments` → `history.back()` → open/close bottom sheet ×2 (Escape): heap 9.41MB → 11.57MB → 11.27MB → 11.55/11.77MB while open → 11.84MB at end; sheet opened/closed correctly both cycles; URL returned to `/` on back. Node count rose 3,873→6,947 after SPA navigation (retained router/bfcache pages; `Documents` 3) — **not** called a leak: heap is flat across sheet cycles and no monotonic growth pattern was demonstrated. Listener counts fluctuate with context churn and are not treated as leak evidence. Idle-CPU/battery: NOT MEASURED.

### 20.6 Lenis vs native (§5 of spec)
Under identical emulation (§20.3) Lenis showed the more stable frame distribution; anchors/locks/BackToTop share the same fallbacks in both modes (Phases A/C). **Decision: default unchanged** (Lenis on). Real-device touch/inertia feel remains NOT TESTED and could overturn this — no preference-based call was made.

### 20.7 Bottleneck fixed (proven) and before/after (§7–§8)
**Fix (only code change in Phase E):** `src/sections/hero/HeroSection.tsx` — kelly image `loading=lazy` (default) → `priority`, keeping the `sizes="(max-width:639px) 100vw, 0px"` desktop trick. Mechanism measured before: lazy LCP discovery delay 4,035ms (simulated). Re-measured under identical Lighthouse presets (single run each; desktop run-to-run variance was also observed, e.g. TBT 2,840→1,740ms, so small deltas are **not** claimed as improvements):

| Metric (home, mobile preset) | Before | After | Δ |
|---|---|---|---|
| Performance score | 30 | **69** | +39 |
| LCP | 6.9s | **1.9s** | −5.0s (load-delay subpart 4,035ms→102ms) |
| FCP | 3.5s | 1.1s | −2.4s |
| CLS | 0 | 0 | 0 |
| TBT | 7,600ms | 2,960ms | −4,640ms (incl. run variance) |
| TTI | 13.5s | 6.1s | −7.4s |
| Main-thread work | 20.7s | 8.5s | −12.2s (incl. variance) |
| Total bytes | 692KiB | 692KiB | 0 |
| Desktop preset: score / LCP / bytes | 61 / 0.6s / 704KiB | 63 / 0.6s / 734KiB | +30,494B = hidden kelly `w=640` variant now preloaded on desktop (quantified cost of the fix; desktop LCP unchanged) |

Other routes: no code path changed → after = N/A (not re-run). INP/frame-stability/heap before-after: INP N/A; frames measured only post-fix (§20.3); heap post-fix only (§20.5). No baseline was fabricated.

Not fixed (no safe, proven, small fix): homepage JS boot-up (shared framer/React chunks dominate scripting; unused-JS savings flagged by Lighthouse are only ~22KiB); tournaments/contact mobile LCP ≈5.8–5.9s (same JS pattern; needs its own deep-dive); desktop LCP render-delay (2,840ms subpart, baseline) — all recorded for a future phase, per scope rules.

### 20.8 Regression results
- **[Automated]** `npx tsc --noEmit` exit 0 · `npm run lint` exit 0 · `npm run build` exit 0 (21 routes, rebuilt after the Phase E fix and used for all “after” runs) · HTTP smoke 200: `/`, `/tournaments`, `/contact-us`, `/terms`, `/?native-scroll=1`.
- **[Browser via CDP]** SPA navigation + back restoration ✓; bottom-sheet open/Escape-close ×2 ✓; wheel-scroll both modes ✓; screenshots §20.4 ✓.
- **NOT TESTED:** announcement modal (local announcements API unavailable → banner empty; modal path exercised only by code trace in §18.1), anchor-link clicks, BackToTop click, navbar hide/show visual pass, reduced-motion emulation, tournament filtering interaction, real-device GPU/touch, field INP/CWV, long-session memory growth.

### 20.9 Production-readiness assessment
**Conditionally ready.** CLS is perfect across all lab runs; the one proven mobile-LCP defect (lazy-loaded LCP image) is fixed with a quantified 30KB desktop cost; scroll architecture, locks, and lifecycle issues from Phases A–D are closed or explicitly bounded. Residual lab weakness is homepage JS main-thread cost (framework/framer boot-up), which is an architecture-level decision, not a safe Phase E patch. Before calling mobile “fast”, one real mid-tier Android pass remains mandatory: hero scroll feel, Lenis touch inertia, sheet/modal behaviour, and a field/Lighthouse run against the production origin (not localhost). No Phase F work was started.
