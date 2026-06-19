import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { rateLimitFromRequest } from "@/lib/rate-limit"
import { createSignedUploadUrl } from "@/lib/storage/r2"
import { uploadRequestSchema } from "@/lib/security"

export async function POST(request: Request) {
  const authRate = await rateLimitFromRequest("uploads:sign", 20, 10 * 60_000)
  if (!authRate.success) {
    return NextResponse.json({ error: "Too many upload requests" }, { status: 429 })
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const parsed = uploadRequestSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid upload request" }, { status: 400 })
  }

  try {
    const upload = await createSignedUploadUrl({
      userId: user.id,
      purpose: parsed.data.purpose,
      filename: parsed.data.filename,
      contentType: parsed.data.contentType,
      contentLength: parsed.data.contentLength,
    })

    if (!upload.ok) {
      const status = upload.error.includes("configured") ? 503 : 400
      return NextResponse.json({ error: upload.error }, { status })
    }

    return NextResponse.json({
      uploadUrl: upload.uploadUrl,
      publicUrl: upload.publicUrl,
      key: upload.key,
      bucket: upload.bucket,
      metadata: upload.metadata,
    })
  } catch (error) {
    console.error("[upload] sign route error:", error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Upload signing failed. Please try again later.",
      },
      { status: 500 },
    )
  }
}

