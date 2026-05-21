"use client"

import type React from "react"

import { useDeferredValue, useMemo, useState, useTransition } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Empty, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { formatPrice, getPseudoRating } from "@/lib/utils"
import {
  calculateAgencyTrustSignals,
  matchesBudgetBand,
  matchesDurationBand,
  type BudgetBand,
  type DurationBand,
} from "@/lib/marketplace"
import { saveOffer, unsaveOffer, type OfferWithAgency } from "@/lib/actions/offers"
import {
  Search,
  Star,
  MapPin,
  Clock,
  Heart,
  BadgeCheck,
  SlidersHorizontal,
  Globe,
  Mountain,
  Umbrella,
  Bird,
  Landmark,
  X,
  Loader2,
  Sparkles,
  Shield,
  ArrowRight,
  Eye,
  MessageCircle,
} from "@/components/icons"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const categories = [
  { id: "all", name: "All", icon: Globe },
  { id: "umrah", name: "Umrah", icon: BadgeCheck },
  { id: "hajj", name: "Hajj", icon: BadgeCheck },
  { id: "cultural", name: "Cultural", icon: Landmark },
  { id: "adventure", name: "Adventure", icon: Mountain },
  { id: "beach", name: "Beach", icon: Umbrella },
  { id: "wildlife", name: "Wildlife", icon: Bird },
  { id: "romance", name: "Romance", icon: Heart },
]

const budgetBands: { value: BudgetBand; label: string }[] = [
  { value: "all", label: "All budgets" },
  { value: "budget", label: "Under 500 DZD" },
  { value: "mid", label: "500 - 1,500 DZD" },
  { value: "premium", label: "1,500 - 4,000 DZD" },
  { value: "ultra", label: "4,000+ DZD" },
]

const durationBands: { value: DurationBand; label: string }[] = [
  { value: "all", label: "Any duration" },
  { value: "short", label: "Short getaway" },
  { value: "medium", label: "Week-sized" },
  { value: "long", label: "Extended trip" },
]

const ratingBands = [
  { value: "all", label: "Any rating" },
  { value: "4", label: "4.0+" },
  { value: "4.5", label: "4.5+" },
  { value: "4.8", label: "4.8+" },
]

interface ExploreOffersProps {
  initialOffers: OfferWithAgency[]
  initialSavedOfferIds: string[]
}

type ExploreFilterState = {
  search: string
  selectedCategory: string
  selectedDestination: string
  budget: BudgetBand
  duration: DurationBand
  minRating: string
  sortBy: string
  verifiedOnly: boolean
  featuredOnly: boolean
}

function getDisplayRating(offer: OfferWithAgency) {
  const pseudoRating = getPseudoRating(offer.id, offer.review_count || 0)
  return pseudoRating.label ? pseudoRating.rating : offer.rating
}

function createSearchParams(state: ExploreFilterState) {
  const params = new URLSearchParams()

  if (state.search.trim()) params.set("q", state.search.trim())
  if (state.selectedCategory !== "all") params.set("category", state.selectedCategory)
  if (state.selectedDestination !== "all") params.set("destination", state.selectedDestination)
  if (state.budget !== "all") params.set("budget", state.budget)
  if (state.duration !== "all") params.set("duration", state.duration)
  if (state.minRating !== "all") params.set("rating", state.minRating)
  if (state.sortBy !== "featured") params.set("sort", state.sortBy)
  if (state.verifiedOnly) params.set("verified", "1")
  if (state.featuredOnly) params.set("featured", "1")

  return params
}

export function ExploreOffers({ initialOffers, initialSavedOfferIds }: ExploreOffersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [offers] = useState<OfferWithAgency[]>(initialOffers)
  const [savedOfferIds, setSavedOfferIds] = useState<string[]>(initialSavedOfferIds)
  const [isPending, startTransition] = useTransition()
  const [savingOfferId, setSavingOfferId] = useState<string | null>(null)

  const [filters, setFilters] = useState<ExploreFilterState>({
    search: searchParams.get("q") || "",
    selectedCategory: searchParams.get("category") || "all",
    selectedDestination: searchParams.get("destination") || "all",
    budget: (searchParams.get("budget") as BudgetBand) || "all",
    duration: (searchParams.get("duration") as DurationBand) || "all",
    minRating: searchParams.get("rating") || "all",
    sortBy: searchParams.get("sort") || "featured",
    verifiedOnly: searchParams.get("verified") === "1",
    featuredOnly: searchParams.get("featured") === "1",
  })

  const deferredSearch = useDeferredValue(filters.search)

  const destinations = useMemo(() => {
    return Array.from(new Set(offers.map((offer) => offer.destination).filter(Boolean))).slice(0, 10)
  }, [offers])

  const updateFilters = (partial: Partial<ExploreFilterState>) => {
    const next = { ...filters, ...partial }
    setFilters(next)

    const params = createSearchParams(next)
    const query = params.toString()
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  const filteredOffers = useMemo(() => {
    const search = deferredSearch.toLowerCase().trim()

    const results = offers.filter((offer) => {
      const rating = getDisplayRating(offer)

      const matchesSearch =
        !search ||
        offer.title.toLowerCase().includes(search) ||
        offer.destination.toLowerCase().includes(search) ||
        offer.category.toLowerCase().includes(search) ||
        offer.agency?.name?.toLowerCase().includes(search)

      const matchesCategory =
        filters.selectedCategory === "all" ||
        offer.offer_type === filters.selectedCategory ||
        offer.category.toLowerCase() === filters.selectedCategory.toLowerCase()

      const matchesDestination =
        filters.selectedDestination === "all" ||
        offer.destination.toLowerCase() === filters.selectedDestination.toLowerCase()

      const matchesBudget = matchesBudgetBand(offer.price, filters.budget)
      const matchesDuration = matchesDurationBand(offer.duration, filters.duration)
      const matchesRating = filters.minRating === "all" || rating >= Number.parseFloat(filters.minRating)
      const matchesVerified = !filters.verifiedOnly || Boolean(offer.agency?.verified)
      const matchesFeatured = !filters.featuredOnly || Boolean(offer.featured)

      return (
        matchesSearch &&
        matchesCategory &&
        matchesDestination &&
        matchesBudget &&
        matchesDuration &&
        matchesRating &&
        matchesVerified &&
        matchesFeatured
      )
    })

    return results.sort((a, b) => {
      switch (filters.sortBy) {
        case "price-low":
          return a.price - b.price
        case "price-high":
          return b.price - a.price
        case "rating":
          return getDisplayRating(b) - getDisplayRating(a)
        case "newest":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        default:
          return Number(Boolean(b.featured)) - Number(Boolean(a.featured))
      }
    })
  }, [deferredSearch, filters, offers])

  const handleToggleSave = async (offerId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setSavingOfferId(offerId)

    const isSaved = savedOfferIds.includes(offerId)

    startTransition(async () => {
      if (isSaved) {
        const result = await unsaveOffer(offerId)
        if (result.success) {
          setSavedOfferIds((prev) => prev.filter((id) => id !== offerId))
          toast.success("Offer removed from saved")
        }
      } else {
        const result = await saveOffer(offerId)
        if (result.success) {
          setSavedOfferIds((prev) => [...prev, offerId])
          toast.success("Offer saved")
        }
      }
      setSavingOfferId(null)
    })
  }

  const isOfferSaved = (offerId: string) => savedOfferIds.includes(offerId)
  const clearFilters = () =>
    updateFilters({
      search: "",
      selectedCategory: "all",
      selectedDestination: "all",
      budget: "all",
      duration: "all",
      minRating: "all",
      sortBy: "featured",
      verifiedOnly: false,
      featuredOnly: false,
    })

  const activeFilters = [
    filters.selectedCategory !== "all" ? categories.find((item) => item.id === filters.selectedCategory)?.name : null,
    filters.selectedDestination !== "all" ? filters.selectedDestination : null,
    filters.budget !== "all" ? budgetBands.find((band) => band.value === filters.budget)?.label : null,
    filters.duration !== "all" ? durationBands.find((band) => band.value === filters.duration)?.label : null,
    filters.minRating !== "all" ? `${filters.minRating}+ rating` : null,
    filters.verifiedOnly ? "Verified only" : null,
    filters.featuredOnly ? "Featured only" : null,
    filters.search ? `“${filters.search}”` : null,
  ].filter(Boolean) as string[]

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/75 px-4 py-2 text-sm font-medium text-primary shadow-sm backdrop-blur">
            <Sparkles className="h-4 w-4" />
            Local marketplace discovery
          </div>
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Explore authentic Algeria & Tunisia travel offers with warm, easy filters
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
            Discover curated local experiences from trusted agencies, then refine by budget, duration, destination,
            and agency trust signals.
          </p>
        </div>

        <Card className="border-border/60 bg-background/80 p-5 shadow-sm backdrop-blur">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">AI concierge ready</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Build future itinerary flows on top of the same discovery architecture.
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Link href="/ai/concierge">
              <Button className="w-full gap-2 rounded-full px-5 sm:w-auto">
                Open concierge
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/ai/itinerary">
              <Button variant="outline" className="w-full rounded-full bg-transparent px-5 sm:w-auto">
                Build itinerary
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      <Card className="mb-6 border-border/60 bg-background/80 p-4 shadow-sm backdrop-blur">
        <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1.2fr)_auto_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search Tunisia, Algeria, offers, or agencies..."
                value={filters.search}
                onChange={(e) => updateFilters({ search: e.target.value })}
                className="h-12 pl-12"
              />
            </div>

            <Select value={filters.sortBy} onValueChange={(value) => updateFilters({ sortBy: value })}>
              <SelectTrigger className="h-12 w-full sm:w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured first</SelectItem>
                <SelectItem value="price-low">Price: low to high</SelectItem>
                <SelectItem value="price-high">Price: high to low</SelectItem>
                <SelectItem value="rating">Highest rated</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
              </SelectContent>
            </Select>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="h-12 gap-2 rounded-xl bg-transparent px-4 sm:hidden">
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="h-[85vh]">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="space-y-5 py-6">
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Category</p>
                    <div className="flex flex-wrap gap-2">
                      {categories.map((category) => {
                        const Icon = category.icon
                        return (
                          <button
                            key={category.id}
                            type="button"
                            onClick={() => updateFilters({ selectedCategory: category.id })}
                            className={cn(
                              "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                              filters.selectedCategory === category.id
                                ? "bg-primary text-primary-foreground"
                                : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                            )}
                          >
                            <Icon className="h-4 w-4" />
                            {category.name}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <Select
                    value={filters.selectedDestination}
                    onValueChange={(value) => updateFilters({ selectedDestination: value })}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Destination" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Any destination</SelectItem>
                      {destinations.map((destination) => (
                        <SelectItem key={destination} value={destination}>
                          {destination}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={filters.budget} onValueChange={(value: BudgetBand) => updateFilters({ budget: value })}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Budget" />
                    </SelectTrigger>
                    <SelectContent>
                      {budgetBands.map((band) => (
                        <SelectItem key={band.value} value={band.value}>
                          {band.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={filters.duration}
                    onValueChange={(value: DurationBand) => updateFilters({ duration: value })}
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Duration" />
                    </SelectTrigger>
                    <SelectContent>
                      {durationBands.map((band) => (
                        <SelectItem key={band.value} value={band.value}>
                          {band.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={filters.minRating} onValueChange={(value) => updateFilters({ minRating: value })}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Rating" />
                    </SelectTrigger>
                    <SelectContent>
                      {ratingBands.map((rating) => (
                        <SelectItem key={rating.value} value={rating.value}>
                          {rating.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={filters.verifiedOnly ? "default" : "outline"}
                      className="flex-1 rounded-full"
                      onClick={() => updateFilters({ verifiedOnly: !filters.verifiedOnly })}
                    >
                      Verified
                    </Button>
                    <Button
                      type="button"
                      variant={filters.featuredOnly ? "default" : "outline"}
                      className="flex-1 rounded-full"
                      onClick={() => updateFilters({ featuredOnly: !filters.featuredOnly })}
                    >
                      Featured
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          <div className="hidden gap-2 lg:flex lg:flex-wrap lg:justify-end">
            <Button
              type="button"
              variant={filters.verifiedOnly ? "default" : "outline"}
              className="rounded-full bg-transparent px-4"
              onClick={() => updateFilters({ verifiedOnly: !filters.verifiedOnly })}
            >
              Verified only
            </Button>
            <Button
              type="button"
              variant={filters.featuredOnly ? "default" : "outline"}
              className="rounded-full bg-transparent px-4"
              onClick={() => updateFilters({ featuredOnly: !filters.featuredOnly })}
            >
              Featured only
            </Button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <Select value={filters.selectedCategory} onValueChange={(value) => updateFilters({ selectedCategory: value })}>
            <SelectTrigger className="h-12">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.selectedDestination}
            onValueChange={(value) => updateFilters({ selectedDestination: value })}
          >
            <SelectTrigger className="h-12">
              <SelectValue placeholder="Destination" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any destination</SelectItem>
              {destinations.map((destination) => (
                <SelectItem key={destination} value={destination}>
                  {destination}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.budget} onValueChange={(value: BudgetBand) => updateFilters({ budget: value })}>
            <SelectTrigger className="h-12">
              <SelectValue placeholder="Budget" />
            </SelectTrigger>
            <SelectContent>
              {budgetBands.map((band) => (
                <SelectItem key={band.value} value={band.value}>
                  {band.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.duration} onValueChange={(value: DurationBand) => updateFilters({ duration: value })}>
            <SelectTrigger className="h-12">
              <SelectValue placeholder="Duration" />
            </SelectTrigger>
            <SelectContent>
              {durationBands.map((band) => (
                <SelectItem key={band.value} value={band.value}>
                  {band.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {activeFilters.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Active filters:</span>
          {activeFilters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={clearFilters}
              className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-sm text-primary transition-colors hover:bg-primary/15"
            >
              {filter}
              <X className="h-3 w-3" />
            </button>
          ))}
          <Button variant="ghost" size="sm" onClick={clearFilters} className="rounded-full">
            Clear all
          </Button>
        </div>
      )}

      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredOffers.length} premium {filteredOffers.length === 1 ? "offer" : "offers"} found
        </p>
        <p className="text-sm text-muted-foreground">
          Search is instant, URL-synced, and ready for high-scale discovery.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {filteredOffers.map((offer) => {
          const trust = calculateAgencyTrustSignals(offer.agency)
          const displayRating = getDisplayRating(offer)

          return (
            <Link key={offer.id} href={`/offers/${offer.id}`}>
              <Card className="group h-full overflow-hidden border-border/60 bg-card/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={offer.image || "/placeholder.svg?height=400&width=600&query=travel destination"}
                    alt={offer.title}
                    fill
                    sizes="(max-width: 1280px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                  <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                      {offer.featured ? "Local pick" : "Trusted"}
                    </span>
                    {offer.agency?.verified && (
                      <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                        Verified
                      </span>
                    )}
                  </div>

                  <button
                    onClick={(e) => handleToggleSave(offer.id, e)}
                    disabled={savingOfferId === offer.id}
                    className={cn(
                      "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-foreground backdrop-blur-sm transition-colors hover:bg-white",
                      isOfferSaved(offer.id) && "bg-primary text-primary-foreground hover:bg-primary/90",
                    )}
                  >
                    {savingOfferId === offer.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Heart className={cn("h-4 w-4", isOfferSaved(offer.id) && "fill-current")} />
                    )}
                  </button>

                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-white/65">From</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-semibold text-white">{formatPrice(offer.price, offer.currency)}</span>
                        {offer.original_price && (
                          <span className="text-sm text-white/70 line-through">
                            {formatPrice(offer.original_price, offer.currency)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                      Trust {trust.trustScore}
                    </div>
                  </div>
                </div>

                <CardContent className="space-y-3 p-4">
                  <div className="flex items-center gap-2">
                    <Image
                      src={offer.agency?.logo || "/placeholder.svg?height=20&width=20&query=agency logo"}
                      alt={offer.agency?.name || "Agency"}
                      width={20}
                      height={20}
                      className="rounded-full object-cover"
                    />
                    <span className="truncate text-xs text-muted-foreground">{offer.agency?.name}</span>
                    {offer.agency?.verified && <BadgeCheck className="h-3.5 w-3.5 flex-shrink-0 text-primary" />}
                  </div>

                  <h3 className="line-clamp-2 font-semibold text-foreground transition-colors group-hover:text-primary">
                    {offer.title}
                  </h3>

                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {offer.destination}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {offer.duration}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs text-primary">{offer.category}</span>
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground">
                      {trust.activityLabel}
                    </span>
                    {offer.agency?.verified && (
                      <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-700 dark:text-emerald-300">
                        Trust score {trust.trustScore}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <div className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" />
                      <span>{offer.views?.toLocaleString() ?? 0} views</span>
                    </div>
                    <div className="inline-flex items-center gap-1">
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>{offer.inquiries ?? 0} inquiries</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-border/70 pt-3 text-sm">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span className="font-medium">{displayRating.toFixed(1)}</span>
                      <span className="text-muted-foreground">
                        ({offer.review_count > 0 ? `${offer.review_count} reviews` : "trusted pick"})
                      </span>
                    </div>
                    <div className="text-muted-foreground">{offer.agency?.verified ? "Verified" : "Standard"}</div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {filteredOffers.length === 0 && (
        <div className="py-16">
          <Empty>
            <EmptyMedia variant="icon">
              <Search className="h-6 w-6" />
            </EmptyMedia>
            <EmptyContent>
              <EmptyTitle>No offers found</EmptyTitle>
              <EmptyDescription>Try widening your budget or removing a filter to uncover more premium trips.</EmptyDescription>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button onClick={clearFilters} className="rounded-full">
                  Clear filters
                </Button>
                <Link href="/ai/concierge">
                  <Button variant="outline" className="rounded-full bg-transparent">
                    Ask AI concierge
                  </Button>
                </Link>
              </div>
            </EmptyContent>
          </Empty>
        </div>
      )}
    </div>
  )
}

