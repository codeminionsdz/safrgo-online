import { Building2, Package, Star, TrendingUp } from "@/components/icons"

interface PlatformStatsProps {
  stats: {
    verifiedAgencies: number
    activeOffers: number
    totalReviews: number
  }
}

export function PlatformStats({ stats }: PlatformStatsProps) {
  const displayStats = [
    {
      icon: Building2,
      value: stats.verifiedAgencies,
      suffix: "+",
      label: "Verified Agencies",
    },
    {
      icon: Package,
      value: stats.activeOffers,
      suffix: "+",
      label: "Travel Offers",
    },
    {
      icon: Star,
      value: stats.totalReviews,
      suffix: "+",
      label: "Reviews",
    },
    {
      icon: TrendingUp,
      value: "100",
      suffix: "%",
      label: "Verified Partners",
    },
  ]

  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {displayStats.map((stat, index) => (
            <div
              key={index}
              className="rounded-3xl border border-border/60 bg-background/80 p-6 text-center shadow-sm backdrop-blur"
            >
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
                <stat.icon className="w-6 h-6 text-primary" />
              </div>
              <div className="text-3xl font-semibold text-foreground sm:text-4xl">
                {stat.value}
                {stat.suffix}
              </div>
              <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
