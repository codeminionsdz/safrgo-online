import "server-only"

import { createClient as createSupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/lib/database.types"
import { ensureServerEnv } from "@/lib/env"

let adminClient: ReturnType<typeof createSupabaseClient<Database>> | null = null

export function createAdminClient() {
  if (adminClient) {
    return adminClient
  }

  adminClient = createSupabaseClient<Database>(
    ensureServerEnv("supabaseUrl"),
    ensureServerEnv("supabaseServiceRoleKey"),
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  )

  return adminClient
}

