import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Star, MapPin, BadgeCheck, ArrowRight, Building2, Shield } from "@/components/icons"
import type { CuratedAgency } from "@/lib/actions/landing"

interface FeaturedAgenciesProps {
  agencies: CuratedAgency[]
}

export function FeaturedAgencies({ agencies }: FeaturedAgenciesProps) {
  if (agencies.length === 0) {
    return null
  }

  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">Verified partners</span>
            </div>
            <h2 className="mb-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Top-rated agencies
            </h2>
            <p className="text-lg leading-8 text-muted-foreground">
              Meet the travel experts trusted by thousands and ready for premium marketplace conversion.
            </p>
          </div>
          <Link href="/agencies">
            <Button variant="outline" className="gap-2 rounded-full bg-transparent px-5">
              Browse all agencies
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {agencies.map((agency) => (
            <Link key={agency.id} href={`/agencies/${agency.slug}`}>
              <Card className="group h-full overflow-hidden border-border/60 bg-card/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
                <div className="relative h-36 overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5">
                  {agency.cover_image ? (
                    <Image
                      src={agency.cover_image}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Building2 className="w-12 h-12 text-primary/20" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent" />
                  {agency.verified && (
                    <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 backdrop-blur-sm">
                      <BadgeCheck className="w-3.5 h-3.5 text-primary" />
                      <span className="text-xs font-medium">Verified</span>
                    </div>
                  )}
                </div>

                <div className="relative -mt-10 px-4">
                  <div className="h-20 w-20 overflow-hidden rounded-2xl border-4 border-card bg-card shadow-lg">
                    {agency.logo ? (
                      <Image
                        src={agency.logo}
                        alt={agency.name}
                        width={80}
                        height={80}
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-primary/10">
                        <Building2 className="w-8 h-8 text-primary" />
                      </div>
                    )}
                  </div>
                </div>

                <CardContent className="space-y-3 p-4 pt-2">
                  <h3 className="line-clamp-2 font-semibold text-foreground transition-colors group-hover:text-primary">
                    {agency.name}
                  </h3>

                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{agency.location}</span>
                  </div>

                  <div className="flex items-center justify-between border-t border-border/70 pt-3 text-sm">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span className="font-medium">{agency.rating.toFixed(1)}</span>
                      <span className="text-sm text-muted-foreground">Trusted</span>
                    </div>
                    <div className="text-muted-foreground">
                      <span className="font-medium">{agency.total_offers}</span> offers
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

