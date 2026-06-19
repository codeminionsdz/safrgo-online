import type { Agency, Offer } from "@/lib/database.types"

export type BudgetBand = "all" | "budget" | "mid" | "premium" | "ultra"
export type DurationBand = "all" | "short" | "medium" | "long"

export interface AgencyTrustSignals {
  trustScore: number
  profileCompletion: number
  badge: "elite" | "trusted" | "verified" | "building"
  activityLabel: string
  insights: string[]
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function hasValue(value: unknown) {
  if (Array.isArray(value)) return value.length > 0
  return Boolean(value)
}

export function parseDurationInDays(duration?: string | null) {
  if (!duration) return null

  const normalized = duration.toLowerCase().trim()
  const numeric = normalized.match(/(\d+(?:\.\d+)?)/)?.[1]
  if (numeric) {
    const value = Number.parseFloat(numeric)
    if (Number.isFinite(value)) {
      if (normalized.includes("week")) return Math.round(value * 7)
      if (normalized.includes("month")) return Math.round(value * 30)
      return Math.round(value)
    }
  }

  if (normalized.includes("weekend")) return 3
  if (normalized.includes("week")) return 7
  if (normalized.includes("month")) return 30
  if (normalized.includes("day")) return 1

  return null
}

export function getBudgetBandLabel(band: BudgetBand) {
  switch (band) {
    case "budget":
      return "Budget"
    case "mid":
      return "Mid-range"
    case "premium":
      return "Premium"
    case "ultra":
      return "Ultra luxury"
    default:
      return "All budgets"
  }
}

export function matchesBudgetBand(price: number, band: BudgetBand) {
  if (band === "all") return true
  if (band === "budget") return price < 500
  if (band === "mid") return price >= 500 && price < 1500
  if (band === "premium") return price >= 1500 && price < 4000
  return price >= 4000
}

export function matchesDurationBand(duration: string | null | undefined, band: DurationBand) {
  if (band === "all") return true
  const days = parseDurationInDays(duration)
  if (days === null) return true
  if (band === "short") return days <= 4
  if (band === "medium") return days > 4 && days <= 10
  return days > 10
}

import { seededInfluenceMultiplier } from "@/lib/seed-utils"

export function calculateAgencyTrustSignals(
  agency: Partial<Agency> & {
    updated_at?: string | null
    last_active_at?: string | null
    profile_completion?: number | null
    trust_score?: number | null
  },
): AgencyTrustSignals {
  const completionPieces = [
    hasValue(agency.logo),
    hasValue(agency.cover_image),
    hasValue(agency.description),
    hasValue(agency.location),
    hasValue(agency.phone),
    hasValue(agency.email),
    hasValue(agency.website),
    hasValue(agency.specialties),
    hasValue(agency.latitude) && hasValue(agency.longitude),
  ]

  const profileCompletion = agency.profile_completion ?? Math.round(
    (completionPieces.filter(Boolean).length / completionPieces.length) * 100,
  )

  const responseBoost = agency.response_time?.toLowerCase().includes("hour")
    ? 8
    : agency.response_time?.toLowerCase().includes("day")
      ? 4
      : 0

  const rawTrustScore = agency.trust_score ?? clamp(
    Math.round(
      (agency.verified ? 22 : 8) +
      (agency.status === "active" ? 14 : 0) +
      clamp((agency.rating || 0) * 10, 0, 28) +
      clamp((agency.review_count || 0) / 3, 0, 18) +
      clamp((agency.follower_count || 0) / 80, 0, 10) +
      responseBoost +
      clamp(profileCompletion * 0.2, 0, 20),
    ),
    0,
    100,
  )
  // Deprioritize seeded/demo agencies so they don't unfairly dominate rankings
  const trustScore = Math.round(rawTrustScore * seededInfluenceMultiplier(agency))

  const badge: AgencyTrustSignals["badge"] =
    trustScore >= 88 ? "elite" : trustScore >= 75 ? "trusted" : agency.verified ? "verified" : "building"

  const updatedAt = agency.last_active_at || agency.updated_at || agency.created_at
  const lastActiveDate = updatedAt ? new Date(updatedAt) : null
  const daysSinceUpdate = lastActiveDate ? Math.floor((Date.now() - lastActiveDate.getTime()) / (1000 * 60 * 60 * 24)) : null

  const activityLabel =
    daysSinceUpdate === null
      ? "Recently active"
      : daysSinceUpdate <= 2
        ? "Active today"
        : daysSinceUpdate <= 7
          ? "Active this week"
          : `Active ${daysSinceUpdate} days ago`

  const insights = [
    agency.verified ? "Verified credentials" : "Verification pending",
    agency.review_count && agency.review_count > 0 ? `${agency.review_count} reviews` : "Review-ready profile",
    agency.offer_count && agency.offer_count > 0 ? `${agency.offer_count} live offers` : "No live offers yet",
    agency.follower_count && agency.follower_count > 0 ? `${agency.follower_count} followers` : "Audience building",
  ]

  return {
    trustScore,
    profileCompletion,
    badge,
    activityLabel,
    insights,
  }
}

export function getTrustBadgeLabel(badge: AgencyTrustSignals["badge"]) {
  switch (badge) {
    case "elite":
      return "Elite"
    case "trusted":
      return "Trusted"
    case "verified":
      return "Verified"
    default:
      return "Building trust"
  }
}

export function getOfferGalleryPreview(offer: Pick<Offer, "image" | "images">) {
  const images = offer.images?.filter(Boolean) || []
  return images.length > 0 ? images : offer.image ? [offer.image] : []
}

