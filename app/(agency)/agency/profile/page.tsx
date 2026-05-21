import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AgencyProfileEditor } from "@/components/agency/profile-editor"

export default async function AgencyProfilePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: agency } = await supabase.from("agencies").select("*").eq("owner_id", user.id).single()

  if (!agency) {
    redirect("/agency-setup")
  }

  return <AgencyProfileEditor agency={agency} />
}

