export type TournamentMode = "solo" | "squad" | "clash-squad" | "scrim";

export type TournamentStatus =
  | "registration-open"
  | "starting-soon"
  | "live"
  | "completed";

export type TeamFormat = "Solo" | "Duo" | "Squad";

export interface Tournament {
  id: string;
  title: string;
  /** Public URL slug (`/tournaments/[slug]`). Derived from title when absent. */
  slug?: string;
  mode: TournamentMode;
  map: string;
  format: TeamFormat;
  /** Mode artwork from the API; falls back to a bundled banner when absent. */
  thumbnail?: string;
  scheduleLabel: string;
  /** ISO start timestamp when the API provides one (enables SportsEvent schema). */
  startDate?: string;
  description?: string;
  updatedAt?: string;
  status: TournamentStatus;
  entryFee: number;
  prizePool: number;
  perKill: number;
  booyahBonus: number;
  slotsTotal: number;
  slotsFilled: number;
}

export interface TournamentFeed {
  items: Tournament[];
  isDemo: boolean;
  note: string;
  updatedAt: string | null;
}

/** Pure helpers (no server imports) — safe for client components like cards. */
export const slugifyTournamentValue = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const getTournamentSlug = (tournament: Tournament): string =>
  slugifyTournamentValue(tournament.slug ?? "") ||
  slugifyTournamentValue(tournament.title) ||
  slugifyTournamentValue(tournament.id);

const MODE_THUMBNAILS = {
  solo: "/thumbnails/solo-battle-royale.avif",
  squad: "/thumbnails/squad-battle-royale.avif",
  duo: "/thumbnails/duo-battle-royale.avif",
  clash1v1: "/thumbnails/clash-squad-1v1.avif",
  clash2v2: "/thumbnails/clash-squad-2v2.avif",
  loneWolf1v1: "/thumbnails/lone-wolf-1v1.avif",
  loneWolf2v2: "/thumbnails/lone-wolf-2v2.avif",
} as const;

/**
 * Mode artwork for a tournament: explicit API value first, then a bundled
 * fallback derived from the mode, team format and 1v1/2v2 title variants.
 */
export const resolveTournamentThumbnail = (tournament: Tournament): string => {
  const explicit = tournament.thumbnail?.trim();
  if (explicit) return explicit;

  const haystack =
    `${tournament.title} ${tournament.slug ?? ""}`.toLowerCase();
  const is1v1 = /\b1\s*v\s*1\b/.test(haystack);

  if (/lone[\s-]*wolf/.test(haystack)) {
    return is1v1 ? MODE_THUMBNAILS.loneWolf1v1 : MODE_THUMBNAILS.loneWolf2v2;
  }

  if (tournament.format === "Duo") return MODE_THUMBNAILS.duo;

  if (tournament.mode === "clash-squad") {
    return is1v1 ? MODE_THUMBNAILS.clash1v1 : MODE_THUMBNAILS.clash2v2;
  }

  if (tournament.mode === "solo") return MODE_THUMBNAILS.solo;
  if (tournament.mode === "squad") return MODE_THUMBNAILS.squad;

  // Free-entry scrims inherit the team format of the lobby.
  return tournament.format === "Solo"
    ? MODE_THUMBNAILS.solo
    : MODE_THUMBNAILS.squad;
};
