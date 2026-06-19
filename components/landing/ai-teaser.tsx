import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Sparkles, MessageCircle, ArrowRight, Calendar, MapPin, DollarSign } from "@/components/icons"

const suggestions = [
  "3-day Algiers luxury escape",
  "Family trip to Oran under 80k DZD",
  "Romantic Sahara itinerary",
  "Umrah planning with verified agencies",
]

export function AiTeaser() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/70 px-4 py-2 text-sm font-medium text-primary shadow-sm">
              <Sparkles className="h-4 w-4" />
              AI concierge layer
            </div>
            <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Create a smarter travel experience before the AI rollout even launches.
            </h2>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
              SAFRGO is prepared for conversational trip planning, itinerary generation, multilingual assistance, and
              queue-ready async jobs. The UI is already designed for the future product surface.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/ai/concierge">
                <Button size="lg" className="w-full gap-2 rounded-full px-6 sm:w-auto">
                  <MessageCircle className="h-5 w-5" />
                  Open concierge
                </Button>
              </Link>
              <Link href="/ai/itinerary">
                <Button variant="outline" size="lg" className="w-full gap-2 rounded-full bg-transparent px-6 sm:w-auto">
                  <Calendar className="h-5 w-5" />
                  Build itinerary
                </Button>
              </Link>
            </div>
          </div>

          <Card className="border-border/60 bg-background/80 p-6 shadow-sm backdrop-blur">
            <div className="grid gap-4 sm:grid-cols-2">
              {suggestions.map((suggestion) => (
                <div key={suggestion} className="rounded-2xl border border-border/60 bg-secondary/40 p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <ArrowRight className="h-4 w-4 -rotate-45" />
                    </div>
                    <p className="text-sm leading-6 text-foreground">{suggestion}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { icon: MapPin, label: "Destination-aware" },
                { icon: DollarSign, label: "Budget-aware" },
                { icon: Calendar, label: "Timeline-ready" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-border/60 bg-background/80 p-4 text-center">
                  <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </section>
  )
}

