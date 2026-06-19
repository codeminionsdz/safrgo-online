"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Search,
  Calendar,
  Users,
  Sparkles,
  Shield,
  BadgeCheck,
  ArrowRight,
  Crown,
  MessageCircle,
} from "@/components/icons"

const quickDestinations = ["Paris", "Dubai", "Istanbul", "Marrakech", "Bali"]

export function LandingHero() {
  const [searchQuery, setSearchQuery] = useState("")

  const searchHref = `/explore${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ""}`

  return (
    <section className="relative isolate overflow-hidden pt-24 sm:pt-28">
      <div className="absolute inset-0 -z-10">
        <Image
          src="/hero.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background/88 to-background/72" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(217,119,6,0.18),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(37,99,235,0.14),transparent_28%)]" />
      </div>

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:px-8 lg:py-20">
        <div className="max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/75 px-4 py-2 text-sm font-medium text-foreground shadow-sm backdrop-blur">
            <Sparkles className="h-4 w-4 text-primary" />
            A premium travel experience for modern travelers
          </div>

          <h1 className="text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-7xl">
            Discover travel
            <span className="block text-primary">with verified agencies and curated experiences</span>
          </h1>

          <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground sm:text-xl">
            SAFRGO connects travelers with trusted agencies, premium offers, and intelligent trip planning in one
            polished platform.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={searchHref}>
              <Button size="lg" className="w-full gap-2 rounded-full px-6 sm:w-auto">
                <Search className="h-5 w-5" />
                Explore trips
              </Button>
            </Link>
            <Link href="/ai/concierge">
              <Button variant="outline" size="lg" className="w-full gap-2 rounded-full bg-background/70 px-6 sm:w-auto">
                <MessageCircle className="h-5 w-5" />
                Try the AI concierge
              </Button>
            </Link>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              {
                icon: Shield,
                title: "Verified partners",
                description: "We review agencies to keep the marketplace trustworthy.",
              },
              {
                icon: BadgeCheck,
                title: "Curated trips",
                description: "Handpicked offers designed for quality and relevance.",
              },
              {
                icon: Crown,
                title: "Premium experience",
                description: "A polished booking journey from discovery to decision.",
              },
            ].map((item) => (
              <Card key={item.title} className="border-border/60 bg-background/75 p-5 shadow-sm backdrop-blur">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.description}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 text-sm">
            <span className="text-muted-foreground">Popular destinations</span>
            {quickDestinations.map((dest) => (
              <Link
                key={dest}
                href={`/explore?destination=${encodeURIComponent(dest)}`}
                className="rounded-full border border-border/60 bg-background/75 px-4 py-2 text-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:text-primary"
              >
                {dest}
              </Link>
            ))}
          </div>
        </div>

        <div className="relative">
          <Card className="overflow-hidden border-border/60 bg-card/90 p-0 shadow-[0_30px_80px_rgba(15,23,42,0.12)] backdrop-blur-xl">
            <div className="relative aspect-[4/5]">
              <Image
                src="/hero.png"
                alt="Premium travel inspiration"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 space-y-3">
                <div className="rounded-2xl border border-white/15 bg-slate-950/55 p-4 text-white shadow-2xl backdrop-blur">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.22em] text-white/60">Curated escape</p>
                      <h3 className="mt-1 text-lg font-semibold">Handpicked journeys, end to end</h3>
                    </div>
                    <div className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
                      Premium
                    </div>
                  </div>
                  <div className="mt-4 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-sm text-white/70">From</p>
                      <p className="text-3xl font-semibold">15,000 DZD</p>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-white/80">
                      <BadgeCheck className="h-4 w-4 text-emerald-300" />
                      Verified agency
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/10 p-4 text-white backdrop-blur">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/60">
                      <Sparkles className="h-4 w-4" />
                      AI concierge
                    </div>
                    <p className="mt-2 text-sm leading-6 text-white/85">
                      Ask for the ideal itinerary, budget, or occasion.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/10 p-4 text-white backdrop-blur">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/60">
                      <Users className="h-4 w-4" />
                      Trust score
                    </div>
                    <p className="mt-2 text-2xl font-semibold">94/100</p>
                    <p className="text-sm text-white/70">Verified, responsive, and conversion-ready.</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <div className="absolute -left-4 top-8 hidden max-w-xs rounded-2xl border border-border/60 bg-background/90 p-4 shadow-xl backdrop-blur lg:block">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <ArrowRight className="h-5 w-5 -rotate-45" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Fast response</p>
                <p className="text-sm text-muted-foreground">Travelers feel supported from the first click.</p>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-4 right-4 hidden rounded-2xl border border-border/60 bg-background/90 p-4 shadow-xl backdrop-blur md:block">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Flexible travel windows</p>
                <p className="text-sm text-muted-foreground">Filter by budget, duration, and verified status.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { value: "25+", label: "verified agencies" },
            { value: "12h", label: "average response time" },
            { value: "Curated", label: "travel experiences" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-3xl border border-border/60 bg-background/70 px-5 py-4 text-center shadow-sm backdrop-blur"
            >
              <div className="text-2xl font-semibold text-foreground">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
