import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { TravelerProfileSurface } from "@/components/traveler/profile-surface"
import { getSavedOffers } from "@/lib/actions/offers"
import { getFollowedAgencies } from "@/lib/actions/agencies"
import { getProfile } from "@/lib/actions/auth"

export const metadata: Metadata = {
  title: "Profile - SAFRGO",
  description: "Your traveler profile dashboard and preferences.",
}

export default async function TravelerProfilePage() {
  const profile = await getProfile()

  if (!profile || profile.role !== "traveler") {
    redirect(`/login?redirect=${encodeURIComponent("/traveler/profile")}`)
  }

  const [savedOffers, followedAgencies] = await Promise.all([getSavedOffers(), getFollowedAgencies()])

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background px-4 py-6 sm:px-6 lg:px-8">
      <TravelerProfileSurface
        initialProfile={profile}
        initialSavedOffers={savedOffers}
        initialFollowedAgencies={followedAgencies}
      />
    </div>
  )
}
