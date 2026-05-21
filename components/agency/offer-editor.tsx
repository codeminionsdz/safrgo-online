"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Upload, X, Plus, Loader2, ArrowLeft, AlertCircle, BadgeCheck } from "@/components/icons"
import { createOffer, updateOffer } from "@/lib/actions/offers"
import Link from "next/link"
import type { Agency, Offer } from "@/lib/database.types"
import { ImageUpload, type UploadedImageAsset } from "@/components/media/image-upload"

interface OfferEditorProps {
  agency: Agency & { subscription_plans?: { name: string } | null }
  offer?: Offer
}

const categories = [
  { value: "beach", label: "Beach" },
  { value: "mountain", label: "Mountain" },
  { value: "city", label: "City" },
  { value: "adventure", label: "Adventure" },
  { value: "cultural", label: "Cultural" },
  { value: "religious", label: "Religious" },
  { value: "honeymoon", label: "Honeymoon" },
  { value: "family", label: "Family" },
]

export function OfferEditor({ agency, offer }: OfferEditorProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    offerType: (offer?.offer_type as "travel" | "umrah" | "hajj") || "travel",
    title: offer?.title || "",
    description: offer?.description || "",
    destination: offer?.destination || "",
    country: offer?.country || "",
    duration: offer?.duration || "",
    price: offer?.price?.toString() || "",
    category: offer?.category || "",
    includes: offer?.included || [],
    excludes: offer?.not_included || [],
    itinerary: [] as string[],
    season: offer?.season || "",
    accommodationDetails: offer?.accommodation_details || "",
    transportDetails: offer?.transport_details || "",
    religiousProgram: offer?.religious_program || [],
  })
  const [newInclude, setNewInclude] = useState("")
  const [newExclude, setNewExclude] = useState("")
  const [newReligiousActivity, setNewReligiousActivity] = useState("")
  const [images, setImages] = useState<UploadedImageAsset[]>(
    offer?.images?.map((url, index) => ({
      url,
      key: `existing-${index}`,
      bucket: "existing",
      metadata: { originalName: `image-${index + 1}`, mimeType: "image/jpeg", size: 0 },
    })) || [],
  )

  const handleAddInclude = () => {
    if (newInclude && !formData.includes.includes(newInclude)) {
      setFormData({ ...formData, includes: [...formData.includes, newInclude] })
      setNewInclude("")
    }
  }

  const handleAddExclude = () => {
    if (newExclude && !formData.excludes.includes(newExclude)) {
      setFormData({ ...formData, excludes: [...formData.excludes, newExclude] })
      setNewExclude("")
    }
  }

  const handleAddReligiousActivity = () => {
    if (newReligiousActivity && !formData.religiousProgram.includes(newReligiousActivity)) {
      setFormData({
        ...formData,
        religiousProgram: [...formData.religiousProgram, newReligiousActivity],
      })
      setNewReligiousActivity("")
    }
  }

  const submit = async (status: "draft" | "pending") => {
    setIsLoading(true)

    const payload = new FormData()
    payload.set("offerType", formData.offerType)
    payload.set("title", formData.title)
    payload.set("description", formData.description)
    payload.set("destination", formData.destination)
    payload.set("country", formData.country)
    payload.set("duration", formData.duration)
    payload.set("price", formData.price)
    payload.set("category", formData.category)
    payload.set("included", JSON.stringify(formData.includes))
    payload.set("notIncluded", JSON.stringify(formData.excludes))
    payload.set("images", JSON.stringify(images.map((asset) => asset.url)))
    payload.set("imageAssets", JSON.stringify(images))
    payload.set("status", status)
    payload.set("agencyId", agency.id)

    if (formData.offerType !== "travel") {
      payload.set("season", formData.season)
      payload.set("accommodationDetails", formData.accommodationDetails)
      payload.set("transportDetails", formData.transportDetails)
      payload.set("religiousProgram", JSON.stringify(formData.religiousProgram))
    }

    const result = offer ? await updateOffer(offer.id, payload) : await createOffer(payload)
    setIsLoading(false)

    if (result.success) {
      router.push("/agency/offers")
      router.refresh()
      return
    }

    alert(result.error || "Failed to save offer")
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6 lg:p-8">
      <div className="flex items-center gap-4">
        <Link href="/agency/offers">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{offer ? "Edit offer" : "Create new offer"}</h1>
          <p className="text-muted-foreground">Build a premium listing with direct device uploads.</p>
        </div>
      </div>

      <Card className="border-0">
        <CardHeader>
          <CardTitle>Images</CardTitle>
        </CardHeader>
        <CardContent>
          <ImageUpload
            value={images}
            onChange={setImages}
            purpose="offer"
            multiple
            maxFiles={10}
            label="Upload gallery images"
            hint="We compress and prepare responsive image variants automatically."
          />
        </CardContent>
      </Card>

      <Card className="border-0">
        <CardHeader>
          <CardTitle>Offer details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="offerType">Offer type *</Label>
            <Select value={formData.offerType} onValueChange={(value: "travel" | "umrah" | "hajj") => setFormData({ ...formData, offerType: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select offer type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="travel">Travel</SelectItem>
                <SelectItem value="umrah" disabled={!agency.verified}>
                  Umrah {!agency.verified && "(verified agencies only)"}
                </SelectItem>
                <SelectItem value="hajj" disabled={!agency.verified}>
                  Hajj {!agency.verified && "(verified agencies only)"}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.offerType !== "travel" && (
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
              <div className="flex gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 text-primary" />
                <p className="text-sm text-muted-foreground">
                  Umrah and Hajj offers require accurate, high-trust information.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="destination">Destination *</Label>
              <Input id="destination" value={formData.destination} onChange={(e) => setFormData({ ...formData, destination: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">Country *</Label>
              <Input id="country" value={formData.country} onChange={(e) => setFormData({ ...formData, country: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration">Duration *</Label>
              <Input id="duration" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="price">Price *</Label>
              <Input id="price" type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={5} />
          </div>
        </CardContent>
      </Card>

      {formData.offerType !== "travel" && (
        <Card className="border-0 border-l-4 border-l-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BadgeCheck className="h-5 w-5 text-primary" />
              Religious program
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="season">Season / Period *</Label>
              <Input id="season" value={formData.season} onChange={(e) => setFormData({ ...formData, season: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="accommodationDetails">Accommodation details *</Label>
              <Textarea id="accommodationDetails" value={formData.accommodationDetails} onChange={(e) => setFormData({ ...formData, accommodationDetails: e.target.value })} rows={4} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="transportDetails">Transport details *</Label>
              <Textarea id="transportDetails" value={formData.transportDetails} onChange={(e) => setFormData({ ...formData, transportDetails: e.target.value })} rows={4} />
            </div>
            <div className="space-y-2">
              <Label>Religious activities</Label>
              <div className="mb-3 flex flex-wrap gap-2">
                {formData.religiousProgram.map((item) => (
                  <Badge key={item} variant="secondary" className="gap-1 pr-1">
                    {item}
                    <button type="button" onClick={() => setFormData({ ...formData, religiousProgram: formData.religiousProgram.filter((current) => current !== item) })} className="rounded-full p-0.5">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add activity"
                  value={newReligiousActivity}
                  onChange={(e) => setNewReligiousActivity(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddReligiousActivity())}
                />
                <Button type="button" variant="outline" onClick={handleAddReligiousActivity} className="bg-transparent">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-0">
        <CardHeader>
          <CardTitle>Includes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap gap-2">
            {formData.includes.map((item) => (
              <Badge key={item} variant="secondary" className="gap-1 pr-1">
                {item}
                <button type="button" onClick={() => setFormData({ ...formData, includes: formData.includes.filter((current) => current !== item) })} className="rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Add included item"
              value={newInclude}
              onChange={(e) => setNewInclude(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddInclude())}
            />
            <Button type="button" variant="outline" onClick={handleAddInclude} className="bg-transparent">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0">
        <CardHeader>
          <CardTitle>Excludes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap gap-2">
            {formData.excludes.map((item) => (
              <Badge key={item} variant="outline" className="gap-1 pr-1">
                {item}
                <button type="button" onClick={() => setFormData({ ...formData, excludes: formData.excludes.filter((current) => current !== item) })} className="rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Add excluded item"
              value={newExclude}
              onChange={(e) => setNewExclude(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddExclude())}
            />
            <Button type="button" variant="outline" onClick={handleAddExclude} className="bg-transparent">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" className="bg-transparent" onClick={() => submit("draft")} disabled={isLoading}>
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Save draft
        </Button>
        <Button type="button" onClick={() => submit("pending")} disabled={isLoading}>
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Send for review
        </Button>
      </div>
    </div>
  )
}
