import Link from "next/link"
import { SafrgoLogoText } from "@/components/icons"

const footerLinks = {
  product: [
    { label: "Explore Offers", href: "/explore" },
    { label: "Browse Agencies", href: "/agencies" },
    { label: "AI Concierge", href: "/ai/concierge" },
    { label: "How it Works", href: "/how-it-works" },
  ],
  company: [
    { label: "About Us", href: "/about" },
    { label: "Careers", href: "/careers" },
    { label: "Press", href: "/press" },
    { label: "Contact", href: "/contact" },
  ],
  agencies: [
    { label: "Register Your Agency", href: "/auth/signup?role=agency" },
    { label: "Agency Dashboard", href: "/agency" },
    { label: "Success Stories", href: "/success-stories" },
    { label: "Partner Resources", href: "/resources" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookie Policy", href: "/cookies" },
  ],
}

export function LandingFooter() {
  return (
    <footer className="border-t border-border/60 bg-secondary/20">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <SafrgoLogoText className="mb-4" />
            <p className="max-w-xl text-sm leading-7 text-muted-foreground">
              SAFRGO is building a luxury-grade Algerian tourism marketplace where travelers feel secure and agencies
              can scale with confidence.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { value: "Verified", label: "agency network" },
              { value: "AI-ready", label: "product architecture" },
              { value: "Mobile-first", label: "experience system" },
              { value: "Enterprise", label: "launch posture" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-border/60 bg-background/75 p-4 shadow-sm">
                <div className="text-lg font-semibold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-foreground">Product</h3>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-foreground">Company</h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-foreground">For Agencies</h3>
            <ul className="space-y-3">
              {footerLinks.agencies.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-foreground">Legal</h3>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-border/60 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} SAFRGO. All rights reserved.</p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>Luxury AI travel platform</span>
            <span className="h-1 w-1 rounded-full bg-border" />
            <span>Built for Algeria and beyond</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

