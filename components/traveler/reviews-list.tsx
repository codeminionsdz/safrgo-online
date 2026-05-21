"use client"

import Image from "next/image"
import { Star } from "@/components/icons"
import { Card, CardContent } from "@/components/ui/card"

interface ReviewItem {
  id: string
  authorName: string
  rating: number
  text: string
  photos?: string[]
  created_at: string
}

interface ReviewsListProps {
  reviews: ReviewItem[]
}

export function ReviewsList({ reviews }: ReviewsListProps) {
  if (!reviews || reviews.length === 0) {
    return (
      <Card className="border-0">
        <CardContent className="p-6 text-center text-muted-foreground">No reviews yet</CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {reviews.map((r) => (
        <Card key={r.id} className="border-0">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sm">{r.authorName[0]}</div>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="font-medium">{r.authorName}</div>
                    <div className="flex items-center gap-1 text-amber-400">
                      <Star className="w-4 h-4 fill-amber-400" />
                      <span className="font-semibold">{r.rating.toFixed(1)}</span>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</div>
                </div>
                <p className="text-sm text-muted-foreground mt-2">{r.text}</p>

                {r.photos && r.photos.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {r.photos.map((p, i) => (
                      <div key={i} className="relative w-full h-20 rounded-md overflow-hidden">
                        <Image src={p} alt="review photo" fill className="object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export default ReviewsList
