import type { PublicAnnouncement } from "./types";

const ANNOUNCEMENTS_ROUTE = "/api/announcements";

export async function getPublicAnnouncements(): Promise<PublicAnnouncement[]> {
  try {
    const response = await fetch(ANNOUNCEMENTS_ROUTE, {
      headers: { Accept: "application/json" },
    });

    if (!response.ok) return [];

    const payload: unknown = await response.json();
    if (Array.isArray(payload)) return payload as PublicAnnouncement[];

    if (payload && typeof payload === "object") {
      const record = payload as Record<string, unknown>;
      if (Array.isArray(record.data)) {
        return record.data as PublicAnnouncement[];
      }
    }

    return [];
  } catch {
    return [];
  }
}
