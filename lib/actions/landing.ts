import { createAdminClient } from "@/lib/supabase/admin"

function isNetworkLikeError(error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : JSON.stringify(error)

  return /fetch failed|getaddrinfo|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|network/i.test(message)
}

function logLandingFetchError(label: string, error: unknown) {
  const level = isNetworkLikeError(error) ? "warn" : "error"
  console[level](`${label}:`, error)
}

/**
 * Retry a Promise-based operation with exponential backoff
 */
async function withRetry<T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  baseDelayMs: number = 100
): Promise<T> {
  let lastError: Error | null = null
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error as Error
      if (attempt < maxAttempts) {
        const delayMs = baseDelayMs * Math.pow(2, attempt - 1)
        await new Promise(resolve => setTimeout(resolve, delayMs))
      }
    }
  }
  
  throw lastError
}

export interface CuratedOffer {
  id: string
  title: string
  description: string | null
  destination: string
  country: string
  duration: string
  price: number
  currency: string
  original_price: number | null
  image: string | null
  category: string
  featured: boolean
  agency: {
    id: string
    name: string
    slug: string
    logo: string | null
    verified: boolean
  }
}

export interface CuratedAgency {
  id: string
  name: string
  slug: string
  logo: string | null
  cover_image: string | null
  location: string
  rating: number
  verified: boolean
  total_offers: number
}

/**
 * Get curated featured offers for landing page
 * Returns 3-4 high-quality, active offers from verified agencies
 */
export async function getCuratedOffers(): Promise<CuratedOffer[]> {
  try {
    const supabase = createAdminClient()

    const { data, error } = await withRetry(
      async () => supabase
        .from("offers")
        .select(
          `
        id,
        title,
        description,
        destination,
        country,
        duration,
        price,
        currency,
        original_price,
        image,
        category,
        featured,
        agency:agencies (
          id,
          name,
          slug,
          logo,
          verified,
          status,
          subscription_status
        )
      `
        )
        .eq("active", true)
        .order("created_at", { ascending: false })
        .limit(4),
      3,
      100
    )

    if (error) {
      logLandingFetchError("Error fetching curated offers", error)
      return []
    }

    // Filter to only include offers from agencies that are active and verified enough to surface publicly.
    const validOffers = (data || []).filter((offer: any) => {
      return (
        offer.agency &&
        offer.agency.status === "active" &&
        offer.agency.subscription_status === "active"
      )
    })

    return validOffers.map((offer: any) => {
      const agency = offer.agency
      
      return {
        id: offer.id,
        title: offer.title,
        description: offer.description,
        destination: offer.destination,
        country: offer.country,
        duration: offer.duration,
        price: offer.price,
        currency: offer.currency || "DZD",
        original_price: offer.original_price,
        image: offer.image,
        category: offer.category,
        featured: offer.featured,
        agency: {
          id: agency.id,
          name: agency.name,
          slug: agency.slug,
          logo: agency.logo,
          verified: agency.verified,
        },
      }
    })
  } catch (error) {
    console.error("Error in getCuratedOffers:", error)
    return []
  }
}

/**
 * Get curated top-rated agencies for landing page
 * Returns 3-4 verified agencies with active subscriptions
 */
export async function getCuratedAgencies(): Promise<CuratedAgency[]> {
  try {
    const supabase = createAdminClient()

    const { data, error } = await withRetry(
      async () => supabase
        .from("agencies")
        .select("id, name, slug, logo, cover_image, location, rating, verified, subscription_status, status")
        .eq("status", "active")
        .eq("verified", true)
        .eq("subscription_status", "active")
        .order("rating", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(4),
      3,
      100
    )

    if (error) {
      logLandingFetchError("Error fetching curated agencies", error)
      return []
    }

    const orderedAgencies = (data || []) as any[]
    // Get offer counts for each agency
    const agenciesWithCounts = await Promise.all(
      orderedAgencies.map(async (agency: any) => {
        const { count, error: countError } = await supabase
          .from("offers")
          .select("id", { count: "exact", head: true })
          .eq("agency_id", agency.id)
          .eq("active", true)

        if (countError) {
          logLandingFetchError(`Error fetching offer count for agency ${agency.id}`, countError)
        }

        const rating = agency.rating || 4.4

        return {
          id: agency.id,
          name: agency.name,
          slug: agency.slug,
          logo: agency.logo,
          cover_image: agency.cover_image || agency.coverImage,
          location: agency.location,
          rating,
          verified: agency.verified,
          total_offers: count || agency.total_offers || 0,
        }
      })
    )

    return agenciesWithCounts
  } catch (error) {
    logLandingFetchError("Error in getCuratedAgencies", error)
    return []
  }
}

/**
 * Get platform statistics for landing page
 */
export async function getPlatformStats() {
  try {
    const supabase = createAdminClient()

    const [agenciesResult, offersResult, reviewsResult] = await Promise.all([
      supabase.from("agencies").select("id", { count: "exact", head: true }).eq("verified", true),
      supabase.from("offers").select("id", { count: "exact", head: true }).eq("active", true),
      supabase.from("reviews").select("id", { count: "exact", head: true }),
    ])

    const verifiedAgencies = agenciesResult.count || 0
    const activeOffers = offersResult.count || 0
    const totalReviews = reviewsResult.count || 0

    return {
      verifiedAgencies,
      activeOffers,
      totalReviews,
    }
  } catch (error) {
    logLandingFetchError("Error fetching platform stats", error)
    return {
      verifiedAgencies: 0,
      activeOffers: 0,
      totalReviews: 0,
    }
  }
}
