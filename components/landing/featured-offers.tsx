import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Star, MapPin, Clock, Heart, ArrowRight, BadgeCheck, Sparkles } from "@/components/icons"
import { formatPrice } from "@/lib/utils"
import type { CuratedOffer } from "@/lib/actions/landing"

interface FeaturedOffersProps {
  offers: CuratedOffer[]
}

export function FeaturedOffers({ offers }: FeaturedOffersProps) {
  // Don't show section if no offers
  if (offers.length === 0) {
    return null
  }

  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">Local travel highlights</span>
            </div>
            <h2 className="mb-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Featured local experiences
            </h2>
            <p className="text-lg leading-8 text-muted-foreground">
              Real travel offers from verified agencies across Algeria and Tunisia, designed to feel warm, lively, and easy to explore.
            </p>
          </div>
          <Link href="/explore">
            <Button variant="outline" className="gap-2 rounded-full bg-transparent px-5">
              Explore all offers
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Offers Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {offers.map((offer) => (
            <Link key={offer.id} href={`/offers/${offer.id}`}>
              <Card className="group h-full overflow-hidden border-border/60 bg-card/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                  {offer.image ? (
                    <Image
                      src={offer.image}
                      alt={offer.title}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <MapPin className="w-12 h-12 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/15 to-transparent" />
                  <div className="absolute left-3 top-3 flex items-center gap-2">
                    <div className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                      {offer.featured ? "Local pick" : "Trusted"}
                    </div>
                    {offer.agency.verified && (
                      <div className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                        Verified
                      </div>
                    )}
                  </div>
                  <button className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-foreground backdrop-blur-sm transition-colors hover:bg-white">
                    <Heart className="h-4 w-4" />
                  </button>
                  <div className="absolute bottom-3 left-3">
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-semibold text-white">{formatPrice(offer.price, offer.currency)}</span>
                      {offer.original_price && offer.original_price > offer.price && (
                        <span className="text-sm text-white/70 line-through">
                          {formatPrice(offer.original_price, offer.currency)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Content */}
                <CardContent className="space-y-4 p-4">
                  {/* Agency */}
                  <div className="flex items-center gap-2">
                    {offer.agency.logo ? (
                      <div className="h-5 w-5 overflow-hidden rounded-full bg-secondary">
                        <Image
                          src={offer.agency.logo}
                          alt={offer.agency.name}
                          width={20}
                          height={20}
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-primary/10" />
                    )}
                    <span className="truncate text-xs text-muted-foreground">{offer.agency.name}</span>
                    {offer.agency.verified && <BadgeCheck className="w-3.5 h-3.5 text-primary flex-shrink-0" />}
                  </div>

                  {/* Title */}
                  <h3 className="line-clamp-2 font-semibold text-foreground transition-colors group-hover:text-primary">
                    {offer.title}
                  </h3>

                  {/* Location & Duration */}
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="truncate">{offer.destination}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{offer.duration}</span>
                    </div>
                  </div>

                  {/* Category */}
                  <span className="inline-block rounded-full bg-primary/10 px-2.5 py-1 text-xs text-primary">
                    {offer.category}
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
