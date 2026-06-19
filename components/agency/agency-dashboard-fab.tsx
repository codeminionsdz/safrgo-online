"use client"

import Link from "next/link"
import { Plus } from "@/components/icons"
import { Button } from "@/components/ui/button"

interface AgencyDashboardFabProps {
  disabled?: boolean
}

export function AgencyDashboardFab({ disabled }: AgencyDashboardFabProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[calc(env(safe-area-inset-bottom,1rem)+0.75rem)] lg:hidden">
      <div className="w-full max-w-sm">
        {disabled ? (
          <Button
            className="w-full rounded-full py-4 text-base shadow-2xl shadow-slate-900/10"
            size="lg"
            variant="secondary"
            disabled
          >
            <Plus className="h-5 w-5" />
            تحقق من الاشتراك
          </Button>
        ) : (
          <Link href="/agency/offers/new" aria-label="إنشاء عرض جديد">
            <Button
              className="w-full rounded-full py-4 text-base shadow-2xl shadow-slate-900/10"
              size="lg"
              variant="default"
            >
              <Plus className="h-5 w-5" />
              إنشاء عرض جديد
            </Button>
          </Link>
        )}
      </div>
    </div>
  )
}
