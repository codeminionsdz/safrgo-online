import { createClient as createSupabaseClient } from "@supabase/supabase-js"
import type { Database } from "@/lib/database.types"
import { publicEnv } from "@/lib/public-env"

/**
 * Public Supabase client for unauthenticated data fetching
 * Use this for landing pages and public routes that need static generation
 * Does NOT use cookies, allowing Next.js to statically render pages
 */
export function createPublicClient() {
  return createSupabaseClient<Database>(
    publicEnv.supabaseUrl,
    publicEnv.supabaseAnonKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  )
}
