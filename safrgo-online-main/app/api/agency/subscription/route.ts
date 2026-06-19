import { NextResponse } from "next/server"
import { submitSubscriptionRequest } from "@/lib/actions/agencies"

export async function POST(request: Request) {
  const formData = await request.formData().catch(() => null)
  if (!formData) {
    return NextResponse.json({ error: "Invalid request data" }, { status: 400 })
  }

  const result = await submitSubscriptionRequest(formData)
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 400 })
  }

  return NextResponse.json({ success: true })
}
