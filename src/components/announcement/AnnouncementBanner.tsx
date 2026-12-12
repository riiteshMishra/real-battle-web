"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Info,
  Megaphone,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  getPublicAnnouncements,
  type AnnouncementVariant,
  type PublicAnnouncement,
} from "@/src/services/announcements";
import { useSmoothScrollLock } from "@/src/features/smooth-scroll/smooth-scroll.hooks";

const VARIANTS: Record<
  AnnouncementVariant,
  { icon: LucideIcon; label: string; bar: string; chip: string }
> = {
  info: {
    icon: Info,
    label: "Info",
    bar: "border-info/20 bg-info-soft text-info",
    chip: "bg-info-soft text-info",
  },
  warning: {
    icon: AlertTriangle,
    label: "Warning",
    bar: "border-brand/25 bg-brand-soft text-brand",
    chip: "bg-brand-soft text-brand",
  },
  maintenance: {
    icon: Wrench,
    label: "Maintenance",
    bar: "border-border bg-elevated text-foreground",
    chip: "bg-elevated text-foreground",
  },
  promo: {
    icon: Megaphone,
    label: "Promo",
    bar: "border-live/20 bg-live-soft text-live",
    chip: "bg-live-soft text-live",
  },
};

const normalizeVariant = (type?: string | null): AnnouncementVariant => {
  const value = (type ?? "").toLowerCase();
  return value === "warning" ||
    value === "maintenance" ||
    value === "promo" ||
    value === "info"
    ? value
    : "info";
};

const dismissKey = (announcement: PublicAnnouncement) =>
  `${announcement._id}:${announcement.updatedAt}`;

const isExternalUrl = (url: string) => /^https?:\/\//i.test(url);

const barCtaClassName =
  "hidden shrink-0 items-center rounded-full bg-white/70 px-2.5 py-1 text-xs font-semibold shadow-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current sm:inline-flex";

const modalCtaClassName =
  "inline-flex shrink-0 items-center justify-center rounded-full bg-brand-fill px-4 py-2 text-sm font-semibold text-brand-foreground shadow-sm transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const barIconButtonClassName =
  "shrink-0 rounded-md p-1 transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";

const modalIconButtonClassName =
  "shrink-0 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const modalCloseButtonClassName =
  "inline-flex shrink-0 items-center justify-center rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const AnnouncementBanner = () => {
  const [dismissal, setDismissal] = useState<{
    hydrated: boolean;
    keys: Set<string>;
  }>(() => ({ hydrated: false, keys: new Set() }));
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Shared lock (body overflow + Lenis stop), reference-counted like the
  // mobile bottom-sheet lock. Replaces the previous manual overflow toggle,
  // which left Lenis wheel-scrolling the page behind the modal.
  useSmoothScrollLock(isOpen);

  // Browser back/forward closes the modal (and releases its scroll lock),
  // matching the Navbar mobile menu and bottom-sheet behaviour.
  useEffect(() => {
    const onPopState = () => setIsOpen(false);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const [data, setData] = useState<PublicAnnouncement[] | undefined>();
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    let active = true;

    getPublicAnnouncements()
      .then((items) => {
        if (active) setData(items);
      })
      .catch(() => {
        if (active) {
          setData([]);
          setIsError(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const isPending = data === undefined;
  const announcements = useMemo(() => data ?? [], [data]);

  useEffect(() => {
    const keys = new Set<string>();

    try {
      for (const announcement of announcements) {
        const key = dismissKey(announcement);
        if (window.localStorage.getItem(key) === "1") keys.add(key);
      }
    } catch {
      // localStorage can be unavailable (private mode / blocked storage).
    }

    // Read persisted dismissals after mount so server and client markup match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDismissal({ hydrated: true, keys });
  }, [announcements]);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (
        event.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === panelRef.current)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  const visible = useMemo(
    () =>
      announcements.filter(
        (announcement) => !dismissal.keys.has(dismissKey(announcement)),
      ),
    [announcements, dismissal.keys],
  );

  if (!dismissal.hydrated || isPending || isError || visible.length === 0) {
    return null;
  }

  const safeIndex = activeIndex % visible.length;
  const current = visible[safeIndex];
  const variant = VARIANTS[normalizeVariant(current.type)];
  const Icon = variant.icon;
  const showControls = visible.length > 1;
  const showClose = current.isDismissible !== false;
  const actionLabel = current.actionLabel?.trim();
  const actionUrl = current.actionUrl?.trim();

  const closeModal = () => setIsOpen(false);

  const dismissCurrent = () => {
    const key = dismissKey(current);

    try {
      window.localStorage.setItem(key, "1");
    } catch {
      // Ignore storage failures — dismissal still applies for this session.
    }

    setDismissal((previous) => {
      const next = new Set(previous.keys);
      next.add(key);
      return { ...previous, keys: next };
    });
    setActiveIndex(0);
    setIsOpen(false);
  };

  const showPrevious = () => {
    setActiveIndex((index) => (index - 1 + visible.length) % visible.length);
  };

  const showNext = () => {
    setActiveIndex((index) => (index + 1) % visible.length);
  };

  const renderAction = (className: string, onNavigate?: () => void) => {
    if (!actionLabel || !actionUrl) return null;

    if (isExternalUrl(actionUrl)) {
      return (
        <a
          href={actionUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
          onClick={onNavigate}
        >
          {actionLabel}
        </a>
      );
    }

    if (actionUrl.startsWith("/")) {
      return (
        <Link href={actionUrl} className={className} onClick={onNavigate}>
          {actionLabel}
        </Link>
      );
    }

    return (
      <a href={actionUrl} className={className} onClick={onNavigate}>
        {actionLabel}
      </a>
    );
  };

  return (
    <>
      <div
        role="region"
        aria-label="Site announcement"
        className={`relative flex min-h-10 w-full items-center gap-1.5 border-b px-3 py-1.5 text-sm sm:gap-2.5 sm:px-4 ${variant.bar}`}
      >
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-label={`Read announcement: ${current.title}`}
          className="group flex min-w-0 flex-1 items-center gap-2 rounded-md py-0.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        >
          <Icon aria-hidden="true" className="size-4 shrink-0" />
          <span
            aria-hidden="true"
            className="size-1.5 shrink-0 rounded-full bg-current sm:hidden"
          />
          <span className="hidden shrink-0 items-center rounded-full border border-current bg-white/50 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase sm:inline-flex">
            {variant.label}
          </span>
          <span className="min-w-0 flex-1 truncate">
            <span className="font-semibold">{current.title}</span>
            {current.message ? (
              <span className="ml-2 hidden opacity-80 md:inline">
                {current.message}
              </span>
            ) : null}
          </span>
          <span className="flex shrink-0 items-center gap-0.5 text-[11px] font-semibold opacity-80">
            <span className="hidden sm:inline">Read</span>
            <ChevronRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </span>
        </button>

        {renderAction(barCtaClassName)}

        {showControls ? (
          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showPrevious();
              }}
              aria-label="Previous announcement"
              className={barIconButtonClassName}
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>
            <span className="hidden text-xs font-medium tabular-nums opacity-70 sm:inline">
              {safeIndex + 1}/{visible.length}
            </span>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showNext();
              }}
              aria-label="Next announcement"
              className={barIconButtonClassName}
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        ) : null}

        {showClose ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              dismissCurrent();
            }}
            aria-label="Dismiss announcement"
            className={barIconButtonClassName}
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        ) : null}
      </div>

      {isOpen ? (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-200 flex items-end justify-center sm:items-center sm:p-4"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close announcement"
            onClick={closeModal}
            className="bg-navy/45 absolute inset-0 h-full w-full cursor-default backdrop-blur-sm"
          />

          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="announcement-dialog-title"
            aria-describedby={
              current.message ? "announcement-dialog-message" : undefined
            }
            tabIndex={-1}
            data-lenis-prevent
            className="border-border-subtle bg-card text-foreground shadow-float relative flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border outline-none sm:max-h-[80vh] sm:rounded-3xl"
          >
            <div className="border-border-subtle flex items-start gap-3 border-b px-5 py-4">
              <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-full ${variant.chip}`}
              >
                <Icon aria-hidden="true" className="size-4" />
              </span>

              <div className="min-w-0 flex-1">
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${variant.bar}`}
                >
                  {variant.label}
                </span>
                <h2
                  id="announcement-dialog-title"
                  className="font-heading text-foreground mt-1.5 text-lg leading-snug font-semibold"
                >
                  {current.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={showClose ? dismissCurrent : closeModal}
                aria-label={
                  showClose ? "Dismiss announcement" : "Close announcement"
                }
                className={modalIconButtonClassName}
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            {current.message ? (
              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                <p
                  id="announcement-dialog-message"
                  className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line"
                >
                  {current.message}
                </p>
              </div>
            ) : null}

            <div className="border-border-subtle bg-elevated/60 flex flex-wrap items-center justify-end gap-2 border-t px-5 py-3">
              <button
                type="button"
                onClick={closeModal}
                className={modalCloseButtonClassName}
              >
                Close
              </button>
              {renderAction(modalCtaClassName, closeModal)}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};

export default AnnouncementBanner;
