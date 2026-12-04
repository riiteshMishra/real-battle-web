import { http } from "@/src/services/http";
import type { PublicAnnouncement } from "./types";

const PUBLIC_ANNOUNCEMENTS_ENDPOINT = "/api/v1/announcements/public";

const toTimestamp = (value?: string | null): number => {
  if (!value) return 0;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const isCurrentlyActive = (announcement: PublicAnnouncement): boolean => {
  if (announcement.isActive === false) return false;

  const now = Date.now();
  const startsAt = toTimestamp(announcement.startsAt);
  const endsAt = toTimestamp(announcement.endsAt);

  if (startsAt && startsAt > now) return false;
  if (endsAt && endsAt < now) return false;

  return true;
};

const sortAnnouncements = (
  announcements: PublicAnnouncement[],
): PublicAnnouncement[] =>
  [...announcements].sort((a, b) => {
    const pinnedDelta = Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned));
    if (pinnedDelta !== 0) return pinnedDelta;

    return toTimestamp(b.updatedAt) - toTimestamp(a.updatedAt);
  });

const extractList = (payload: unknown): PublicAnnouncement[] => {
  if (Array.isArray(payload)) return payload as PublicAnnouncement[];

  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;

    if (Array.isArray(record.data)) {
      return record.data as PublicAnnouncement[];
    }

    const data = record.data;
    if (data && typeof data === "object") {
      const nested = data as Record<string, unknown>;
      if (Array.isArray(nested.announcements)) {
        return nested.announcements as PublicAnnouncement[];
      }
    }

    if (Array.isArray(record.announcements)) {
      return record.announcements as PublicAnnouncement[];
    }
  }

  return [];
};

export async function getPublicAnnouncements(): Promise<PublicAnnouncement[]> {
  try {
    const response = await http.get(PUBLIC_ANNOUNCEMENTS_ENDPOINT);
    const announcements = extractList(response.data);

    if (!announcements.length) return [];

    return sortAnnouncements(
      announcements.filter(
        (announcement) =>
          announcement && typeof announcement === "object" && isCurrentlyActive(announcement),
      ),
    );
  } catch {
    return [];
  }
}
