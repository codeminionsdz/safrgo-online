"use server"

import { createAdminClient } from "@/lib/supabase/admin"

export async function getReviewsForOffer(offerId: string) {
  try {
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("offer_id", offerId)
      .order("created_at", { ascending: false })
    if (error) throw error
    return data || []
  } catch (err) {
    return []
  }
}

export async function getReviewsForAgency(agencyId: string) {
  try {
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("agency_id", agencyId)
      .order("created_at", { ascending: false })
    if (error) throw error
    return data || []
  } catch (err) {
    return []
  }
}
