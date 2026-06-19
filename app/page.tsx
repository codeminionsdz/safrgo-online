import type { Metadata } from "next"
import { LandingHeader } from "@/components/landing/header"
import { LandingHero } from "@/components/landing/hero"
import { LandingFeatures } from "@/components/landing/features"
import { FeaturedOffers } from "@/components/landing/featured-offers"
import { FeaturedAgencies } from "@/components/landing/agencies"
import { PlatformStats } from "@/components/landing/stats"
import { AiTeaser } from "@/components/landing/ai-teaser"
import { Testimonials } from "@/components/landing/testimonials"
import { LandingCTA } from "@/components/landing/cta"
import { LandingFooter } from "@/components/landing/footer"
import { getCuratedOffers, getCuratedAgencies, getPlatformStats } from "@/lib/actions/landing"
import { publicEnv } from "@/lib/public-env"

export const metadata: Metadata = {
  title: "SAFRGO | Premium Travel Platform",
  description:
    "Discover curated travel experiences, verified agencies, and premium trip planning in one modern platform.",
  keywords: ["travel platform", "verified agencies", "premium travel", "trip planning", "curated experiences"],
  alternates: {
    canonical: publicEnv.appUrl,
  },
  openGraph: {
    title: "SAFRGO | Premium Travel Platform",
    description:
      "Discover curated travel experiences, verified agencies, and premium trip planning in one modern platform.",
    url: publicEnv.appUrl,
    siteName: "SAFRGO",
    type: "website",
    images: [{ url: "/logo.png", width: 1200, height: 1200, alt: "SAFRGO" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SAFRGO | Premium Travel Platform",
    description:
      "Discover curated travel experiences, verified agencies, and premium trip planning in one modern platform.",
    images: ["/logo.png"],
  },
}

export const revalidate = 300

export default async function LandingPage() {
  const [offers, agencies, stats] = await Promise.all([
    getCuratedOffers(),
    getCuratedAgencies(),
    getPlatformStats(),
  ])

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: "SAFRGO",
    url: publicEnv.appUrl,
    description: "Premium AI travel platform for curated experiences.",
    areaServed: "Worldwide",
  }

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingHeader />
      <main>
        <LandingHero />
        <PlatformStats stats={stats} />
        <LandingFeatures />
        <FeaturedOffers offers={offers} />
        <FeaturedAgencies agencies={agencies} />
        <Testimonials />
        <AiTeaser />
        <LandingCTA />
      </main>
      <LandingFooter />
    </div>
  )
}
