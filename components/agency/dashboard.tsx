"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Eye,
  Heart,
  MessageCircle,
  Users,
  Package,
  ArrowRight,
  Plus,
  Star,
  DollarSign,
} from "@/components/icons"
import { formatDistanceToNow } from "date-fns"
import { ar } from "date-fns/locale"
import type { Agency, Offer, Message } from "@/lib/database.types"
import { AgencyDashboardFab } from "@/components/agency/agency-dashboard-fab"

interface AgencyDashboardProps {
  agency: Agency
  offers: Pick<Offer, "id" | "title" | "view_count" | "rating" | "active" | "created_at">[]
  stats: {
    totalViews: number
    totalSaves: number
    unreadMessages: number
    followersCount: number
    offersCount: number
    maxOffers: number
  }
  recentMessages: (Message & { sender: { full_name: string; avatar_url: string | null } | null })[]
}

export function AgencyDashboard({ agency, offers, stats, recentMessages }: AgencyDashboardProps) {
  const safeStats = {
    totalViews: stats?.totalViews || 0,
    totalSaves: stats?.totalSaves || 0,
    unreadMessages: stats?.unreadMessages || 0,
    followersCount: stats?.followersCount || 0,
    offersCount: stats?.offersCount || 0,
    maxOffers: stats?.maxOffers || 0,
  }

  const statItems = [
    { label: "مشاهدات الملف", value: safeStats.totalViews.toLocaleString(), icon: Eye },
    { label: "إجمالي الحفظ", value: safeStats.totalSaves.toLocaleString(), icon: Heart },
    {
      label: "الرسائل",
      value: safeStats.unreadMessages.toString(),
      icon: MessageCircle,
    },
    {
      label: "المتابعون",
      value: safeStats.followersCount.toLocaleString(),
      icon: Users,
    },
  ]

  const subscriptionPlanName =
    agency.subscription_plan === "starter"
      ? "المبتدئ"
      : agency.subscription_plan === "premium"
        ? "المميز"
        : agency.subscription_plan === "enterprise"
          ? "المؤسسي"
          : "بدون اشتراك"

  const subscriptionStatusText =
    agency.subscription_status === "active"
      ? "نشط"
      : agency.subscription_status === "pending"
        ? "في انتظار الموافقة"
        : agency.subscription_status === "rejected"
          ? "مرفوض"
          : "غير نشط"

  const canCreateOffers =
    agency.status === "active" && agency.subscription_status === "active" && safeStats.offersCount < safeStats.maxOffers

  return (
    <div className="pb-24 lg:pb-12">
      <div className="mx-auto max-w-6xl px-4 pb-4 sm:px-6 lg:px-8">
        <section className="rounded-[2rem] border border-border/70 bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 shadow-[0_24px_80px_-52px_rgba(15,23,42,0.16)] sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">لوحة وكالة</p>
              <h1 className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl">مرحباً بك، {agency.name}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                فرصة رائعة لإبراز عروضك بأناقة، وإدارة الأداء بسرعة وسلاسة.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                {subscriptionStatusText}
              </span>
              <span className="rounded-full bg-secondary/70 px-3 py-1 text-xs font-medium text-secondary-foreground">
                {subscriptionPlanName}
              </span>
            </div>
          </div>
        </section>

        <section className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {statItems.map((stat, index) => (
            <Card key={index} className="overflow-hidden border-0 bg-white/95 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="rounded-3xl bg-primary/10 p-3 text-primary">
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <p className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground">{stat.label}</p>
                </div>
                <p className="mt-4 text-2xl font-semibold text-foreground">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="mt-4 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <Card className="overflow-hidden border-0 bg-white/95 shadow-sm">
            <CardHeader className="flex items-center justify-between gap-3 px-4 py-4">
              <div>
                <CardTitle className="text-base font-semibold">أفضل عروضك</CardTitle>
                <p className="text-sm text-muted-foreground">أبرز العروض التي تجذب الزبائن الآن.</p>
              </div>
              <Link href="/agency/offers" className="text-sm font-medium text-primary transition hover:text-primary/80">
                عرض الكل
              </Link>
            </CardHeader>
            <CardContent className="space-y-3 px-0 pb-4 pt-0">
              {offers.length > 0 ? (
                offers.map((offer, index) => (
                  <div key={offer.id} className="flex items-center gap-4 rounded-3xl border border-border/70 bg-secondary/50 p-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-primary/10 text-primary text-sm font-semibold">
                      {index + 1}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">{offer.title}</p>
                      <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" />
                          {(offer.view_count || 0).toLocaleString()}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {offer.rating || "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="mx-auto mb-4 h-12 w-12 opacity-50" />
                  <p>لا توجد عروض بعد</p>
                  {canCreateOffers && (
                    <Link href="/agency/offers/new">
                      <Button variant="link" className="mt-2">
                        أنشئ عرضك الأول
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card className="overflow-hidden border-0 bg-white/95 shadow-sm">
              <CardHeader className="px-4 py-4">
                <CardTitle className="text-base font-semibold">حالة الاشتراك</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 px-4 pb-4 pt-0">
                <div className="rounded-3xl bg-secondary/50 p-4 text-sm text-muted-foreground">
                  <p>العروض المستخدمة</p>
                  <p className="mt-1 text-base font-semibold text-foreground">
                    {safeStats.offersCount} / {safeStats.maxOffers}
                  </p>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{
                      width: `${safeStats.maxOffers > 0 ? Math.min((safeStats.offersCount / safeStats.maxOffers) * 100, 100) : 0}%`,
                    }}
                  />
                </div>
                <Link href="/agency/subscription">
                  <Button variant="outline" size="sm" className="w-full bg-transparent">
                    إدارة الخطة
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="overflow-hidden border-0 bg-white/95 shadow-sm">
              <CardHeader className="px-4 py-4">
                <CardTitle className="text-base font-semibold">آخر الرسائل</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-4 pb-4 pt-0">
                {recentMessages.length > 0 ? (
                  recentMessages.map((message) => (
                    <div key={message.id} className="flex gap-3 rounded-3xl border border-border/70 bg-secondary/40 p-4">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={message.sender?.avatar_url || ""} />
                        <AvatarFallback>{message.sender?.full_name?.charAt(0) || "U"}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{message.sender?.full_name}</p>
                        <p className="mt-1 text-sm text-muted-foreground truncate">{message.content}</p>
                        <p className="mt-2 text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(message.created_at), { addSuffix: true, locale: ar })}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">لا توجد رسائل جديدة</p>
                )}
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mt-4 grid grid-cols-2 gap-3">
          {[
            { icon: Package, label: "إدارة العروض", href: "/agency/offers" },
            { icon: MessageCircle, label: "الرسائل", href: "/agency/messages" },
            { icon: Users, label: "الملف", href: "/agency/profile" },
            { icon: DollarSign, label: "الاشتراك", href: "/agency/subscription" },
          ].map((action, index) => (
            <Link key={index} href={action.href}>
              <Card className="overflow-hidden border-0 bg-white/95 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <CardContent className="p-4 text-center">
                  <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-secondary/60 text-muted-foreground">
                    <action.icon className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-medium text-foreground">{action.label}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </section>
      </div>

      <AgencyDashboardFab disabled={!canCreateOffers} />
    </div>
  )
}
