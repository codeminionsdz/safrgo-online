import type { Metadata } from "next"
import { createClient } from "@/lib/supabase/server"
import { AdminUsers } from "@/components/admin/users-list"
import type { Profile } from "@/lib/database.types"

export const metadata: Metadata = {
  title: "Users - SAFRGO Admin",
  description: "Manage platform users",
}

export default async function AdminUsersPage() {
  const supabase = await createClient()

  const { data: users } = await supabase.from("profiles").select("*").order("created_at", { ascending: false })
  const { data: agencies } = await supabase.from("agencies").select("owner_id, name")

  const agencyByOwner = new Map<string, string>()
  agencies?.forEach((agency) => {
    if (agency?.owner_id && agency?.name) {
      agencyByOwner.set(agency.owner_id, agency.name)
    }
  })

  return <AdminUsers users={(users || []).map((user) => ({ ...user, agencyName: agencyByOwner.get(user.id) || null }))} />
}
