"use client"

import { useEffect, useState } from "react"
import { MapPin, Loader2, AlertCircle, Locate } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface LocationPickerProps {
  initialLat?: number | null
  initialLng?: number | null
  onLocationChange: (lat: number, lng: number) => void
  className?: string
}

export function LocationPicker({
  initialLat,
  initialLng,
  onLocationChange,
  className = "",
}: LocationPickerProps) {
  const [isClient, setIsClient] = useState(false)
  const [Map, setMap] = useState<any>(null)
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(
    initialLat && initialLng ? { lat: initialLat, lng: initialLng } : null,
  )
  const [isDetecting, setIsDetecting] = useState(false)
  const [isAutoDetected, setIsAutoDetected] = useState(false)
  const [mapInstance, setMapInstance] = useState<any>(null)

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

  const handleLocationSelect = (lat: number, lng: number, isAuto = false) => {
    setSelectedLocation({ lat, lng })
    onLocationChange(lat, lng)

    if (isAuto) {
      setIsAutoDetected(true)
      toast.success("Location detected", {
        description: "Please confirm or adjust the pin before saving.",
      })
    }
  }

  const handleAutoDetect = () => {
    if (!navigator.geolocation) {
      toast.error("Your browser does not support location detection", {
        description: "Use the map manually to set your office location.",
      })
      return
    }

    setIsDetecting(true)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords

        if (mapInstance) {
          mapInstance.setView([latitude, longitude], 16)
        }

        handleLocationSelect(latitude, longitude, true)
        setIsDetecting(false)
      },
      (error) => {
        setIsDetecting(false)

        let errorMessage = "Could not detect your location"
        let description = "Use the map manually to set your office location."

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location permission denied"
            description = "Allow location access in your browser settings."
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location unavailable"
            description = "Make sure location services are enabled on your device."
            break
          case error.TIMEOUT:
            errorMessage = "Location request timed out"
            description = "Try again or use the manual map picker."
            break
        }

        toast.error(errorMessage, { description })
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    )
  }

  if (!isClient || !Map) {
    return (
      <div className={`flex h-[400px] w-full items-center justify-center rounded-lg bg-muted ${className}`}>
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading map...</p>
        </div>
      </div>
    )
  }

  const { MapContainer, TileLayer, Marker, useMapEvents } = Map

  const defaultCenter: [number, number] = [36.7538, 3.0588]
  const center: [number, number] = selectedLocation ? [selectedLocation.lat, selectedLocation.lng] : defaultCenter

  function LocationMarker() {
    const map = useMapEvents({
      click(e: any) {
        handleLocationSelect(e.latlng.lat, e.latlng.lng)
        setIsAutoDetected(false)
      },
    })

    useEffect(() => {
      setMapInstance(map)
    }, [map])

    if (!selectedLocation) return null

    return (
      <Marker
        position={[selectedLocation.lat, selectedLocation.lng]}
        draggable
        eventHandlers={{
          dragend: (e: any) => {
            const marker = e.target
            const position = marker.getLatLng()
            handleLocationSelect(position.lat, position.lng)
            setIsAutoDetected(false)
          },
        }}
      />
    )
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={handleAutoDetect}
          disabled={isDetecting}
          className="flex-1 sm:flex-initial"
        >
          {isDetecting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Detecting location...
            </>
          ) : (
            <>
              <Locate className="mr-2 h-4 w-4" />
              Detect my location
            </>
          )}
        </Button>
        <div className="flex-1 text-xs text-muted-foreground">
          Or tap the map to set the location manually.
        </div>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950">
        <div className="flex gap-3">
          <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-400" />
          <div className="space-y-1">
            <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
              Pin your actual office location on the map
            </p>
            <p className="text-xs text-blue-700 dark:text-blue-300">
              Use auto-detect, tap the map, or drag the pin to set an exact location.
            </p>
          </div>
        </div>
      </div>

      {isAutoDetected && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
          <div className="flex gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-amber-900 dark:text-amber-100">Confirm the detected location</p>
              <p className="text-xs text-amber-700 dark:text-amber-300">
                The pin was placed automatically. Please review it before saving the profile.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="relative overflow-hidden rounded-lg border border-border shadow-md">
        <MapContainer
          center={center}
          zoom={selectedLocation ? 15 : 6}
          style={{ height: "400px", width: "100%" }}
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker />
        </MapContainer>
      </div>

      {selectedLocation && (
        <div className="rounded-lg bg-muted p-4">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 text-primary" />
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium text-foreground">Selected location</p>
              <div className="flex gap-4 font-mono text-xs text-muted-foreground">
                <div>
                  <span className="text-foreground">Latitude:</span> {selectedLocation.lat.toFixed(6)}
                </div>
                <div>
                  <span className="text-foreground">Longitude:</span> {selectedLocation.lng.toFixed(6)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {!selectedLocation && (
        <div className="py-3 text-center">
          <p className="text-sm text-muted-foreground">
            No location selected yet. Tap the map or use auto-detect to place the pin.
          </p>
        </div>
      )}
    </div>
  )
}

