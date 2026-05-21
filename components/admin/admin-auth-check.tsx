"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Loader2 } from "@/components/icons"

export function AdminAuthCheck({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        try {
          const resp = await fetch("/api/admin/verify", { credentials: "include" })
          if (resp.ok) {
            setIsAuthorized(true)
            return
          }
        } catch (err) {
          // ignore
        }

        router.push("/admin-login")
        return
      }

      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

      if (profile?.role !== "admin") {
        try {
          const resp = await fetch("/api/admin/verify", { credentials: "include" })
          if (resp.ok) {
            setIsAuthorized(true)
            return
          }
        } catch (err) {
          // ignore
        }

        router.push("/login")
        return
      }

      setIsAuthorized(true)
    }

    checkAuth()
  }, [router])

  if (!isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return <>{children}</>
}

