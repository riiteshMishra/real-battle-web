import type { MetadataRoute } from "next";
import { siteConfig } from "@/src/config/site";
import { getTournaments, resolveTournamentSlugs } from "@/src/services/tournaments";
import { termsData } from "@/src/content/terms/terms-index";
import { privacyData } from "@/src/content/privacy/privacy-index";
import { refundData } from "@/src/content/refund/refund-index";
import { cookiesData } from "@/src/content/cookies/cookies-index";
import { disclaimerData } from "@/src/content/disclaimer/disclaimer-index";
import { playerResponsibilitiesData } from "@/src/content/player-responsibilities/player-responsibilities-index";
import { tournamentRulesData } from "@/src/content/tournament-rules/tournament-rules-index";

const siteUrl = siteConfig.url;

// Build-time generation stamp for routes without a content timestamp below.
const buildTime = new Date();

/**
 * Last content review for pages that do not expose a timestamp in code.
 * Bump the matching entry when the page copy changes.
 */
const pageContentDates: Record<string, string> = {
  "/": "2026-12-10",
  "/tournaments": "2026-11-06",
  "/download": "2026-11-29",
  "/faq": "2026-11-29",
  "/about": "2026-11-29",
  "/contact-us": "2026-11-29",
};

const parseContentDate = (value: string): Date => {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? buildTime : new Date(parsed);
};

const pageDate = (path: string): Date => {
  const value = pageContentDates[path];
  return value ? parseContentDate(value) : buildTime;
};

/** Canonical URLs use a trailing slash only for the homepage. */
const routeUrl = (path: string): string =>
  `${siteUrl}${path === "" ? "/" : path}`;

interface StaticRoute {
  path: string;
  priority: number;
  /** Content timestamp when the page has one; build time otherwise. */
  lastModified: Date;
}

const staticRoutes: StaticRoute[] = [
  { path: "", priority: 1, lastModified: pageDate("/") },
  {
    path: "/tournaments",
    priority: 0.9,
    lastModified: pageDate("/tournaments"),
  },
  { path: "/download", priority: 0.9, lastModified: pageDate("/download") },
  { path: "/faq", priority: 0.7, lastModified: pageDate("/faq") },
  { path: "/about", priority: 0.6, lastModified: pageDate("/about") },
  {
    path: "/contact-us",
    priority: 0.6,
    lastModified: pageDate("/contact-us"),
  },
  {
    path: "/terms",
    priority: 0.3,
    lastModified: parseContentDate(termsData.lastUpdated),
  },
  {
    path: "/privacy-policy",
    priority: 0.3,
    lastModified: parseContentDate(privacyData.lastUpdated),
  },
  {
    path: "/refund-policy",
    priority: 0.3,
    lastModified: parseContentDate(refundData.lastUpdated),
  },
  {
    path: "/cookies",
    priority: 0.2,
    lastModified: parseContentDate(cookiesData.lastUpdated),
  },
  {
    path: "/disclaimer",
    priority: 0.2,
    lastModified: parseContentDate(disclaimerData.lastUpdated),
  },
  {
    path: "/player-responsibilities",
    priority: 0.3,
    lastModified: parseContentDate(playerResponsibilitiesData.lastUpdated),
  },
  {
    path: "/tournament-rules",
    priority: 0.4,
    lastModified: parseContentDate(tournamentRulesData.lastUpdated),
  },
];

const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const entries: MetadataRoute.Sitemap = staticRoutes.map(
    ({ path, priority, lastModified }) => ({
      url: routeUrl(path),
      lastModified,
      changeFrequency:
        path === "" || path === "/tournaments" ? "daily" : "monthly",
      priority,
    }),
  );

  // Real tournaments only — demo samples are never advertised to crawlers.
  try {
    const feed = await getTournaments();
    if (!feed.isDemo) {
      const slugs = resolveTournamentSlugs(feed.items);
      for (const tournament of feed.items) {
        const slug = slugs.get(tournament.id);
        if (!slug) continue;

        entries.push({
          url: routeUrl(`/tournaments/${slug}`),
          lastModified: tournament.updatedAt
            ? new Date(tournament.updatedAt)
            : feed.updatedAt
              ? new Date(feed.updatedAt)
              : buildTime,
          changeFrequency:
            tournament.status === "completed" ? "yearly" : "daily",
          priority: tournament.status === "completed" ? 0.5 : 0.8,
        });
      }
    }
  } catch {
    // Static entries above are always sufficient for a valid sitemap.
  }

  return entries;
};

export default sitemap;
