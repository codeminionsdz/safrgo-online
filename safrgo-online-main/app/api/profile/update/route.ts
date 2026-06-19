import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { rateLimitFromRequest } from "@/lib/rate-limit"

const validStudentStatuses = new Set(["none", "pending", "verified", "rejected"])

export async function POST(request: Request) {
  try {
    const throttled = await rateLimitFromRequest("profile:update", 10, 60_000)
    if (!throttled.success) {
      return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 })
    }

    let body: any
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 })
    }

    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 })
    }

    const updates: Record<string, unknown> = {}

    if (typeof body.name === "string" && body.name.trim().length > 0) {
      updates.name = body.name.trim()
    }

    if (typeof body.avatar === "string") {
      updates.avatar = body.avatar.trim() || null
    }

    if (typeof body.bio === "string") {
      updates.bio = body.bio.trim() || null
    }

    if (typeof body.location === "string") {
      updates.location = body.location.trim() || null
    }

    if (Array.isArray(body.favorite_destinations)) {
      updates.favorite_destinations = (body.favorite_destinations as unknown[])
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim())
    }

    if (Array.isArray(body.travel_history)) {
      updates.travel_history = (body.travel_history as unknown[])
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim())
    }

    if (typeof body.student_document_url === "string") {
      updates.student_document_url = body.student_document_url.trim() || null
    }

    if (typeof body.student_status === "string" && validStudentStatuses.has(body.student_status)) {
      updates.student_status = body.student_status
    }

    if (updates.student_document_url && !updates.student_status) {
      updates.student_status = "pending"
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No valid profile fields were provided." }, { status: 400 })
    }

    console.log("Attempting profile update with:", { userId: user.id, updates })
    const { error } = await supabase.from("profiles").update(updates).eq("id", user.id)

    if (error) {
      console.error("Profile update Supabase error:", {
        message: error.message,
        code: (error as any).code,
        details: (error as any).details,
        hint: (error as any).hint,
      })
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Profile update exception:", error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 },
    )
  }
}
