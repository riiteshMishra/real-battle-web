export type AnnouncementVariant = "info" | "warning" | "maintenance" | "promo";

export interface PublicAnnouncement {
  _id: string;
  title: string;
  message: string;
  type?: AnnouncementVariant | string | null;
  isPinned?: boolean;
  isDismissible?: boolean;
  isActive?: boolean;
  actionLabel?: string | null;
  actionUrl?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  updatedAt: string;
}
