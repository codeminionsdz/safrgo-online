import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createSignedUploadUrl, uploadToR2 } from "@/lib/storage/r2"
import { uploadRequestSchema } from "@/lib/security"

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const formData = await request.formData().catch(() => null)
  if (!formData) {
    return NextResponse.json({ error: "Invalid upload request" }, { status: 400 })
  }

  const file = formData.get("file")
  const filename = formData.get("filename")?.toString() || ""
  const contentType = formData.get("contentType")?.toString() || ""
  const purpose = formData.get("purpose")?.toString() || ""
  const variant = formData.get("variant")?.toString() || "original"

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 })
  }

  const payload = {
    filename,
    contentType,
    contentLength: file.size,
    purpose,
    variant,
  }

  const parsed = uploadRequestSchema.safeParse(payload)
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

    const body = await file.arrayBuffer()
    await uploadToR2({
      bucket: upload.bucket,
      key: upload.key,
      body,
      contentType: parsed.data.contentType,
      contentLength: parsed.data.contentLength,
    })

    return NextResponse.json({
      key: upload.key,
      bucket: upload.bucket,
      publicUrl: upload.publicUrl,
    })
  } catch (error) {
    console.error("[upload] proxy route error:", error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Upload failed. Please try again later.",
      },
      { status: 500 },
    )
  }
}
