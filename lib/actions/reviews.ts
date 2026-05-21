"use server"

import { createClient } from "@/lib/supabase/server"
import { useMockData } from "@/lib/mock-mode"
import { mockReviews } from "@/lib/mock-data"

export async function getReviewsForOffer(offerId: string) {
  const supabase = await createClient()

  try {
    const { data, error } = await supabase.from("reviews").select("*").eq("offer_id", offerId).order("created_at", { ascending: false })
    if (error) throw error
    return data || []
  } catch (err) {
    console.error("Error fetching reviews for offer:", err)
    if (useMockData()) {
      return mockReviews.filter((r) => r.offerId === offerId)
    }
    return []
  }
}

export async function getReviewsForAgency(agencyId: string) {
  const supabase = await createClient()

  try {
    const { data, error } = await supabase.from("reviews").select("*").eq("agency_id", agencyId).order("created_at", { ascending: false })
    if (error) throw error
    return data || []
  } catch (err) {
    console.error("Error fetching reviews for agency:", err)
    if (useMockData()) {
      return mockReviews.filter((r) => r.agencyId === agencyId)
    }
    return []
  }
}
