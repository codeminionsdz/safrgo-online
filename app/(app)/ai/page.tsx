import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight, Sparkles, WandSparkles, MapPinned, ShieldCheck, MessageSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "AI Concierge - SAFRGO",
  description: "Plan trips with the SAFRGO AI concierge and travel planner.",
}

const aiEntryPoints = [
  {
    title: "AI Concierge",
    description: "Ask about destinations, budgets, agencies, and offers in Darija, French, or English.",
    href: "/ai/concierge",
    icon: MessageSquare,
    accent: "Trusted live travel assistant",
  },
  {
    title: "Trip Itinerary",
    description: "Build day-by-day plans with timelines, budgets, and destination matches.",
    href: "/ai/itinerary",
    icon: MapPinned,
    accent: "Launch-ready planning flow",
  },
]

export default function AiHubPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="rounded-[1.75rem] border border-slate-900/10 bg-[linear-gradient(180deg,#0f172a_0%,#111827_100%)] p-5 text-white shadow-[0_24px_80px_rgba(15,23,42,0.28)] sm:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
              <Sparkles className="h-3.5 w-3.5" />
              AI ready for launch
            </div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Travel help that feels human, local, and useful.</h1>
            <p className="max-w-xl text-sm leading-6 text-white/70 sm:text-base">
              SAFRGO's AI concierge helps travelers choose destinations, estimate budgets, discover offers, and match with trusted agencies.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <WandSparkles className="h-4 w-4 text-amber-300" />
                Premium chat
              </div>
              <p className="mt-1 text-xs text-white/60">Streaming, localized, mobile-first</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                Trusted flows
              </div>
              <p className="mt-1 text-xs text-white/60">Fallbacks, rate limits, and safe defaults</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {aiEntryPoints.map((entry) => {
          const Icon = entry.icon

          return (
            <Card key={entry.href} className="border-slate-200/80 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.08)]">
              <CardHeader className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600">
                    {entry.accent}
                  </span>
                </div>
                <div>
                  <CardTitle className="text-lg">{entry.title}</CardTitle>
                  <CardDescription className="mt-1">{entry.description}</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full rounded-full">
                  <Link href={entry.href}>
                    Open {entry.title}
                    <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="border-dashed border-slate-300 bg-slate-50/80">
        <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-slate-900">Need a quick answer?</p>
            <p className="text-sm text-slate-600">
              Ask the concierge about Algeria, family trips, desert escapes, beach spots, or remote work destinations.
            </p>
          </div>
          <Button asChild variant="outline" className="rounded-full bg-transparent">
            <Link href="/ai/concierge">Start a conversation</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
