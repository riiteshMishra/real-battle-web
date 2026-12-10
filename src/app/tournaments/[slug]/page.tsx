import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import Footer from "@/src/components/layout/Footer";
import PageHero from "@/src/components/ui/PageHero";
import BreadcrumbJsonLd from "@/src/components/seo/BreadcrumbJsonLd";
import { siteConfig } from "@/src/config/site";
import {
  getTournamentBySlug,
  getTournaments,
  resolveTournamentSlugs,
  resolveTournamentThumbnail,
} from "@/src/services/tournaments";

export const revalidate = 300;

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const money = (value: number) =>
  value > 0 ? inr.format(value) : "Practice / Free";

/** Only real (non-demo) tournaments get prerendered, indexable detail pages. */
export async function generateStaticParams() {
  const feed = await getTournaments();
  if (feed.isDemo) return [];

  const slugs = resolveTournamentSlugs(feed.items);
  return feed.items.map((tournament) => ({
    slug: slugs.get(tournament.id) ?? tournament.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tournament = await getTournamentBySlug(slug);

  if (!tournament) {
    return {
      title: "Tournament Not Found",
      robots: { index: false, follow: false },
    };
  }

  const path = `/tournaments/${slug}`;
  const description =
    tournament.description ??
    `${tournament.title}: ${tournament.format} ${tournament.map} Free Fire match on Real Battle. Scheduled ${tournament.scheduleLabel}, entry ${money(tournament.entryFee)}, prize pool ${money(tournament.prizePool)}. Register in the app.`;
  const thumbnail = resolveTournamentThumbnail(tournament);

  return {
    title: tournament.title,
    description,
    alternates: { canonical: path },
    openGraph: {
      images: [
        {
          url: thumbnail,
          width: 1672,
          height: 941,
          alt: tournament.title,
        },
      ],
      title: `${tournament.title} | Real Battle`,
      description,
      url: path,
      type: "website",
    },
    twitter: {
      images: ["/opengraph-image"],
      card: "summary_large_image",
      title: `${tournament.title} | Real Battle`,
      description,
    },
  };
}

export default async function TournamentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tournament = await getTournamentBySlug(slug);

  if (!tournament) notFound();

  const path = `/tournaments/${slug}`;
  const isFull = tournament.slotsFilled >= tournament.slotsTotal;
  const slotsLeft = Math.max(tournament.slotsTotal - tournament.slotsFilled, 0);

  const sportsEvent = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: tournament.title,
    description:
      tournament.description ??
      `${tournament.format} Free Fire tournament on ${tournament.map} via Real Battle.`,
    ...(tournament.startDate ? { startDate: tournament.startDate } : {}),
    eventStatus:
      tournament.status === "completed"
        ? "https://schema.org/EventCompleted"
        : "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    location: {
      "@type": "VirtualLocation",
      url: `${siteConfig.url}${path}`,
    },
    organizer: { "@id": `${siteConfig.url}/#organization` },
    sport: "Free Fire",
    offers: {
      "@type": "Offer",
      url: `${siteConfig.url}${path}`,
      price: tournament.entryFee,
      priceCurrency: "INR",
      availability: isFull
        ? "https://schema.org/SoldOut"
        : "https://schema.org/InStock",
    },
  };

  const details: { label: string; value: string }[] = [
    { label: "Format", value: tournament.format },
    { label: "Map", value: tournament.map },
    { label: "Schedule", value: tournament.scheduleLabel },
    { label: "Entry fee", value: money(tournament.entryFee) },
    { label: "Prize pool", value: money(tournament.prizePool) },
    ...(tournament.perKill > 0
      ? [{ label: "Per kill", value: money(tournament.perKill) }]
      : []),
    ...(tournament.booyahBonus > 0
      ? [{ label: "Booyah bonus", value: money(tournament.booyahBonus) }]
      : []),
    ...(tournament.slotsTotal > 0
      ? [
          {
            label: "Slots",
            value: `${tournament.slotsFilled} / ${tournament.slotsTotal} filled${isFull ? " (full)" : ` — ${slotsLeft} left`}`,
          },
        ]
      : []),
  ];

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: `${siteConfig.url}/` },
          { name: "Tournaments", url: `${siteConfig.url}/tournaments` },
          { name: tournament.title, url: `${siteConfig.url}${path}` },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sportsEvent) }}
      />

      <main>
        <PageHero
          eyebrow="Tournament details"
          title={tournament.title}
          description={
            tournament.description ??
            `${tournament.format} battle on ${tournament.map}. Check the schedule and entry details below, then register in the app to lock your slot.`
          }
        >
          <div className="relative aspect-video w-full max-w-3xl overflow-hidden rounded-3xl shadow-lg">
            <Image
              src={resolveTournamentThumbnail(tournament)}
              alt=""
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 768px"
              className="object-cover object-center"
            />
          </div>
        </PageHero>

        <section className="section-space">
          <div className="container-page">
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {details.map((detail) => (
                <div
                  key={detail.label}
                  className="surface-card rounded-2xl p-5"
                >
                  <dt className="text-[10px] font-bold tracking-[0.18em] text-dim uppercase">
                    {detail.label}
                  </dt>
                  <dd className="mt-2 text-[15px] font-semibold text-foreground">
                    {detail.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                href="/download"
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-brand-fill px-6 text-sm font-semibold text-brand-foreground shadow-cta transition-colors hover:bg-brand-hover"
              >
                {isFull ? "Join waitlist in app" : "Register in app"}
                <FiArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                href="/tournaments"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:border-dim hover:bg-elevated"
              >
                <FiArrowLeft aria-hidden="true" className="size-4" />
                All tournaments
              </Link>
            </div>

            <p className="mt-6 max-w-2xl text-[13px] leading-6 text-muted-foreground">
              Registration, Room ID and password are handled inside the Real
              Battle app. Read the{" "}
              <Link href="/tournament-rules" className="underline">
                tournament rules
              </Link>{" "}
              before joining.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
