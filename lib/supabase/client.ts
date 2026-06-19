import { createBrowserClient } from "@supabase/ssr"
import { publicEnv } from "@/lib/public-env"

let client: ReturnType<typeof createBrowserClient> | null = null

export function createClient() {
  if (client) return client

  client = createBrowserClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey)

  return client
}
