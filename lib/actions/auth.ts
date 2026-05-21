"use server"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { agencyNameSchema, loginSchema, signupSchema, slugify } from "@/lib/security"
import { rateLimitFromRequest } from "@/lib/rate-limit"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

type AuthResult = {
  success: boolean
  error?: string
  redirectTo?: string
}

async function getProfileRole(userId: string) {
  const supabase = createAdminClient()
  const { data } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle()
  return (data as any)?.role || "traveler"
}

async function ensureAgencySlug(baseSlug: string) {
  const supabase = createAdminClient()
  let candidate = baseSlug
  let suffix = 1

  while (true) {
    const { data } = await supabase.from("agencies").select("id").eq("slug", candidate).maybeSingle()
    if (!data) return candidate
    suffix += 1
    candidate = `${baseSlug}-${suffix}`
  }
}

function sanitizeRedirectPath(value: FormDataEntryValue | null) {
  const redirect = typeof value === "string" ? value : ""
  if (!redirect.startsWith("/") || redirect.startsWith("//") || redirect.includes("://") || redirect.includes("..")) {
    return ""
  }
  return redirect
}

export async function getUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}

export async function getProfile() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()
  return profile
}

export async function getAgency() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: agency } = await supabase.from("agencies").select("*").eq("owner_id", user.id).single()
  return agency
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/")
}

export async function loginWithPassword(formData: FormData): Promise<AuthResult> {
  const throttled = await rateLimitFromRequest("auth:login", 10, 10 * 60_000)
  if (!throttled.success) {
    return { success: false, error: "Too many login attempts. Please try again shortly." }
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  })

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Invalid login details" }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data)

  if (error || !data.user) {
    return { success: false, error: error?.message || "Unable to sign in" }
  }

  const user = data.user
  const admin = createAdminClient()

  const { data: profileData } = await admin.from("profiles").select("role").eq("id", user.id).maybeSingle()
  let role = (profileData as any)?.role

  if (!role) {
    const metadata = user.user_metadata as Record<string, unknown> | undefined
    const inferredRole = metadata?.role === "agency" ? "agency" : "traveler"

    await (admin.from("profiles") as any).upsert(
      {
        id: user.id,
        name: user.user_metadata?.name || parsed.data.email,
        email: user.email,
        role: inferredRole,
      },
      { onConflict: "id" },
    )

    role = inferredRole

    if (role === "agency") {
      const agencyName = typeof metadata?.agency_name === "string" ? metadata.agency_name : undefined
      const existingAgency = await admin.from("agencies").select("id").eq("owner_id", user.id).maybeSingle()

      if (!existingAgency.data && agencyName) {
        const slug = await ensureAgencySlug(slugify(agencyName) || `agency-${user.id.slice(0, 8)}`)

        await (admin.from("agencies") as any).upsert(
          {
            owner_id: user.id,
            name: agencyName,
            slug,
            logo: `/placeholder.svg?height=100&width=100&query=${encodeURIComponent(agencyName)} logo`,
            cover_image: `/placeholder.svg?height=400&width=1200&query=travel agency cover`,
            description: "",
            location: "",
            latitude: null,
            longitude: null,
            rating: 0,
            review_count: 0,
            verified: false,
            specialties: [],
            follower_count: 0,
            offer_count: 0,
            response_time: "< 24 hours",
            joined_date: new Date().toISOString().split("T")[0],
            status: "pending",
            subscription_plan: null,
            subscription_status: "none",
            subscription_expires_at: null,
            subscription_receipt_url: null,
            subscription_submitted_at: null,
            subscription_started_at: null,
            subscription_amount: null,
            subscription_currency: "DZD",
            subscription_period: "annual",
            offer_limit: 0,
          },
          { onConflict: "owner_id" },
        )
      }
    }
  }

  const redirectTo =
    sanitizeRedirectPath(formData.get("redirectTo")) ||
    (role === "agency" ? "/agency" : role === "admin" ? "/admin" : "/traveler")

  revalidatePath("/")
  return { success: true, redirectTo }
}

export async function signupWithEmail(formData: FormData): Promise<AuthResult> {
  const throttled = await rateLimitFromRequest("auth:signup", 5, 15 * 60_000)
  if (!throttled.success) {
    return { success: false, error: "Too many signup attempts. Please try again later." }
  }

  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
    agencyName: formData.get("agencyName") || undefined,
    acceptTerms: formData.get("acceptTerms") === "true" || formData.get("acceptTerms") === "on",
  }

  const parsed = signupSchema.safeParse(raw)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Invalid signup details" }
  }

  const admin = createAdminClient()

  const existingProfile = await admin.from("profiles").select("id").eq("email", parsed.data.email).maybeSingle()
  if (existingProfile.data) {
    return { success: false, error: "An account with this email already exists." }
  }

  let supabase
  let data
  
  try {
    supabase = await createClient()
    console.log("[Auth] Creating Supabase client for signup")
    
    const result = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: {
          name: parsed.data.name,
          role: parsed.data.role,
          agency_name: parsed.data.role === "agency" ? parsed.data.agencyName : undefined,
        },
      },
    })

    data = result
    
    if (result.error) {
      console.error("[Auth] SignUp error:", result.error)
      return { success: false, error: result.error?.message || "Unable to create account" }
    }

    console.log("[Auth] SignUp successful, user:", result.data.user?.id)
  } catch (err: any) {
    console.error("[Auth] SignUp catch error:", err)
    return { success: false, error: err?.message || "Unable to create account" }
  }

  const existingUser = data.data.user
  const existingSession = data.data?.session

  if (!existingUser) {
    // Email confirmation or magic link is required before the user can sign in.
    console.log("[Auth] Email confirmation required, redirecting to signup-success")
    return { success: true, redirectTo: "/auth/signup-success" }
  }

  let userId = existingUser.id
  const avatarUrl = `/placeholder.svg?height=100&width=100&query=${encodeURIComponent(parsed.data.name)} avatar`

  // If we have a session, we're logged in
  if (existingSession) {
    console.log("[Auth] User has session, logging in directly")
  } else {
    // Try to login to create a session
    console.log("[Auth] No session, attempting to login with password")
    const loginResult = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    })

    if (loginResult.error) {
      console.error("[Auth] Login after signup failed:", loginResult.error)
      // If login fails, still proceed but note that we couldn't create session
      // This can happen if email confirmation is required
    } else if (loginResult.data?.user) {
      userId = loginResult.data.user.id
      console.log("[Auth] Login successful, user logged in")
    }
  }

  await (admin.from("profiles") as any).upsert(
    {
      id: userId,
      name: parsed.data.name,
      email: parsed.data.email,
      avatar: avatarUrl,
      role: parsed.data.role,
    },
    { onConflict: "id" },
  )

  if (parsed.data.role === "agency" && parsed.data.agencyName) {
    const baseSlug = slugify(parsed.data.agencyName)
    const slug = await ensureAgencySlug(baseSlug || `agency-${userId.slice(0, 8)}`)

    const existingAgency = await admin.from("agencies").select("id").eq("owner_id", userId).maybeSingle()
    if (!existingAgency.data) {
      const agencyResult = await (admin.from("agencies") as any).upsert(
        {
          owner_id: userId,
          name: parsed.data.agencyName,
          slug,
          logo: `/placeholder.svg?height=100&width=100&query=${encodeURIComponent(parsed.data.agencyName)} logo`,
          cover_image: `/placeholder.svg?height=400&width=1200&query=travel agency cover`,
          description: "",
          location: "",
          latitude: null,
          longitude: null,
          rating: 0,
          review_count: 0,
          verified: false,
          specialties: [],
          follower_count: 0,
          offer_count: 0,
          response_time: "< 24 hours",
          joined_date: new Date().toISOString().split("T")[0],
          status: "pending",
          subscription_plan: null,
          subscription_status: "none",
          subscription_expires_at: null,
          subscription_receipt_url: null,
          subscription_submitted_at: null,
          subscription_started_at: null,
          subscription_amount: null,
          subscription_currency: "DZD",
          subscription_period: "annual",
          offer_limit: 0,
        },
        { onConflict: "owner_id" },
      )

      if (agencyResult.error) {
        console.error("[Auth] Agency creation error:", agencyResult.error)
        return { success: false, error: agencyResult.error.message }
      }
    }
  }

  revalidatePath("/")
  return {
    success: true,
    redirectTo: parsed.data.role === "agency" ? "/agency" : "/traveler",
  }
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Not authenticated" }
  }

  const name = formData.get("name") as string
  const avatar = formData.get("avatar") as string

  const { error } = await supabase
    .from("profiles")
    .update({
      name,
      avatar,
    })
    .eq("id", user.id)

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}
