"use client"

import { useMemo, useState, useTransition } from "react"
import Image from "next/image"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { ImageUpload, type UploadedImageAsset } from "@/components/media/image-upload"
import { BadgeCheck, BookOpen, CheckCircle, Compass, DollarSign, Heart, Home, MapPin, Sparkles } from "@/components/icons"
import { cn } from "@/lib/utils"

interface ProfileSurfaceProps {
  initialProfile: {
    id: string
    name: string
    email: string
    avatar?: string | null
    role: string
    bio?: string | null
    location?: string | null
    favorite_destinations?: string[] | null
    travel_history?: string[] | null
    badges?: string[] | null
    student_status?: "none" | "pending" | "verified" | "rejected" | null
    student_document_url?: string | null
  }
  initialSavedOffers: Array<{
    id: string
    title: string
    destination: string
    country: string
    price: number
    currency: string
    agency: { name: string; slug: string; logo: string | null }
    image: string | null
  }>
  initialFollowedAgencies: Array<{ id: string; name: string; location: string | null; logo: string | null; verified: boolean }>
}

function getCompletionScore(profile: {
  name: string
  avatar?: string | null
  bio?: string | null
  location?: string | null
  favorite_destinations?: string[] | null
  travel_history?: string[] | null
}) {
  const items = [
    Boolean(profile.name?.trim()),
    Boolean(profile.avatar),
    Boolean(profile.bio?.trim()),
    Boolean(profile.location?.trim()),
    Boolean(profile.favorite_destinations?.length),
    Boolean(profile.travel_history?.length),
  ]
  const score = Math.round((items.filter(Boolean).length / items.length) * 100)
  return score
}

function joinList(values?: string[] | null) {
  return values?.filter(Boolean).join(" · ") || "---"
}

export function TravelerProfileSurface({ initialProfile, initialSavedOffers, initialFollowedAgencies }: ProfileSurfaceProps) {
  const [profile, setProfile] = useState(initialProfile)
  const [name, setName] = useState(initialProfile.name)
  const [bio, setBio] = useState(initialProfile.bio || "")
  const [location, setLocation] = useState(initialProfile.location || "")
  const [favoriteDestinations, setFavoriteDestinations] = useState(initialProfile.favorite_destinations || [])
  const [travelHistory, setTravelHistory] = useState(initialProfile.travel_history || [])
  const [avatarAssets, setAvatarAssets] = useState<UploadedImageAsset[]>([])
  const [studentProof, setStudentProof] = useState<UploadedImageAsset[]>([])
  const [studentStatus, setStudentStatus] = useState(profile.student_status || "none")
  const [saving, setSaving] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [favoriteInput, setFavoriteInput] = useState("")
  const [historyInput, setHistoryInput] = useState("")

  const avatarUrl = avatarAssets[0]?.url || profile.avatar || "/placeholder.svg?height=160&width=160&query=traveler%20avatar"
  const completion = useMemo(() => getCompletionScore({ name, avatar: avatarUrl, bio, location, favorite_destinations: favoriteDestinations, travel_history: travelHistory }), [name, avatarUrl, bio, location, favoriteDestinations, travelHistory])
  const savedCount = initialSavedOffers.length
  const followedCount = initialFollowedAgencies.length
  const favoritesCount = favoriteDestinations.length
  const historyCount = travelHistory.length
  const studentBadge = studentStatus === "verified"

  const profileRewards = useMemo(
    () => [
      {
        label: "Premium traveler",
        description: "Personalized offers and trusted agency matches.",
        icon: Sparkles,
      },
      {
        label: "Saved trips",
        description: `${savedCount} offers saved for later.`,
        icon: Heart,
      },
      {
        label: "Profile strength",
        description: `${completion}% complete.`,
        icon: DollarSign,
      },
    ],
    [savedCount, completion],
  )

  const handleAddFavorite = () => {
    const trimmed = favoriteInput.trim()
    if (!trimmed) return
    if (!favoriteDestinations.includes(trimmed)) {
      setFavoriteDestinations((current) => [...current, trimmed])
    }
    setFavoriteInput("")
  }

  const handleAddHistory = () => {
    const trimmed = historyInput.trim()
    if (!trimmed) return
    if (!travelHistory.includes(trimmed)) {
      setTravelHistory((current) => [...current, trimmed])
    }
    setHistoryInput("")
  }

  const handleSaveProfile = async () => {
    setSaving(true)

    const payload = {
      name,
      bio,
      location,
      favorite_destinations: favoriteDestinations,
      travel_history: travelHistory,
      avatar: avatarUrl,
      student_document_url: studentProof[0]?.url,
      student_status: studentProof.length > 0 && studentStatus === "none" ? "pending" : studentStatus,
    }

    try {
      const response = await fetch("/api/profile/update", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await response.json().catch(() => ({ error: "Unable to parse server response." }))

      if (!response.ok) {
        console.error("Profile update response error:", response.status, JSON.stringify(data))
        toast.error(data.error || "Unable to save profile. Please try again.")
        return
      }

      setProfile((prev) => ({
        ...prev,
        name,
        bio,
        location,
        favorite_destinations: favoriteDestinations,
        travel_history: travelHistory,
        avatar: avatarUrl,
        student_status: payload.student_status as typeof studentStatus,
        student_document_url: payload.student_document_url || prev.student_document_url,
      }))
      setStudentStatus(payload.student_status as typeof studentStatus)
      toast.success("Profile updated successfully.")
    } catch (error) {
      toast.error("An unexpected error occurred. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="overflow-hidden border-slate-200/80 bg-white shadow-[0_28px_80px_rgba(15,23,42,0.08)]">
          <CardHeader className="space-y-4 border-b border-slate-100 bg-slate-50/80 p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="rounded-full bg-emerald-50 text-emerald-700">Traveler profile</Badge>
                  {studentStatus === "verified" ? (
                    <Badge className="rounded-full bg-blue-50 text-blue-700">Student verified</Badge>
                  ) : studentStatus === "pending" ? (
                    <Badge className="rounded-full bg-amber-50 text-amber-700">Student verification pending</Badge>
                  ) : null}
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative h-24 w-24 overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-100">
                    <Image src={avatarUrl} alt={name} fill className="object-cover" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-semibold tracking-tight text-foreground">{name}</h1>
                    <p className="text-sm text-slate-500">{bio || "Traveler profile with premium recommendations and saved discoverables."}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1">{location || "Algiers, Algeria"}</span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1">{Math.max(savedCount, 0)} saved trips</span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1">{followedCount} trusted agencies</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-3 text-right">
                <p className="text-sm text-slate-500">Profile completion</p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-4 text-sm font-medium text-slate-700">
                    <span>{completion}% complete</span>
                    <span>{favoritesCount + historyCount} highlights</span>
                  </div>
                  <Progress value={completion} className="h-3 rounded-full bg-slate-100" />
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 p-6">
            <div className="grid gap-4 md:grid-cols-2">
              {profileRewards.map((reward) => {
                const Icon = reward.icon
                return (
                  <div key={reward.label} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{reward.label}</p>
                        <p className="text-sm text-slate-500">{reward.description}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
              <Card className="border-slate-200 bg-white shadow-none">
                <CardHeader className="space-y-2 border-b border-slate-100 bg-slate-50/80 p-4">
                  <CardTitle className="text-base">Essentials</CardTitle>
                  <CardDescription>Update your travel identity, location, bio, and top destinations.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 p-4">
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Full name</Label>
                      <Input id="name" value={name} onChange={(event) => setName(event.target.value)} />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="location">City or current location</Label>
                      <Input id="location" value={location} onChange={(event) => setLocation(event.target.value)} />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="bio">About you</Label>
                      <Textarea id="bio" value={bio} onChange={(event) => setBio(event.target.value)} className="min-h-[140px]" />
                    </div>
                  </div>

                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <Label>Avatar</Label>
                      <ImageUpload
                        value={avatarAssets}
                        onChange={(assets) => {
                          setAvatarAssets(assets)
                          if (assets[0]) {
                            setProfile((current) => ({ ...current, avatar: assets[0].url }))
                          }
                        }}
                        purpose="profile-avatar"
                        maxFiles={1}
                        label="Upload your profile image"
                        hint="A warm, professional avatar helps agencies recognize you."
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>Favorite destinations</Label>
                      <div className="flex flex-wrap items-center gap-2">
                        {favoriteDestinations.map((destination) => (
                          <Badge key={destination} className="rounded-full bg-slate-100 text-slate-700">
                            {destination}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Add a place you love"
                          value={favoriteInput}
                          onChange={(event) => setFavoriteInput(event.target.value)}
                        />
                        <Button variant="secondary" type="button" onClick={handleAddFavorite}>
                          Add
                        </Button>
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label>Travel history</Label>
                      <div className="flex flex-wrap items-center gap-2">
                        {travelHistory.map((item) => (
                          <Badge key={item} className="rounded-full bg-slate-100 text-slate-700">
                            {item}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Last meaningful trip"
                          value={historyInput}
                          onChange={(event) => setHistoryInput(event.target.value)}
                        />
                        <Button variant="secondary" type="button" onClick={handleAddHistory}>
                          Add
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/80 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm text-slate-500">
                    Complete your profile to unlock the best local offers, smarter recommendations, and a more personal concierge experience.
                  </div>
                  <Button className="rounded-full px-6" onClick={handleSaveProfile} disabled={saving || isPending}>
                    {saving || isPending ? "Saving profile..." : "Save profile"}
                  </Button>
                </CardFooter>
              </Card>

              <Card className="border-slate-200 bg-white shadow-none">
                <CardHeader className="space-y-2 border-b border-slate-100 bg-slate-50/80 p-4">
                  <CardTitle className="text-base">Student light system</CardTitle>
                  <CardDescription>
                    Upload your student proof to get student badge eligibility and personalized travel tags.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 p-4">
                  <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 rounded-2xl bg-blue-50 p-3 text-blue-700">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{studentBadge ? "Verified student" : studentStatus === "pending" ? "Verification in progress" : "Student verification"}</p>
                        <p className="text-sm text-slate-600">
                          {studentBadge
                            ? "Your student badge is active. Eligible offers will be highlighted."
                            : studentStatus === "pending"
                            ? "Thanks! Your student proof is under review."
                            : "Upload a student ID or enrollment letter to receive student benefits."}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4">
                      <ImageUpload
                        value={studentProof}
                        onChange={(assets) => setStudentProof(assets)}
                        purpose="profile-document"
                        maxFiles={1}
                        label="Upload student proof"
                        hint="Image or PDF-style photo of your student card."
                      />
                    </div>
                  </div>
                  <div className="grid gap-3">
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                      <div className="flex items-center gap-2 font-semibold text-slate-900 mb-2">What you get</div>
                      <ul className="space-y-2">
                        <li className="flex items-start gap-2">
                          <CheckCircle className="mt-1 h-4 w-4 text-emerald-500" />
                          <span>Student badge support in your profile.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="mt-1 h-4 w-4 text-emerald-500" />
                          <span>Discount-ready offers and agency trust signals.</span>
                        </li>
                      </ul>
                    </div>
                    <Button variant="secondary" className="rounded-full px-6" onClick={handleSaveProfile} disabled={saving || isPending}>
                      {studentStatus === "verified" ? "Refresh student status" : "Submit student proof"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-slate-200 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.08)]">
            <CardHeader className="space-y-3 border-b border-slate-100 bg-slate-50/80 p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-base">Traveler profile</CardTitle>
                  <CardDescription>Your premium travel summary and saved journeys.</CardDescription>
                </div>
                <Badge className="rounded-full bg-slate-100 text-slate-700">Life of the trip</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-5 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Favorites</p>
                  <p className="mt-3 text-lg font-semibold text-slate-900">{joinList(favoriteDestinations) ?? "No favorites yet"}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Trip memories</p>
                  <p className="mt-3 text-lg font-semibold text-slate-900">{historyCount ? `${historyCount} memorable trips` : "Start adding memories"}</p>
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Saved offers</p>
                    <p className="text-sm text-slate-500">Your premium shortlist for later.</p>
                  </div>
                  <span className="text-xs text-slate-500">{savedCount} saved</span>
                </div>
                {initialSavedOffers.length > 0 ? (
                  <div className="mt-4 grid gap-3">
                    {initialSavedOffers.slice(0, 3).map((offer) => (
                      <a key={offer.id} href={`/offers/${offer.id}`} className="group flex items-center gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:border-slate-300">
                        <div className="relative h-20 w-24 overflow-hidden rounded-3xl bg-slate-200">
                          <Image src={offer.image || "/placeholder.svg?height=120&width=160&query=travel"} alt={offer.title} fill className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-slate-900 line-clamp-2">{offer.title}</p>
                          <p className="text-sm text-slate-500">{offer.destination}, {offer.country}</p>
                          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                            <MapPin className="h-3.5 w-3.5" />
                            <span>{offer.agency.name}</span>
                          </div>
                        </div>
                        <div className="text-right text-sm font-semibold text-slate-900">{offer.currency} {offer.price}</div>
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 rounded-3xl bg-slate-50 p-5 text-center text-sm text-slate-500">
                    No saved offers yet. Tap save on a trip to build your collection.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[2rem] border border-slate-200 bg-slate-50 p-5 shadow-none">
            <CardHeader className="space-y-2">
              <CardTitle className="text-base">Traveler badges</CardTitle>
              <CardDescription>Badges help agencies trust your profile and make your profile feel alive.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                      <Home className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">Profile presence</p>
                      <p className="text-sm text-slate-500">Complete bio, avatar, and travel preferences for a warm traveler identity.</p>
                    </div>
                  </div>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                      <BadgeCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">Student badge</p>
                      <p className="text-sm text-slate-500">{studentBadge ? "Active student badge" : "Submit verification to unlock discounts."}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                    <Compass className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">Local favorites</p>
                    <p className="text-sm text-slate-500">Your saved and favorite destinations build your personal travel signature.</p>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex items-center justify-between gap-3 text-sm text-slate-500">
              <div>
                <span className="font-semibold text-slate-900">Badge status:</span> {studentBadge ? "Verified" : studentStatus === "pending" ? "Pending" : "Not verified"}
              </div>
              <Button variant="ghost" className="rounded-full px-4" onClick={handleSaveProfile} disabled={saving || isPending}>
                Refresh profile
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
