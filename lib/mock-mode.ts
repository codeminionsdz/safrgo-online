import { getOffersWithAgencies, mockAgencies, mockOffers } from "./mock-data"
import type { Agency, Offer } from "./database.types"

export function useMockData(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_USE_MOCK_DATA === "1"
}

export function getMockOffers(options?: {
  category?: string
  search?: string
  limit?: number
  featured?: boolean
}) {
  let offers = getOffersWithAgencies()

  if (options?.category && options.category !== "all") {
    const category = options.category.toLowerCase()
    offers = offers.filter((offer) => offer.category.toLowerCase() === category)
  }

  if (options?.search) {
    const search = options.search.toLowerCase()
    offers = offers.filter(
      (offer) =>
        offer.title.toLowerCase().includes(search) ||
        offer.destination.toLowerCase().includes(search) ||
        offer.country.toLowerCase().includes(search) ||
        offer.description.toLowerCase().includes(search),
    )
  }

  if (options?.featured) {
    offers = offers.filter((offer) => offer.featured)
  }

  if (options?.limit) {
    offers = offers.slice(0, options.limit)
  }

  return offers
}

export function getMockAgencies(options?: { verified?: boolean; limit?: number }) {
  let agencies = [...mockAgencies]

  if (options?.verified) {
    agencies = agencies.filter((agency) => agency.verified)
  }

  agencies.sort((a, b) => b.followerCount - a.followerCount)

  if (options?.limit) {
    agencies = agencies.slice(0, options.limit)
  }

  return agencies
}

export function getMockPlatformStats() {
  return {
    verifiedAgencies: mockAgencies.filter((agency) => agency.verified).length,
    activeOffers: mockOffers.length,
    totalReviews: mockOffers.reduce((sum, offer) => sum + offer.reviewCount, 0),
  }
}
