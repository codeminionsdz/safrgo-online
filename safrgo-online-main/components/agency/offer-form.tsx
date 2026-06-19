"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, Plus, X } from "@/components/icons"
import { createOffer } from "@/lib/actions/offers"
import { ImageUpload, type UploadedImageAsset } from "@/components/media/image-upload"

interface OfferFormProps {
  agencyId: string
  initialData?: any
}

export function OfferForm({ agencyId, initialData }: OfferFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [highlights, setHighlights] = useState<string[]>(initialData?.highlights || [""])
  const [included, setIncluded] = useState<string[]>(initialData?.included || [""])
  const [notIncluded, setNotIncluded] = useState<string[]>(initialData?.not_included || [""])
  const [images, setImages] = useState<UploadedImageAsset[]>(
    initialData?.images?.map((url: string, index: number) => ({
      url,
      key: `existing-${index}`,
      bucket: "existing",
      metadata: { originalName: `image-${index + 1}`, mimeType: "image/jpeg", size: 0 },
    })) || [],
  )

  const addItem = (list: string[], setList: (items: string[]) => void) => {
    setList([...list, ""])
  }

  const updateItem = (list: string[], setList: (items: string[]) => void, index: number, value: string) => {
    const next = [...list]
    next[index] = value
    setList(next)
  }

  const removeItem = (list: string[], setList: (items: string[]) => void, index: number) => {
    setList(list.filter((_, current) => current !== index))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    formData.append("agencyId", agencyId)
    formData.append("highlights", JSON.stringify(highlights.filter((item) => item.trim())))
    formData.append("included", JSON.stringify(included.filter((item) => item.trim())))
    formData.append("notIncluded", JSON.stringify(notIncluded.filter((item) => item.trim())))
    formData.append("imageAssets", JSON.stringify(images))

    const result = await createOffer(formData)
    setIsLoading(false)

    if (result.error) {
      setError(result.error)
      return
    }

    router.push("/agency/offers")
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <div className="rounded-lg bg-destructive/10 p-4 text-destructive">{error}</div>}

      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="text-lg font-semibold">Basic information</h2>
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Offer title *</Label>
              <Input id="title" name="title" required defaultValue={initialData?.title} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="destination">Destination *</Label>
                <Input id="destination" name="destination" required defaultValue={initialData?.destination} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country *</Label>
                <Input id="country" name="country" required defaultValue={initialData?.country} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea id="description" name="description" required rows={5} defaultValue={initialData?.description} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <select
                id="category"
                name="category"
                required
                defaultValue={initialData?.category || ""}
                className="h-10 w-full rounded-md border border-input bg-background px-3"
              >
                <option value="">Select category</option>
                <option value="adventure">Adventure</option>
                <option value="beach">Beach</option>
                <option value="culture">Culture</option>
                <option value="family">Family</option>
                <option value="luxury">Luxury</option>
                <option value="nature">Nature</option>
                <option value="city">City</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="text-lg font-semibold">Pricing and duration</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="price">Price *</Label>
              <Input id="price" name="price" type="number" min="0" step="0.01" required defaultValue={initialData?.price} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="originalPrice">Original price</Label>
              <Input
                id="originalPrice"
                name="originalPrice"
                type="number"
                min="0"
                step="0.01"
                defaultValue={initialData?.original_price}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency *</Label>
              <select
                id="currency"
                name="currency"
                required
                defaultValue={initialData?.currency || "DZD"}
                className="h-10 w-full rounded-md border border-input bg-background px-3"
              >
                <option value="DZD">DZD</option>
                <option value="USD">USD</option>
                <option value="SAR">SAR</option>
                <option value="AED">AED</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration">Duration *</Label>
              <Input id="duration" name="duration" required defaultValue={initialData?.duration} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="departureDate">Departure date *</Label>
              <Input id="departureDate" name="departureDate" type="date" required defaultValue={initialData?.departure_date} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxGroupSize">Max group size</Label>
              <Input id="maxGroupSize" name="maxGroupSize" type="number" min="1" defaultValue={initialData?.max_group_size} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="text-lg font-semibold">Hero images</h2>
          <ImageUpload
            value={images}
            onChange={setImages}
            purpose="offer"
            multiple
            maxFiles={10}
            label="Upload offer images"
            hint="Direct device upload with automatic compression and thumbnails."
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Highlights</h2>
            <Button type="button" variant="outline" size="sm" onClick={() => addItem(highlights, setHighlights)}>
              <Plus className="mr-1 h-4 w-4" />
              Add
            </Button>
          </div>
          {highlights.map((highlight, index) => (
            <div key={index} className="flex gap-2">
              <Input value={highlight} onChange={(e) => updateItem(highlights, setHighlights, index, e.target.value)} />
              <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(highlights, setHighlights, index)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Included</h2>
            <Button type="button" variant="outline" size="sm" onClick={() => addItem(included, setIncluded)}>
              <Plus className="mr-1 h-4 w-4" />
              Add
            </Button>
          </div>
          {included.map((item, index) => (
            <div key={index} className="flex gap-2">
              <Input value={item} onChange={(e) => updateItem(included, setIncluded, index, e.target.value)} />
              <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(included, setIncluded, index)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Not included</h2>
            <Button type="button" variant="outline" size="sm" onClick={() => addItem(notIncluded, setNotIncluded)}>
              <Plus className="mr-1 h-4 w-4" />
              Add
            </Button>
          </div>
          {notIncluded.map((item, index) => (
            <div key={index} className="flex gap-2">
              <Input value={item} onChange={(e) => updateItem(notIncluded, setNotIncluded, index, e.target.value)} />
              <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(notIncluded, setNotIncluded, index)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Publish offer"
          )}
        </Button>
      </div>
    </form>
  )
}

