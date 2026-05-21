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
  title: "SAFRGO | سوق السفر الجزائري والتونسي",
  description:
    "Discover trusted local Algerian and Tunisian travel offers from real agencies, local guides, and family-friendly experiences.",
  keywords: ["Algeria travel", "Tunisia travel", "local travel agencies", "trusted marketplace", "regional tourism"],
  alternates: {
    canonical: publicEnv.appUrl,
  },
  openGraph: {
    title: "SAFRGO | سوق السفر الجزائري والتونسي",
    description:
      "Discover trusted local Algerian and Tunisian travel offers from real agencies, local guides, and family-friendly experiences.",
    url: publicEnv.appUrl,
    siteName: "SAFRGO",
    type: "website",
    images: [{ url: "/logo.png", width: 1200, height: 1200, alt: "SAFRGO" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SAFRGO | سوق السفر الجزائري والتونسي",
    description:
      "Discover trusted local Algerian and Tunisian travel offers from real agencies, local guides, and family-friendly experiences.",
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
    description: "Luxury AI travel platform for Algeria.",
    areaServed: "Algeria",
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

