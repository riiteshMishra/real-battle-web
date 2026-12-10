import type { Metadata } from "next";
import dynamic from "next/dynamic";
import HeroSection from "@/src/sections/hero/HeroSection";

// FIX: CODE-SPLIT BELOW-THE-FOLD SECTIONS TO REDUCE INITIAL JS
const Footer = dynamic(() => import("@/src/components/layout/Footer"));
const StatsSection = dynamic(() => import("@/src/sections/stats/StatsSection"));
const TournamentSection = dynamic(
  () => import("@/src/sections/tournaments/TournamentSection"),
);
const HowItWorksSection = dynamic(
  () => import("@/src/sections/how-it-works/HowItWorksSection"),
);
const RewardsSection = dynamic(
  () => import("@/src/sections/rewards/RewardsSection"),
);
const FairPlaySection = dynamic(
  () => import("@/src/sections/fair-play/FairPlaySection"),
);
const DownloadSection = dynamic(
  () => import("@/src/sections/download/DownloadSection"),
);
const CommunitySection = dynamic(
  () => import("@/src/sections/community/CommunitySection"),
);
const FaqSection = dynamic(() => import("@/src/sections/faq/FaqSection"));
const FinalCtaSection = dynamic(
  () => import("@/src/sections/final-cta/FinalCtaSection"),
);

export const metadata: Metadata = {
  description:
    "Real Battle is India's competitive Free Fire tournament platform. Join solo, squad and Clash Squad battles, get room details in the app, and track verified results.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    images: ["/opengraph-image"],
    title: "Real Battle — India's Competitive Free Fire Arena",
    description:
      "India's competitive gaming arena for Free Fire. Solo, squad and Clash Squad tournaments with verified results.",
    url: "/",
    type: "website",
  },
  twitter: {
    images: ["/opengraph-image"],
    card: "summary_large_image",
    title: "Real Battle — India's Competitive Free Fire Arena",
    description:
      "Competitive Free Fire tournaments for Indian players. Solo, squad and Clash Squad battles in one arena.",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Real Battle — India's Competitive Free Fire Arena",
  description:
    "Real Battle is India's competitive Free Fire tournament platform. Join solo, squad and Clash Squad battles, get room details in the app, and track verified results.",
  url: "https://realbattle.in/",
  inLanguage: "en-IN",
  isPartOf: {
    "@type": "WebSite",
    name: "Real Battle",
    url: "https://realbattle.in",
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <main>
        <HeroSection />
        <StatsSection />
        <TournamentSection />
        <HowItWorksSection />
        <RewardsSection />
        <FairPlaySection />
        <DownloadSection />
        <CommunitySection />
        <FaqSection limit={8} showViewAll />
        <FinalCtaSection />
      </main>
      <Footer />
    </>
  );
}
