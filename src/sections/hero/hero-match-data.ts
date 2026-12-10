export type HeroMatchModeId = "br-solo" | "br-squad" | "clash-squad";

export interface HeroMatchMode {
  id: HeroMatchModeId;
  label: string;
  map: string;
  perspective: "TPP" | "FPP";
  startsInSeconds: number;
  prizePool: number;
  perKill: number;
  /** 0 renders the FREE badge. */
  entryFee: number;
  slotsFilled: number;
  slotsTotal: number;
  joinHref: string;
}

/**
 * Presentation data for the hero showcase only. These are realistic sample
 * lobbies, not live inventory; the real match feed lives in the tournaments
 * section and the app.
 */
export const heroMatchModes: readonly HeroMatchMode[] = [
  {
    id: "br-solo",
    label: "BR Solo",
    map: "Bermuda",
    perspective: "TPP",
    startsInSeconds: 14 * 60 + 32,
    prizePool: 2500,
    perKill: 25,
    entryFee: 20,
    slotsFilled: 42,
    slotsTotal: 48,
    joinHref: "/tournaments",
  },
  {
    id: "br-squad",
    label: "BR Squad",
    map: "Purgatory",
    perspective: "TPP",
    startsInSeconds: 22 * 60 + 10,
    prizePool: 5000,
    perKill: 15,
    entryFee: 50,
    slotsFilled: 18,
    slotsTotal: 25,
    joinHref: "/tournaments",
  },
  {
    id: "clash-squad",
    label: "Clash Squad",
    map: "Alpine",
    perspective: "TPP",
    startsInSeconds: 8 * 60 + 45,
    prizePool: 2000,
    perKill: 40,
    entryFee: 0,
    slotsFilled: 14,
    slotsTotal: 16,
    joinHref: "/tournaments",
  },
] as const;

/** Deterministic rupee formatting so SSR and hydration always agree. */
export function formatInr(value: number): string {
  return `₹${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}
