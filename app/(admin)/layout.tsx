"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { Loader2 } from "@/components/icons"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [stats, setStats] = useState({ pendingPayments: 0, pendingVerifications: 0 })

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        // Allow env-based admin access (cookie set by /api/admin/login)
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

      const { data: profile } = await supabase.from("profiles").select("role, name, email, avatar").eq("id", user.id).single()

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

        if (profile?.role === "agency") {
          router.push("/agency")
        } else if (profile?.role === "traveler") {
          router.push("/traveler")
        } else {
          router.push("/admin-login")
        }
        return
      }

      setIsAuthorized(true)

      const { count: pendingPayments } = await supabase
        .from("agencies")
        .select("*", { count: "exact", head: true })
        .eq("subscription_status", "pending")

      const { count: pendingVerifications } = await supabase
        .from("agencies")
        .select("*", { count: "exact", head: true })
        .eq("verified", false)
        .neq("verification_status", "rejected")

      setStats({
        pendingPayments: pendingPayments || 0,
        pendingVerifications: pendingVerifications || 0,
      })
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

  const adminProfile = {
    id: "admin",
    name: "Admin",
    email: "admin@safrgo.com",
    avatar: null,
    role: "admin" as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar profile={adminProfile} pendingPayments={stats.pendingPayments} pendingVerifications={stats.pendingVerifications} />
      <main className="lg:ml-64">{children}</main>
    </div>
  )
}
