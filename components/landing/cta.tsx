import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ArrowRight, Building2, Sparkles, ShieldCheck } from "@/components/icons"

export function LandingCTA() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-border/60 bg-slate-950 shadow-[0_30px_80px_rgba(15,23,42,0.18)]">
          <div className="absolute inset-0">
            <Image
              src="/placeholder.svg?height=1200&width=2400&query=luxury travel landscape"
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-slate-950/95 via-slate-950/85 to-primary/70" />
          </div>

          <div className="relative grid gap-10 px-6 py-16 sm:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-14 lg:py-20">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white/90 backdrop-blur">
                <Sparkles className="h-4 w-4" />
                Launch-ready premium travel marketplace
              </div>
              <h2 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Build your next journey with a platform that feels cinematic, trustworthy, and global.
              </h2>
              <p className="mt-5 max-w-xl text-pretty text-lg leading-8 text-white/75">
                Travelers get instant confidence. Agencies get higher conversion. SAFRGO is prepared for AI,
                moderation, and launch-scale growth.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/signup">
                  <Button size="lg" variant="secondary" className="w-full gap-2 rounded-full px-6 sm:w-auto">
                    Start exploring
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/agency/register">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full gap-2 rounded-full border-white/20 bg-transparent px-6 text-white hover:bg-white/10 hover:text-white sm:w-auto"
                  >
                    <Building2 className="h-5 w-5" />
                    List your agency
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid gap-4 self-end">
              {[
                {
                  icon: ShieldCheck,
                  title: "Trust architecture",
                  description: "Verification badges, moderation-ready structures, and secure booking signals.",
                },
                {
                  icon: Sparkles,
                  title: "AI concierge ready",
                  description: "Trip planning, multilingual assistance, and future vector search workflows.",
                },
              ].map((item) => (
                <div key={item.title} className="rounded-3xl border border-white/10 bg-white/10 p-6 text-white shadow-xl backdrop-blur">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-white/75">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

