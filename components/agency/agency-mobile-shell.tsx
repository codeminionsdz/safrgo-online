"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Menu,
  Bell,
  Home,
  Package,
  MessageCircle,
  BarChart3,
  User,
  Settings,
  LogOut,
  QrCode,
  CreditCard,
  X,
} from "@/components/icons"
import { createClient } from "@/lib/supabase/client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
} from "@/components/ui/drawer"
import { cn } from "@/lib/utils"
import type { Agency, Profile } from "@/lib/database.types"

interface AgencyMobileShellProps {
  agency: Agency
  profile: Profile
  unreadCount: number
}

const navItems = [
  { href: "/agency", label: "لوحة التحكم", icon: Home },
  { href: "/agency/offers", label: "عروضي", icon: Package },
  { href: "/agency/messages", label: "الرسائل", icon: MessageCircle },
  { href: "/agency/analytics", label: "التحليلات", icon: BarChart3 },
  { href: "/agency/profile", label: "ملف الوكالة", icon: User },
  { href: "/agency/qr-code", label: "QR", icon: QrCode },
  { href: "/agency/subscription", label: "الاشتراك", icon: CreditCard },
]

export function AgencyMobileShell({ agency, profile, unreadCount }: AgencyMobileShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [open, setOpen] = React.useState(false)

  const handleSignOut = React.useCallback(async () => {
    await supabase.auth.signOut()
    router.push("/login")
  }, [router, supabase])

  const getActiveState = (href: string) => pathname === href

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <header
        className="sticky top-0 z-50 hidden lg:block"
        aria-hidden="true"
      />
      <header
        className="sticky top-0 z-50 lg:hidden border-b border-border/70 bg-white/80 backdrop-blur-xl shadow-sm"
        style={{ paddingTop: "env(safe-area-inset-top, 0.8rem)" }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/agency/profile" className="flex items-center gap-3 rounded-3xl border border-border/70 bg-white/90 px-3 py-2 shadow-sm transition hover:border-primary/70">
            <Avatar className="h-11 w-11 ring-1 ring-border/70">
              <AvatarImage src={agency.logo || ""} alt={agency.name} />
              <AvatarFallback>{agency.name?.charAt(0) || "S"}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{agency.name}</p>
              <p className="text-xs text-muted-foreground truncate">ملف الوكالة</p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-3xl border border-border/70 bg-white/90 text-foreground shadow-sm transition hover:border-primary/70"
              aria-label="الإشعارات"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-[1.2rem] items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
            <DrawerTrigger asChild>
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-3xl border border-border/70 bg-white/90 text-foreground shadow-sm transition hover:border-primary/70"
                aria-label="فتح القائمة"
              >
                <Menu className="h-5 w-5" />
              </button>
            </DrawerTrigger>
          </div>
        </div>
      </header>

      <DrawerContent
        data-vaul-drawer-direction="top"
        className="border-b border-border/80 bg-white/95 shadow-2xl backdrop-blur-2xl lg:hidden"
      >
        <div
          className="flex min-h-0 flex-col overflow-y-auto"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <DrawerHeader className="px-5 pt-5 pb-2">
            <div className="flex items-center justify-between gap-3">
              <div>
                <DrawerTitle className="text-lg">القائمة السريعة</DrawerTitle>
                <DrawerDescription>تصفح وكالتك بطابع فاخر وسلس</DrawerDescription>
              </div>
              <DrawerClose asChild>
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-3xl border border-border/70 bg-background text-foreground shadow-sm transition hover:bg-secondary/10"
                  aria-label="إغلاق القائمة"
                >
                  <X className="h-5 w-5" />
                </button>
              </DrawerClose>
            </div>
          </DrawerHeader>

          <div className="space-y-2 px-5 pb-4">
            <div className="rounded-[2rem] border border-border/70 bg-slate-50/80 p-4">
              <p className="text-sm font-medium text-foreground">مرحباً بك، {agency.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">تجربة مدیریت سفر فاخر.</p>
            </div>

            <nav className="space-y-2 py-2">
              {navItems.map((item) => {
                const Icon = item.icon
                const active = getActiveState(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-4 rounded-3xl px-4 py-4 transition",
                      active
                        ? "bg-primary text-primary-foreground shadow-lg"
                        : "border border-border/70 bg-white text-foreground hover:bg-secondary/80",
                    )}
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                )
              })}
            </nav>

            <div className="rounded-[2rem] border border-border/70 bg-white p-4 shadow-sm">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">الحساب</p>
              <div className="mt-3 grid gap-3">
                <Link
                  href="/agency/settings"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-3xl border border-border/70 bg-secondary/60 px-4 py-3 text-sm font-medium text-foreground transition hover:bg-secondary"
                >
                  <Settings className="h-5 w-5 text-foreground" />
                  الإعدادات
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex items-center gap-3 rounded-3xl border border-destructive/70 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive transition hover:bg-destructive/20"
                >
                  <LogOut className="h-5 w-5" />
                  تسجيل الخروج
                </button>
              </div>
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
