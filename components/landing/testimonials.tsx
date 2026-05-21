import { Card, CardContent } from "@/components/ui/card"
import { Star, BadgeCheck } from "@/components/icons"

const testimonials = [
  {
    quote:
      "The platform feels premium from the first scroll. The agencies look credible, and the trip discovery flow is instantly clear.",
    author: "Nadia B.",
    role: "Luxury traveler, Algiers",
  },
  {
    quote:
      "We gained better-qualified leads because the offer pages and trust signals make our agency look more established.",
    author: "Karim A.",
    role: "Agency director, Oran",
  },
  {
    quote:
      "SAFRGO already feels like a serious product, not a prototype. It is exactly the kind of marketplace we want to launch with.",
    author: "Amel R.",
    role: "Tourism operator, Constantine",
  },
]

export function Testimonials() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/70 px-4 py-2 text-sm font-medium text-primary shadow-sm">
            <BadgeCheck className="h-4 w-4" />
            Trust built into the product
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            A marketplace people can trust at first glance
          </h2>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            Premium design is not decoration. It reduces hesitation, improves credibility, and increases conversion.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {testimonials.map((item) => (
            <Card key={item.author} className="border-border/60 bg-background/80 shadow-sm backdrop-blur">
              <CardContent className="p-6">
                <div className="mb-4 flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, index) => (
                    <Star key={index} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-base leading-8 text-foreground">"{item.quote}"</p>
                <div className="mt-6 border-t border-border/70 pt-4">
                  <div className="font-semibold text-foreground">{item.author}</div>
                  <div className="text-sm text-muted-foreground">{item.role}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

