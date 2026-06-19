import { NextResponse, type NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  const cookie = request.cookies.get("safrgo_admin_auth")
  if (cookie && cookie.value === "1") {
    return NextResponse.json({ ok: true })
  }
  return NextResponse.json({ ok: false }, { status: 401 })
}
