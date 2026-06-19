import type { Metadata } from "next"
import ItinerarySurface from "@/components/ai/itinerary-surface"
import { normalizeConciergeLocale } from "@/lib/ai/concierge"

export const metadata: Metadata = {
  title: "Trip Itinerary - SAFRGO",
  description: "Build premium travel itineraries with AI-ready planning flows.",
}

type ItineraryPageProps = {
  searchParams?: Promise<{ locale?: string; destination?: string; days?: string; budget?: string }>
}

export default async function AiItineraryPage({ searchParams }: ItineraryPageProps) {
  const params = (await searchParams) || {}
  const locale = normalizeConciergeLocale(params.locale)
  const destination = params.destination || "Algeria"
  const days = Number.parseInt(params.days || "5", 10) || 5
  const budget = params.budget || "flexible"

  return (
    <ItinerarySurface
      defaultLocale={locale}
      defaultDestination={destination}
      defaultDays={days}
      defaultBudget={budget}
    />
  )
}
