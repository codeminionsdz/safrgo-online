"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertTriangle, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function GlobalError({ error }: { error: Error }) {
  const router = useRouter()

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <Card className="w-full max-w-2xl border border-slate-800 bg-slate-900/90 shadow-[0_24px_80px_rgba(15,23,42,0.35)]">
        <CardHeader className="space-y-4 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/15 text-amber-300">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <CardTitle className="text-3xl font-semibold tracking-tight">Something went wrong</CardTitle>
          <p className="text-sm leading-6 text-slate-300">We hit an unexpected error while preparing your travel experience. Refresh or return to a safe page.</p>
        </CardHeader>
        <CardContent className="grid gap-3 px-8 pb-8">
          <div className="grid gap-3 sm:grid-cols-2">
            <Button className="w-full rounded-full" onClick={() => router.refresh()}>
              Try again
            </Button>
            <Button asChild variant="outline" className="w-full rounded-full bg-transparent">
              <Link href="/">Return home</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
