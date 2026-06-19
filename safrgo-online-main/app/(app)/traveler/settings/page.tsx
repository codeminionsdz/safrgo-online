import { redirect } from "next/navigation"
import { getProfile } from "@/lib/actions/auth"

export default async function TravelerSettingsPage() {
  const profile = await getProfile()

  if (!profile) {
    redirect(`/login?redirect=${encodeURIComponent("/traveler/settings")}`)
  }

  redirect("/traveler/profile")
}
