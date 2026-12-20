import { cache } from "react";
import { demoTournaments } from "@/src/data/tournaments";
import {
  getTournamentSlug,
  slugifyTournamentValue,
  type TeamFormat,
  type Tournament,
  type TournamentFeed,
  type TournamentMode,
  type TournamentStatus,
} from "./types";

export { getTournamentSlug, resolveTournamentThumbnail } from "./types";

export type {
  Tournament,
  TournamentFeed,
  TournamentMode,
  TournamentStatus,
  TeamFormat,
} from "./types";

/**
 * Tournament data adapter (server-side).
 *
 * Primary source: `${NEXT_PUBLIC_API_URL}/api/v1/tournaments/public`
 * (same `/api/v1/<resource>/public` convention as announcements).
 * TODO(backend): confirm this endpoint + field names against the live API
 * contract; the mapper below tolerates common aliases, but the path itself
 * must match the backend route.
 *
 * Fallback: when `NEXT_PUBLIC_API_URL` is unset, unreachable at build /
 * request time, or returns nothing usable, clearly-labelled demo data is
 * returned (`isDemo: true`) so pages always render real HTML instead of
 * throwing or showing a skeleton to crawlers. Demo tournaments are never
 * given indexable detail pages — see `getTournamentBySlug`.
 */

// No public tournaments endpoint exists in the API yet. Keep the labelled
// demo feed instead of 404ing on every revalidation; set
// NEXT_PUBLIC_TOURNAMENTS_ENDPOINT when the backend route ships.
const TOURNAMENTS_ENDPOINT =
  process.env.NEXT_PUBLIC_TOURNAMENTS_ENDPOINT?.trim() ?? "";
const FETCH_TIMEOUT_MS = 8_000;
const REVALIDATE_SECONDS = 300;

const DEMO_FEED: TournamentFeed = {
  items: demoTournaments,
  isDemo: true,
  note: "You're viewing sample tournaments. Download the Real Battle app to explore real tournaments, join matches, compete with players, and enjoy the battle!",
  updatedAt: null,
};

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const asString = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

const asNumber = (value: unknown): number => {
  const parsed = typeof value === "string" ? Number(value) : value;
  return typeof parsed === "number" && Number.isFinite(parsed) && parsed >= 0
    ? parsed
    : 0;
};

const firstString = (
  record: Record<string, unknown>,
  keys: string[],
): string | undefined => {
  for (const key of keys) {
    const value = asString(record[key]);
    if (value) return value;
  }
  return undefined;
};

const firstNumber = (
  record: Record<string, unknown>,
  keys: string[],
): number => {
  for (const key of keys) {
    if (record[key] !== undefined) return asNumber(record[key]);
  }
  return 0;
};

const normalizeMode = (value?: string): TournamentMode | null => {
  const mode = value?.toLowerCase() ?? "";
  if (mode.includes("clash")) return "clash-squad";
  if (mode.includes("scrim")) return "scrim";
  if (mode.includes("squad") || mode.includes("duo") || mode.includes("team"))
    return "squad";
  if (mode.includes("solo")) return "solo";
  return null;
};

const normalizeStatus = (value?: string): TournamentStatus => {
  const status = value?.toLowerCase() ?? "";
  if (status.includes("live")) return "live";
  if (status.includes("soon")) return "starting-soon";
  if (status.includes("complet") || status.includes("finish")) return "completed";
  return "registration-open";
};

const normalizeFormat = (
  value: string | undefined,
  mode: TournamentMode,
): TeamFormat => {
  const format = value?.toLowerCase() ?? "";
  if (format.includes("duo")) return "Duo";
  if (format.includes("squad") || format.includes("team")) return "Squad";
  if (format.includes("solo")) return "Solo";
  return mode === "solo" ? "Solo" : "Squad";
};

const validIsoDate = (value?: string): string | undefined => {
  if (!value || Number.isNaN(Date.parse(value))) return undefined;
  return new Date(value).toISOString();
};

const formatSchedule = (startDate?: string): string => {
  if (!startDate) return "Schedule to be announced";
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(new Date(startDate));
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${get("weekday")} · ${get("day")} ${get("month")} · ${get("hour")}:${get("minute")} ${get("dayPeriod")} IST`;
};

const mapTournament = (value: unknown): Tournament | null => {
  const record = asRecord(value);
  if (!record) return null;

  const id = firstString(record, ["_id", "id", "slug"]);
  const title = firstString(record, ["title", "name"]);
  const mode = normalizeMode(
    firstString(record, ["mode", "gameMode", "game_mode", "category"]),
  );
  if (!id || !title || !mode) return null;

  const map = firstString(record, ["map", "gameMap", "game_map", "venue"]);
  const startDate = validIsoDate(
    firstString(record, ["startDate", "startsAt", "scheduledAt", "start_at"]),
  );
  const scheduleLabel =
    firstString(record, ["scheduleLabel", "schedule", "timing"]) ??
    formatSchedule(startDate);

  return {
    id,
    title,
    slug: firstString(record, ["slug"]),
    mode,
    map: map ?? "To be announced",
    format: normalizeFormat(
      firstString(record, ["format", "teamFormat", "team_format", "teamSize"]),
      mode,
    ),
    thumbnail: firstString(record, [
      "thumbnail",
      "banner",
      "image",
      "coverImage",
      "cover_image",
    ]),
    scheduleLabel,
    startDate,
    description: firstString(record, ["description", "about"]),
    updatedAt: validIsoDate(
      firstString(record, ["updatedAt", "updated_at", "modifiedAt"]),
    ),
    status: normalizeStatus(firstString(record, ["status"])),
    entryFee: firstNumber(record, ["entryFee", "entry_fee", "fee"]),
    prizePool: firstNumber(record, ["prizePool", "prize_pool", "prize"]),
    perKill: firstNumber(record, ["perKill", "per_kill", "perKillReward"]),
    booyahBonus: firstNumber(record, ["booyahBonus", "booyah_bonus", "booyah"]),
    slotsTotal: firstNumber(record, ["slotsTotal", "slots_total", "maxSlots"]),
    slotsFilled: firstNumber(record, ["slotsFilled", "slots_filled", "filledSlots"]),
  };
};

const extractList = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) return payload;

  const record = asRecord(payload);
  if (!record) return [];

  if (Array.isArray(record.tournaments)) return record.tournaments;
  if (Array.isArray(record.data)) return record.data;

  const data = asRecord(record.data);
  if (data && Array.isArray(data.tournaments)) return data.tournaments;

  return [];
};

const fetchLiveFeed = async (baseUrl: string): Promise<TournamentFeed | null> => {
  if (!TOURNAMENTS_ENDPOINT) return null;

  const response = await fetch(`${baseUrl}${TOURNAMENTS_ENDPOINT}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!response.ok) return null;

  const payload: unknown = await response.json();
  const items = extractList(payload)
    .map(mapTournament)
    .filter((tournament): tournament is Tournament => tournament !== null);

  // A well-formed empty list is a real empty board, not a fallback case.
  const record = asRecord(payload);
  const updatedAt =
    validIsoDate(
      firstString(record ?? {}, ["updatedAt", "generatedAt", "fetchedAt"]),
    ) ??
    items.reduce<string | null>((latest, tournament) => {
      if (!tournament.updatedAt) return latest;
      return !latest || tournament.updatedAt > latest
        ? tournament.updatedAt
        : latest;
    }, null);

  return { items, isDemo: false, note: "", updatedAt };
};

/**
 * Server-only feed: real API when configured, demo fallback otherwise.
 * Wrapped in React `cache()` so the board, detail routes and sitemap share
 * one fetch per request/render.
 */
export const getTournaments = cache(async (): Promise<TournamentFeed> => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!baseUrl) return DEMO_FEED;

  try {
    return (await fetchLiveFeed(baseUrl)) ?? DEMO_FEED;
  } catch {
    return DEMO_FEED;
  }
});

/** De-duplicated slugs for a feed, in feed order. */
export const resolveTournamentSlugs = (
  items: Tournament[],
): Map<string, string> => {
  const seen = new Map<string, number>();
  const slugs = new Map<string, string>();

  for (const tournament of items) {
    const base = getTournamentSlug(tournament);
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    slugs.set(tournament.id, count === 1 ? base : `${base}-${count}`);
  }

  return slugs;
};

/**
 * Real tournaments only: demo samples must never resolve to an indexable
 * detail page (demo slugs 404 via the `[slug]` route).
 */
export const getTournamentBySlug = async (
  slug: string,
): Promise<Tournament | null> => {
  const feed = await getTournaments();
  if (feed.isDemo) return null;

  const slugs = resolveTournamentSlugs(feed.items);
  return (
    feed.items.find((tournament) => slugs.get(tournament.id) === slug) ??
    feed.items.find(
      (tournament) =>
        getTournamentSlug(tournament) === slug ||
        tournament.id === slug ||
        slugifyTournamentValue(tournament.id) === slug,
    ) ??
    null
  );
};
