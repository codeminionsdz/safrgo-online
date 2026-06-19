"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Upload, X, Plus, BadgeCheck, Loader2 } from "@/components/icons"
import { updateAgencyProfile } from "@/lib/actions/agencies"
import type { Agency } from "@/lib/database.types"
import { QRCodeCard } from "./qr-code-card"
import { ImageUpload, type UploadedImageAsset } from "@/components/media/image-upload"
import { calculateAgencyTrustSignals } from "@/lib/marketplace"
import { Progress } from "@/components/ui/progress"

const LocationPicker = dynamic(
  () => import("./location-picker").then((module) => module.LocationPicker),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[400px] items-center justify-center rounded-2xl border border-dashed border-border bg-muted/40">
        <div className="text-center">
          <div className="mx-auto mb-3 h-10 w-10 animate-pulse rounded-full bg-primary/10" />
          <p className="text-sm text-muted-foreground">Loading premium map editor...</p>
        </div>
      </div>
    ),
  },
)

interface AgencyProfileEditorProps {
  agency: Agency
}

export function AgencyProfileEditor({ agency }: AgencyProfileEditorProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const trust = calculateAgencyTrustSignals(agency)
  const [formData, setFormData] = useState({
    name: agency.name,
    description: agency.description || "",
    location: agency.location || "",
    latitude: agency.latitude || null,
    longitude: agency.longitude || null,
    specialties: agency.specialties || [],
    phone: agency.phone || "",
    email: agency.email || "",
    website: agency.website || "",
  })
  const [newSpecialty, setNewSpecialty] = useState("")
  const [logo, setLogo] = useState<UploadedImageAsset[]>(
    agency.logo
      ? [
          {
            url: agency.logo,
            key: agency.logo_key || `existing-logo-${agency.id}`,
            bucket: agency.logo_bucket || "existing",
            metadata: (agency.logo_metadata as UploadedImageAsset["metadata"] | null) || {
              originalName: "logo",
              mimeType: "image/jpeg",
              size: 0,
            },
          },
        ]
      : [],
  )
  const [cover, setCover] = useState<UploadedImageAsset[]>(
    agency.cover_image
      ? [
          {
            url: agency.cover_image,
            key: agency.cover_image_key || `existing-cover-${agency.id}`,
            bucket: agency.cover_image_bucket || "existing",
            metadata: (agency.cover_image_metadata as UploadedImageAsset["metadata"] | null) || {
              originalName: "cover",
              mimeType: "image/jpeg",
              size: 0,
            },
          },
        ]
      : [],
  )

  const handleLocationChange = (lat: number, lng: number) => {
    setFormData({ ...formData, latitude: lat, longitude: lng })
  }

  const handleAddSpecialty = () => {
    if (newSpecialty && !formData.specialties.includes(newSpecialty)) {
      setFormData({ ...formData, specialties: [...formData.specialties, newSpecialty] })
      setNewSpecialty("")
    }
  }

  const handleRemoveSpecialty = (specialty: string) => {
    setFormData({ ...formData, specialties: formData.specialties.filter((item) => item !== specialty) })
  }

  const handleSubmit = async () => {
    setIsLoading(true)

    const logoAsset = logo[0]
    const coverAsset = cover[0]

    const result = await updateAgencyProfile(agency.id, {
      ...formData,
      logo: logoAsset?.url || agency.logo,
      cover_image: coverAsset?.url || agency.cover_image,
      logoKey: logoAsset && logoAsset.bucket !== "existing" ? logoAsset.key : undefined,
      coverImageKey: coverAsset && coverAsset.bucket !== "existing" ? coverAsset.key : undefined,
      logoBucket: logoAsset && logoAsset.bucket !== "existing" ? logoAsset.bucket : undefined,
      coverImageBucket: coverAsset && coverAsset.bucket !== "existing" ? coverAsset.bucket : undefined,
      logoMetadata: logoAsset && logoAsset.bucket !== "existing" ? logoAsset.metadata : undefined,
      coverImageMetadata: coverAsset && coverAsset.bucket !== "existing" ? coverAsset.metadata : undefined,
    })

    setIsLoading(false)

    if (result.success) {
      router.refresh()
      return
    }

    alert(result.error || "Failed to update agency profile")
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6 lg:p-8">
      <div className="rounded-3xl border border-border/60 bg-card/70 p-6 shadow-sm backdrop-blur">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="mb-2 text-2xl font-semibold sm:text-3xl">Agency profile</h1>
            <p className="max-w-2xl text-muted-foreground">
              Control how your agency appears to travelers with a polished, conversion-ready profile.
            </p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-background/80 px-4 py-3">
            <div className="flex items-center justify-between gap-6">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Profile strength</p>
                <p className="text-2xl font-semibold text-foreground">{trust.profileCompletion}%</p>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Trust score</p>
                <p className="text-2xl font-semibold text-foreground">{trust.trustScore}</p>
              </div>
            </div>
            <Progress value={trust.profileCompletion} className="mt-3 h-2" />
          </div>
        </div>
      </div>

      <Card className="border-0">
        <CardHeader>
          <CardTitle>Cover image</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ImageUpload
            value={cover}
            onChange={setCover}
            purpose="agency-cover"
            multiple={false}
            maxFiles={1}
            label="Upload cover image"
            hint="Recommended: wide landscape image. We optimize the delivery automatically."
          />
        </CardContent>
      </Card>

      <Card className="border-0">
        <CardHeader>
          <CardTitle>Logo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-6">
            <div className="relative h-24 w-24 overflow-hidden rounded-xl bg-secondary">
              <Image
                src={logo[0]?.thumbnailUrl || logo[0]?.url || agency.logo || "/placeholder.svg?height=100&width=100&query=travel agency logo"}
                alt={agency.name}
                fill
                className="object-cover"
              />
            </div>
            <div className="flex-1">
              <ImageUpload
                value={logo}
                onChange={setLogo}
                purpose="agency-logo"
                multiple={false}
                maxFiles={1}
                label="Upload logo"
                hint="Square format works best for branding."
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0">
        <CardHeader>
          <CardTitle>Basic information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Agency name</Label>
            <div className="flex items-center gap-2">
              <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              {agency.verified && (
                <Badge variant="secondary" className="flex-shrink-0 gap-1">
                  <BadgeCheck className="h-3 w-3" />
                  Verified
                </Badge>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="City, country"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="resize-none"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-0">
        <CardHeader>
          <CardTitle>Contact information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="website">Website</Label>
            <Input id="website" value={formData.website} onChange={(e) => setFormData({ ...formData, website: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      <Card className="border-0">
        <CardHeader>
          <CardTitle>Specialties</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap gap-2">
            {formData.specialties.map((specialty) => (
              <Badge key={specialty} variant="secondary" className="gap-1 pr-1">
                {specialty}
                <button type="button" onClick={() => handleRemoveSpecialty(specialty)} className="rounded-full p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Add a specialty"
              value={newSpecialty}
              onChange={(e) => setNewSpecialty(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddSpecialty())}
            />
            <Button type="button" variant="outline" onClick={handleAddSpecialty} className="bg-transparent">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0">
        <CardHeader>
          <CardTitle>Map location</CardTitle>
          <p className="mt-2 text-sm text-muted-foreground">Pin your office so travelers can find you easily.</p>
        </CardHeader>
        <CardContent>
          <LocationPicker initialLat={formData.latitude} initialLng={formData.longitude} onLocationChange={handleLocationChange} />
        </CardContent>
      </Card>

      <QRCodeCard agencySlug={agency.slug} agencyName={agency.name} />

      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" className="bg-transparent">
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save changes"
          )}
        </Button>
      </div>
    </div>
  )
}
