import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { getAgencyDashboardData } from "@/lib/actions/agencies"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, BarChart3, Eye, Heart, MessageCircle, Users } from "@/components/icons"

export const metadata: Metadata = {
  title: "التحليلات - SAFRGO الوكالة",
  description: "عرض تحليلات أداء الوكالة في SAFRGO",
}

export default async function AgencyAnalyticsPage() {
  const dashboardData = await getAgencyDashboardData()

  if (!dashboardData) {
    redirect("/agency")
  }

  const { agency, offers, stats } = dashboardData

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6 rounded-[2rem] border border-border/70 bg-white/95 p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">تحليلات الوكالة</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              راقب أداء عروضك ونشاط المستخدمين، واطلع على المقاييس الأساسية بسرعة.
            </p>
          </div>
          <Link href="/agency/offers" className="inline-flex items-center rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90">
            عرض العروض <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-0 bg-gradient-to-br from-slate-50 via-white to-slate-100 shadow-sm">
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center gap-3 text-primary">
              <Eye className="h-5 w-5" />
              <p className="text-sm font-medium text-muted-foreground">مشاهدات الملف</p>
            </div>
            <p className="text-3xl font-semibold text-foreground">{stats.totalViews.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">إجمالي مشاهدات العروض والملف خلال الفترة الحالية.</p>
          </CardContent>
        </Card>
        <Card className="border-0 bg-gradient-to-br from-slate-50 via-white to-slate-100 shadow-sm">
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center gap-3 text-rose-500">
              <Heart className="h-5 w-5" />
              <p className="text-sm font-medium text-muted-foreground">إجمالي الحفظ</p>
            </div>
            <p className="text-3xl font-semibold text-foreground">{stats.totalSaves.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">عدد حفظ الزوار للعروض المفضلة.</p>
          </CardContent>
        </Card>
        <Card className="border-0 bg-gradient-to-br from-slate-50 via-white to-slate-100 shadow-sm">
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center gap-3 text-blue-500">
              <MessageCircle className="h-5 w-5" />
              <p className="text-sm font-medium text-muted-foreground">الرسائل غير المقروءة</p>
            </div>
            <p className="text-3xl font-semibold text-foreground">{stats.unreadMessages.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">رسائل لم يتم الرد عليها بعد.</p>
          </CardContent>
        </Card>
        <Card className="border-0 bg-gradient-to-br from-slate-50 via-white to-slate-100 shadow-sm">
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center gap-3 text-emerald-500">
              <Users className="h-5 w-5" />
              <p className="text-sm font-medium text-muted-foreground">المتابعون</p>
            </div>
            <p className="text-3xl font-semibold text-foreground">{stats.followersCount.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">المتابعون الذين يهتمون بوكالتك.</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="border-0 shadow-sm">
          <CardHeader className="flex items-center justify-between px-5 py-4">
            <CardTitle className="text-base">أهم العروض</CardTitle>
            <Link href="/agency/offers" className="text-sm font-medium text-primary hover:text-primary/80">عرض الكل</Link>
          </CardHeader>
          <CardContent className="space-y-3 px-0 pb-4 pt-0">
            {offers.length > 0 ? (
              offers.map((offer, index) => (
                <div key={offer.id} className="flex items-center justify-between gap-4 border-t border-border/70 px-5 py-4 first:border-t-0">
                  <div>
                    <p className="font-medium text-foreground truncate">{offer.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">مشاهدات {offer.view_count || 0} | تقييم {offer.rating || "N/A"}</p>
                  </div>
                  <BarChart3 className="h-5 w-5 text-primary" />
                </div>
              ))
            ) : (
              <div className="px-5 py-8 text-center text-sm text-muted-foreground">
                لا توجد عروض كافية لعرض تحليلات الأداء.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader className="px-5 py-4">
            <CardTitle className="text-base">ملخص خطة الاشتراك</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-5 pb-5 pt-0">
            <p className="text-sm text-muted-foreground">باقة الاشتراك الحالية لزاوية الأداء والمزايا المتقدمة.</p>
            <div className="rounded-3xl bg-secondary/50 p-4">
              <p className="text-sm text-muted-foreground">عدد العروض المسموح بها</p>
              <p className="mt-1 text-xl font-semibold text-foreground">{stats.offersCount} / {agency.offer_limit || 0}</p>
            </div>
            <Link href="/agency/subscription">
              <Button className="w-full">تحسين الاشتراك</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
