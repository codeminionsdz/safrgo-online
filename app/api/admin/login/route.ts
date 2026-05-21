import { NextResponse, type NextRequest } from "next/server"
import { env } from "@/lib/env"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const pw = body?.password as string | undefined

    if (!env.adminPassword) {
      return NextResponse.json({ ok: false, error: "Admin login not configured" }, { status: 403 })
    }

    if (!pw || pw !== env.adminPassword) {
      return NextResponse.json({ ok: false, error: "Invalid credentials" }, { status: 401 })
    }

    const res = NextResponse.json({ ok: true })
    res.cookies.set({ name: "safrgo_admin_auth", value: "1", httpOnly: true, path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 })
    return res
  } catch (err) {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 })
  }
}
