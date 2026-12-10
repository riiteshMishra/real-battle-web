import type { Metadata, Viewport } from "next";
import { Open_Sans, Roboto } from "next/font/google";
import "@/src/styles/globals.css";
import { Toaster } from "sonner";
import Navbar from "@/src/components/layout/Navbar";
import AnnouncementBanner from "@/src/components/announcement/AnnouncementBanner";
import MotionProvider from "@/src/components/motion/MotionProvider";
import ParticlesRoot from "@/src/components/effects/ParticlesRoot";
import QueryProvider from "@/src/providers/QueryProvider";
import { siteConfig } from "@/src/config/site";
import ScrollProgressLoader from "@/src/components/scroll/ScrollProgressLoader";
import SmoothScrollProvider from "@/src/features/smooth-scroll/smooth-scroll.provider";

/* Final brand typography. Font files are self-hosted by Next.js at build
   time; the family assignment lives in one place — src/styles/tokens.css. */
// FIX: LIMIT FONT WEIGHTS TO THOSE ACTUALLY USED TO REDUCE FONT PAYLOAD
const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-open-sans",
  display: "swap",
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),

  title: {
    default: "Real Battle — India's Competitive Free Fire Arena",
    template: "%s | Real Battle",
  },

  description: siteConfig.description,

  keywords: [
    "Real Battle",
    "Free Fire tournaments",
    "Free Fire MAX tournaments",
    "Indian esports",
    "solo tournament",
    "squad tournament",
    "clash squad",
    "gaming tournaments India",
    "esports arena",
  ],

  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "gaming",

  alternates: {
    canonical: "/",
  },

  icons: {
    icon: "/icon.ico",
    apple: "/apple-icon.png",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: siteConfig.name,
    title: "Real Battle — Game Khelo. Battle Jeeto.",
    description:
      "India's competitive gaming arena for Free Fire. Join solo, squad and Clash Squad tournaments, get room details in the app, and track verified results.",
  },

  twitter: {
    card: "summary_large_image",
    title: "Real Battle — Game Khelo. Battle Jeeto.",
    description:
      "Competitive Free Fire tournaments for Indian players. Solo, squad and Clash Squad battles in one arena.",
  },

  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFFFF",
  colorScheme: "light",
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      url: siteConfig.url,
      email: siteConfig.email,
      logo: `${siteConfig.url}/real-battle-logo.avif`,
    },
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      url: siteConfig.url,
      name: siteConfig.name,
      description: siteConfig.description,
      inLanguage: "en-IN",
      publisher: { "@id": `${siteConfig.url}/#organization` },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`h-full ${openSans.variable} ${roboto.variable}`}
    >
      <body className="min-h-full">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />

        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>

        <a
          href="#main-content"
          className="bg-brand-fill text-brand-foreground fixed top-3 left-3 z-200 -translate-y-24 rounded-lg px-4 py-2 text-sm font-semibold transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>

        <Toaster
          position="top-right"
          theme="light"
          richColors
          className="select-none"
        />

        <MotionProvider>
          <ParticlesRoot>
            <QueryProvider>
              <SmoothScrollProvider>
                <AnnouncementBanner />
                <Navbar />
                <div
                  id="main-content"
                  tabIndex={-1}
                  className="pb-20 outline-none lg:pb-0"
                >
                  {children}
                </div>
              </SmoothScrollProvider>
            </QueryProvider>
          </ParticlesRoot>
        </MotionProvider>
        {/* FIX: MOUNTED SCROLL PROGRESS AND BACK TO TOP */}
        <ScrollProgressLoader />
      </body>
    </html>
  );
}
