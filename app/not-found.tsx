import Link from "next/link"
import { ArrowLeft, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <Card className="w-full max-w-3xl border border-slate-800 bg-slate-900/90 shadow-[0_24px_80px_rgba(15,23,42,0.35)]">
        <CardHeader className="space-y-4 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">
            <Sparkles className="h-8 w-8" />
          </div>
          <CardTitle className="text-4xl font-semibold tracking-tight">404</CardTitle>
          <CardDescription className="max-w-xl mx-auto text-base text-slate-300">
            The page you are looking for is not available yet. Get back to SAFRGO’s premium travel flows or ask the AI concierge for a better plan.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 px-8 pb-8">
          <div className="rounded-3xl border border-slate-800 bg-slate-950 p-6">
            <p className="text-sm leading-6 text-slate-400">
              You may have followed an old link, or the route is under construction. SAFRGO is launching a seamless travel experience, and every path should lead to a real plan.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button asChild className="w-full rounded-full">
              <Link href="/">Go back home</Link>
            </Button>
            <Button asChild variant="outline" className="w-full rounded-full">
              <Link href="/ai/concierge">Open AI concierge</Link>
            </Button>
          </div>
          <div className="text-center text-xs uppercase tracking-[0.24em] text-slate-500">
            {`SAFRGO · Travel planning that feels real, local, and premium`}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
