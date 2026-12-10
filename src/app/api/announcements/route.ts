import { NextResponse } from "next/server";
import { getPublicAnnouncements } from "@/src/services/announcements/public-api";

export const dynamic = "force-dynamic";

/**
 * Same-origin announcements endpoint.
 *
 * The upstream public API is optional infrastructure: when it is unreachable
 * the service resolves to an empty list, so the browser never sees a failed
 * cross-origin request in the console.
 */
export async function GET() {
  const announcements = await getPublicAnnouncements();

  return NextResponse.json(announcements, {
    headers: {
      "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
    },
  });
}
