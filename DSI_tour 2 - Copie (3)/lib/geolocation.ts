// Geolocation utilities for QR attendance system

export interface GeolocationResult {
  latitude: number
  longitude: number
  accuracy: number
  timestamp: number
}

export interface OfficeLocation {
  id: string
  name: string
  latitude: number
  longitude: number
  radius: number // in meters
}

// Default office locations for Madagascar public administration
export const officeLocations: OfficeLocation[] = [
  {
    id: "office-1",
    name: "Siège Principal - Antananarivo",
    latitude: -18.8792,
    longitude: 47.5079,
    radius: 100,
  },
  {
    id: "office-2",
    name: "Bureau Régional - Toamasina",
    latitude: -18.1443,
    longitude: 49.3958,
    radius: 100,
  },
]

export async function getCurrentPosition(): Promise<GeolocationResult> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by this browser"))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        })
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            reject(new Error("Location access denied. Please enable location services."))
            break
          case error.POSITION_UNAVAILABLE:
            reject(new Error("Location information unavailable."))
            break
          case error.TIMEOUT:
            reject(new Error("Location request timed out."))
            break
          default:
            reject(new Error("An unknown error occurred while getting location."))
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    )
  })
}

// Calculate distance between two points using Haversine formula
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3 // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180
  const φ2 = (lat2 * Math.PI) / 180
  const Δφ = ((lat2 - lat1) * Math.PI) / 180
  const Δλ = ((lon2 - lon1) * Math.PI) / 180

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return R * c // Distance in meters
}

export function isWithinGeofence(userLat: number, userLon: number, office: OfficeLocation): boolean {
  const distance = calculateDistance(userLat, userLon, office.latitude, office.longitude)
  return distance <= office.radius
}

export function findNearestOffice(
  userLat: number,
  userLon: number,
): { office: OfficeLocation; distance: number } | null {
  if (officeLocations.length === 0) return null

  let nearest = officeLocations[0]
  let minDistance = calculateDistance(userLat, userLon, nearest.latitude, nearest.longitude)

  for (const office of officeLocations.slice(1)) {
    const distance = calculateDistance(userLat, userLon, office.latitude, office.longitude)
    if (distance < minDistance) {
      minDistance = distance
      nearest = office
    }
  }

  return { office: nearest, distance: minDistance }
}

// Generate fixed office QR code token
export function generateOfficeQRToken(officeId: string, type: "entry" | "exit"): string {
  return `OFFICE:${officeId}:${type}:${Date.now()}`
}

// Parse office QR token
export function parseOfficeQRToken(token: string): {
  isOfficeQR: boolean
  officeId?: string
  type?: "entry" | "exit"
} {
  if (!token.startsWith("OFFICE:")) {
    return { isOfficeQR: false }
  }

  const parts = token.split(":")
  if (parts.length >= 3) {
    return {
      isOfficeQR: true,
      officeId: parts[1],
      type: parts[2] as "entry" | "exit",
    }
  }

  return { isOfficeQR: false }
}
