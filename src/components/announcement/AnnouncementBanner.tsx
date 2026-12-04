"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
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

const VARIANTS: Record<
  AnnouncementVariant,
  { icon: LucideIcon; bar: string }
> = {
  info: { icon: Info, bar: "border-info/20 bg-info-soft text-info" },
  warning: {
    icon: AlertTriangle,
    bar: "border-brand/25 bg-brand-soft text-brand",
  },
  maintenance: {
    icon: Wrench,
    bar: "border-border bg-elevated text-foreground",
  },
  promo: { icon: Megaphone, bar: "border-live/20 bg-live-soft text-live" },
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

const ctaClassName =
  "shrink-0 rounded-full bg-white/70 px-2.5 py-1 text-xs font-semibold shadow-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";

const iconButtonClassName =
  "shrink-0 rounded-md p-1 transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";

const AnnouncementBanner = () => {
  const [dismissal, setDismissal] = useState<{
    hydrated: boolean;
    keys: Set<string>;
  }>(() => ({ hydrated: false, keys: new Set() }));
  const [activeIndex, setActiveIndex] = useState(0);

  const { data, isPending, isError } = useQuery({
    queryKey: ["announcements", "public"],
    queryFn: getPublicAnnouncements,
    staleTime: 60_000,
    retry: 1,
  });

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
  };

  const showPrevious = () => {
    setActiveIndex((index) => (index - 1 + visible.length) % visible.length);
  };

  const showNext = () => {
    setActiveIndex((index) => (index + 1) % visible.length);
  };

  return (
    <div
      role="region"
      aria-label="Site announcement"
      className={`relative flex min-h-10 w-full items-center gap-2.5 border-b px-3 py-1.5 text-sm sm:px-4 ${variant.bar}`}
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" />

      <p className="min-w-0 flex-1 truncate">
        <span className="font-semibold">{current.title}</span>
        {current.message ? (
          <span className="ml-2 opacity-80">{current.message}</span>
        ) : null}
      </p>

      {actionLabel && actionUrl ? (
        isExternalUrl(actionUrl) ? (
          <a
            href={actionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={ctaClassName}
          >
            {actionLabel}
          </a>
        ) : actionUrl.startsWith("/") ? (
          <Link href={actionUrl} className={ctaClassName}>
            {actionLabel}
          </Link>
        ) : (
          <a href={actionUrl} className={ctaClassName}>
            {actionLabel}
          </a>
        )
      ) : null}

      {showControls ? (
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={showPrevious}
            aria-label="Previous announcement"
            className={iconButtonClassName}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
          </button>
          <span className="hidden text-xs font-medium tabular-nums opacity-70 sm:inline">
            {safeIndex + 1}/{visible.length}
          </span>
          <button
            type="button"
            onClick={showNext}
            aria-label="Next announcement"
            className={iconButtonClassName}
          >
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      ) : null}

      {showClose ? (
        <button
          type="button"
          onClick={dismissCurrent}
          aria-label="Dismiss announcement"
          className={iconButtonClassName}
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </div>
  );
};

export default AnnouncementBanner;
