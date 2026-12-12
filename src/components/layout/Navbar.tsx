"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiDownload, FiMenu, FiX } from "react-icons/fi";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Logo from "@/src/components/layout/Logo";
import DesktopNavigation, {
  type NavLink as DesktopNavLink,
} from "@/src/components/layout/navbar/DesktopNavigation";
import { MobileBottomNav } from "@/src/components/mobile-nav";
import {
  mobileNavLinks,
  mobileNavMeta,
} from "@/src/components/mobile-nav/mobile-nav.config";
import { isActivePath } from "@/src/components/mobile-nav/mobile-nav.utils";
import {
  buttonHover,
  buttonTap,
  ease,
  fadeUp,
  staggerContainer,
} from "@/src/lib/motion";
import { cn } from "@/lib/utils";

const primaryLinks: DesktopNavLink[] = [
  { label: "Tournaments", href: "/tournaments" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Rewards", href: "/#rewards" },
  { label: "Fair Play", href: "/#fair-play" },
  { label: "FAQ", href: "/faq" },
];

export default function Navbar() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  /* Direction-aware hide/show with a small threshold so minor scroll
     movements never flicker the bar. Transform-only = no layout shift. */
  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    // Mirror of state so scroll frames only call setHidden on an actual
    // hide/show transition, never redundantly.
    let hiddenNow = false;

    const update = () => {
      const y = window.scrollY;
      const delta = y - lastY;

      let next = hiddenNow;
      if (y <= 80 || delta < -8) next = false;
      else if (delta > 8) next = true;

      if (next !== hiddenNow) {
        hiddenNow = next;
        setHidden(next);
      }

      lastY = y;
      frame = 0;
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const onPopState = () => setMenuOpen(false);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  const isHidden = hidden && !menuOpen;

  return (
    <>
      <motion.header
        ref={headerRef}
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: isHidden ? "-100%" : 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.45, ease }}
        className="border-border-subtle bg-background/95 shadow-card sticky top-0 z-100 border-b sm:bg-background/85 sm:backdrop-blur-xl"
      >
        <div className="container-page flex h-14 items-center justify-between gap-4">
          <motion.span
            className="inline-flex"
            whileHover={buttonHover}
            whileTap={buttonTap}
          >
            <Logo />
          </motion.span>

          <DesktopNavigation links={primaryLinks} pathname={pathname} />

          <div className="flex items-center gap-2">
            <motion.span
              className="inline-flex"
              whileHover={buttonHover}
              whileTap={buttonTap}
            >
              <Link
                href="/download"
                className="group bg-brand-fill text-brand-foreground hover:bg-brand-hover inline-flex h-10 items-center gap-2 rounded-full px-3 text-xs font-semibold transition-colors sm:h-11 sm:px-5 sm:text-[13px]"
              >
                <FiDownload aria-hidden="true" className="size-4" />
                <span className="hidden sm:inline">Download App</span>
                <span className="sm:hidden">App</span>
              </Link>
            </motion.span>

            <motion.button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-menu"
              onClick={() => setMenuOpen((open) => !open)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="glass-chip text-foreground flex size-10 items-center justify-center rounded-full lg:hidden"
            >
              {menuOpen ? (
                <FiX aria-hidden="true" className="size-4" />
              ) : (
                <FiMenu aria-hidden="true" className="size-4" />
              )}
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="mobile-nav-menu"
              role="dialog"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.3, ease }}
              className="absolute inset-x-0 top-full z-99 overflow-hidden lg:hidden"
            >
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="glass-panel shadow-float mx-4 mt-2 rounded-3xl p-4 sm:mx-6 sm:p-5"
              >
                <nav
                  aria-label="Mobile primary"
                  className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                >
                  {mobileNavLinks.map((link) => {
                    const Icon =
                      mobileNavMeta[link.href]?.icon ?? mobileNavMeta["/"].icon;
                    const active = isActivePath(pathname, link.href);

                    return (
                      <motion.div key={link.href} variants={fadeUp}>
                        <Link
                          href={link.href}
                          onClick={() => setMenuOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-2 rounded-2xl px-3 py-3 text-[12px] font-medium transition-colors",
                            active
                              ? "bg-brand-soft text-brand font-semibold"
                              : "text-foreground hover:bg-elevated bg-white/60",
                          )}
                        >
                          <Icon
                            aria-hidden={true}
                            className="size-4 shrink-0"
                          />
                          <span className="truncate">{link.label}</span>
                        </Link>
                      </motion.div>
                    );
                  })}
                </nav>

                <motion.div variants={fadeUp}>
                  <Link
                    href="/download"
                    onClick={() => setMenuOpen(false)}
                    className="bg-brand-fill text-brand-foreground mt-3 flex h-9 items-center justify-center gap-x-2 rounded-full text-[13px] font-semibold"
                  >
                    <FiDownload aria-hidden="true" className="size-4" />
                    Download App
                  </Link>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <MobileBottomNav />
    </>
  );
}
