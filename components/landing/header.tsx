"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { SafrgoLogoText, Menu, X, Globe, Sparkles } from "@/components/icons"
import { cn } from "@/lib/utils"

const navLinks = [
  { href: "/explore", label: "Explore" },
  { href: "/agencies", label: "Agencies" },
  { href: "/ai/concierge", label: "AI Concierge" },
  { href: "/about", label: "About" },
]

export function LandingHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/60 bg-background/75 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <SafrgoLogoText />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex md:items-center md:gap-3">
            <Button variant="ghost" size="sm" className="gap-2 rounded-full px-4">
              <Globe className="w-4 h-4" />
              EN
            </Button>
            <Link href="/ai/concierge">
              <Button variant="outline" size="sm" className="gap-2 rounded-full bg-background/70 px-4">
                <Sparkles className="w-4 h-4" />
                AI Concierge
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="ghost" size="sm" className="rounded-full px-4">
                Log in
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="rounded-full px-5 shadow-md">
                Get started
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="md:hidden rounded-xl p-2 transition-colors hover:bg-secondary"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <div
          className={cn(
            "md:hidden overflow-hidden transition-all duration-300 ease-in-out",
            mobileMenuOpen
              ? "max-h-[calc(100vh-4rem)] overflow-y-auto pb-4"
              : "max-h-0",
          )}
        >
          <div className="flex flex-col gap-2 pt-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <hr className="my-2 border-border" />
            <div className="flex flex-col gap-2 px-4">
              <Link href="/login">
                <Button variant="outline" className="w-full rounded-full bg-transparent">
                  Log in
                </Button>
              </Link>
              <Link href="/signup">
                <Button className="w-full rounded-full">Get started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </header>
  )
}
