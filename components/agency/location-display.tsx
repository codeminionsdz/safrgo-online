"use client"

import { useEffect, useState } from "react"
import { MapPin } from "@/components/icons"

interface LocationDisplayProps {
  lat: number
  lng: number
  agencyName: string
  className?: string
}

export function LocationDisplay({ lat, lng, agencyName, className = "" }: LocationDisplayProps) {
  const [isClient, setIsClient] = useState(false)
  const [Map, setMap] = useState<any>(null)

  useEffect(() => {
    setIsClient(true)

    import("react-leaflet").then((module) => {
      setMap(module)
    })

    import("leaflet").then((L) => {
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      })
    })
  }, [])

  if (!isClient || !Map) {
    return (
      <div className={`flex h-[300px] w-full items-center justify-center rounded-lg bg-muted ${className}`}>
        <div className="flex flex-col items-center gap-2">
          <MapPin className="h-8 w-8 animate-pulse text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Loading map...</p>
        </div>
      </div>
    )
  }

  const { MapContainer, TileLayer, Marker, Popup } = Map

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="relative overflow-hidden rounded-lg border border-border shadow-md">
        <MapContainer
          center={[lat, lng]}
          zoom={15}
          style={{ height: "300px", width: "100%" }}
          scrollWheelZoom={false}
          dragging
          zoomControl
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[lat, lng]}>
            <Popup>
              <div className="text-center">
                <p className="text-sm font-semibold">{agencyName}</p>
                <p className="mt-1 text-xs text-muted-foreground">Office location</p>
              </div>
            </Popup>
          </Marker>
        </MapContainer>
      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <MapPin className="h-4 w-4" />
        <span>Actual office location</span>
      </div>
    </div>
  )
}

export function LocationNotSet({ className = "" }: { className?: string }) {
  return (
    <div className={`flex h-[300px] w-full items-center justify-center rounded-lg bg-muted ${className}`}>
      <div className="space-y-2 px-4 text-center">
        <MapPin className="mx-auto h-12 w-12 opacity-50 text-muted-foreground" />
        <p className="text-sm font-medium text-foreground">Location not set yet</p>
        <p className="text-xs text-muted-foreground">
          The agency has not pinned its office on the map yet.
        </p>
      </div>
    </div>
  )
}

