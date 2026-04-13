import { useEffect, useState, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// Custom icon for user location
const createCustomIcon = (color) => {
  return L.divIcon({
    className: 'custom-icon',
    html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 0 2px ${color};"></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10]
  })
}

const RouteRenderer = ({ routeCoordinates, showRoute, isNavigating }) => {
  const map = useMap()
  const polylineRef = useRef(null)

  useEffect(() => {
    if (showRoute && routeCoordinates && routeCoordinates.length > 0) {
      const latlngs = routeCoordinates.map(coord => [coord[0], coord[1]])
      const bounds = L.latLngBounds(latlngs)
      map.fitBounds(bounds, { padding: [50, 50] })
    }
  }, [routeCoordinates, showRoute, map])

  // Handle animated red broken line when navigating
  useEffect(() => {
    if (!isNavigating || !routeCoordinates || routeCoordinates.length === 0) {
      if (polylineRef.current) {
        map.removeLayer(polylineRef.current)
        polylineRef.current = null
      }
      return
    }

    // Create animated red broken line
    if (!polylineRef.current) {
      polylineRef.current = L.polyline(routeCoordinates, {
        color: '#dc2626',
        weight: 6,
        opacity: 0.9,
        dashArray: '20, 15',
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(map)
    } else {
      polylineRef.current.setLatLngs(routeCoordinates)
    }

    // Animate the dash offset by updating the SVG path style
    let dashOffset = 0
    const animateInterval = setInterval(() => {
      dashOffset = (dashOffset + 2) % 100
      if (polylineRef.current) {
        const path = polylineRef.current.getElement()
        if (path) {
          path.style.strokeDashoffset = `${dashOffset}px`
        }
      }
    }, 50)

    return () => {
      clearInterval(animateInterval)
      if (polylineRef.current) {
        map.removeLayer(polylineRef.current)
        polylineRef.current = null
      }
    }
  }, [isNavigating, routeCoordinates, map])

  if (!showRoute || !routeCoordinates || routeCoordinates.length === 0) return null

  // If navigating, the animated line is handled by useEffect above
  if (isNavigating) {
    return null // The line is added directly to map in useEffect
  }

  // Otherwise show normal blue route
  return (
    <Polyline 
      positions={routeCoordinates} 
      color="#3b82f6" 
      weight={5}
      opacity={0.8}
    />
  )
}

const NavigationControls = ({ latitude, longitude, address, onRouteChange, travelMode }) => {
  const [userLocation, setUserLocation] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchRoute = async (startLat, startLng, endLat, endLng, profile) => {
    try {
      setLoading(true)
      // Use OSRM API for routing (free, no API key required)
      const profileMap = {
        'driving': 'driving',
        'walking': 'foot'
      }
      const osrmProfile = profileMap[profile] || 'driving'
      
      // Use fetch instead of axios to avoid CORS issues with credentials
      const url = `https://router.project-osrm.org/route/v1/${osrmProfile}/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        credentials: 'omit' // Don't send credentials to avoid CORS issues
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
        const route = data.routes[0]
        const coordinates = route.geometry.coordinates.map(coord => [coord[1], coord[0]]) // OSRM returns [lng, lat], Leaflet needs [lat, lng]
        const distanceKm = route.distance / 1000 // Distance in kilometers
        const distance = distanceKm.toFixed(2)
        
        // Calculate duration based on travel mode
        // OSRM provides duration, but we'll ensure walking is always longer using realistic speeds
        let duration
        if (profile === 'walking') {
          // Walking speed: approximately 5 km/h (83.33 m/min)
          // Using Dijkstra-like approach: time = distance / speed
          const walkingSpeedKmh = 5 // km/h
          const walkingDurationHours = distanceKm / walkingSpeedKmh
          duration = Math.round(walkingDurationHours * 60) // Convert to minutes
        } else {
          // Driving: use OSRM's calculated duration (it uses realistic driving speeds)
          duration = Math.round(route.duration / 60) // Convert to minutes
        }
        
        // Ensure walking is always longer than driving would be (at least 3x longer for same distance)
        if (profile === 'walking' && duration < 5) {
          // Minimum walking time calculation based on distance
          const minWalkingSpeed = 4.5 // km/h (slower pace)
          duration = Math.max(duration, Math.round((distanceKm / minWalkingSpeed) * 60))
        }
        
        // Fetch route steps for navigation
        const stepsUrl = `https://router.project-osrm.org/route/v1/${osrmProfile}/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson&steps=true`
        const stepsResponse = await fetch(stepsUrl, {
          method: 'GET',
          headers: { 'Accept': 'application/json' },
          credentials: 'omit'
        })

        let steps = []
        if (stepsResponse.ok) {
          const stepsData = await stepsResponse.json()
          if (stepsData.code === 'Ok' && stepsData.routes && stepsData.routes.length > 0) {
            steps = stepsData.routes[0].legs[0].steps || []
          }
        }

        if (onRouteChange) {
          onRouteChange({ location: { lat: startLat, lng: startLng }, coordinates, distance, duration, steps }, true)
        }
      } else {
        throw new Error('No route found')
      }
    } catch (error) {
      console.error('Error fetching route:', error)
      alert('Unable to calculate route. Please try again.')
      if (onRouteChange) {
        onRouteChange(null, false)
      }
    } finally {
      setLoading(false)
    }
  }

  const getDirections = () => {
    if (!userLocation) {
      // Get user's current location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const location = {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            }
            setUserLocation(location)
            fetchRoute(location.lat, location.lng, latitude, longitude, travelMode)
          },
          () => {
            alert('Unable to get your location. Using Lublin city center as starting point.')
            const defaultLocation = { lat: 51.2465, lng: 22.5684 } // Lublin city center
            setUserLocation(defaultLocation)
            fetchRoute(defaultLocation.lat, defaultLocation.lng, latitude, longitude, travelMode)
          }
        )
      } else {
        const defaultLocation = { lat: 51.2465, lng: 22.5684 } // Fallback to city center
        setUserLocation(defaultLocation)
        fetchRoute(defaultLocation.lat, defaultLocation.lng, latitude, longitude, travelMode)
      }
    } else {
      fetchRoute(userLocation.lat, userLocation.lng, latitude, longitude, travelMode)
    }
  }

  const clearRoute = () => {
    if (onRouteChange) {
      onRouteChange(null, false)
    }
  }

  return (
    <div className="backdrop-blur-xl bg-white/40 p-4 rounded-lg shadow-md mb-4 border border-white/30">
      <h3 className="font-semibold mb-3 text-gray-800">Get Directions</h3>
      <div className="flex gap-2">
        <button
          onClick={getDirections}
          disabled={loading}
          className="flex-1 backdrop-blur-md bg-gray-800/90 text-white px-4 py-2 rounded-full hover:bg-gray-900 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Calculating...' : 'Show Directions'}
        </button>
        <button
          onClick={clearRoute}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-full hover:bg-gray-300 transition-all font-medium"
        >
          Clear
        </button>
      </div>
    </div>
  )
}

const MapComponent = ({ latitude, longitude, name, address }) => {
  const [mounted, setMounted] = useState(false)
  const [routeData, setRouteData] = useState(null)
  const [travelMode, setTravelMode] = useState('driving')
  const [isNavigating, setIsNavigating] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleRouteChange = (data, show) => {
    if (show && data) {
      setRouteData(data)
      setIsNavigating(false)
    } else {
      setRouteData(null)
      setIsNavigating(false)
    }
  }

  const handleNavigationStart = (start) => {
    if (routeData) {
      setIsNavigating(start)
    }
  }

  if (!mounted) {
    return <div className="h-96 bg-gray-200 rounded-lg flex items-center justify-center">Loading map...</div>
  }

  const destinationPos = [latitude, longitude]
  const startLocation = routeData?.location ? [routeData.location.lat, routeData.location.lng] : null

  return (
    <div>
      <div className="backdrop-blur-xl bg-white/40 p-4 rounded-lg shadow-md mb-4 border border-white/30">
        <h3 className="font-semibold mb-3 text-gray-800">Get Directions</h3>
        <div className="mb-3">
          <label className="block mb-2 text-gray-700">Travel Mode:</label>
          <div className="flex gap-4">
            <label className="flex items-center text-gray-700">
              <input
                type="radio"
                value="driving"
                checked={travelMode === 'driving'}
                onChange={(e) => {
                  setTravelMode(e.target.value)
                  setRouteData(null) // Clear route when changing mode
                }}
                className="mr-2"
              />
              🚗 Driving
            </label>
            <label className="flex items-center text-gray-700">
              <input
                type="radio"
                value="walking"
                checked={travelMode === 'walking'}
                onChange={(e) => {
                  setTravelMode(e.target.value)
                  setRouteData(null) // Clear route when changing mode
                }}
                className="mr-2"
              />
              🚶 Walking
            </label>
          </div>
        </div>
        <NavigationControls 
          latitude={latitude} 
          longitude={longitude} 
          address={address}
          onRouteChange={handleRouteChange}
          travelMode={travelMode}
          onNavigationStart={handleNavigationStart}
        />
        {routeData && (
          <div className="mt-3 space-y-2">
            <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-200/50">
              <div className="text-sm text-gray-700">
                <div className="font-semibold">Route Information:</div>
                <div>Distance: {routeData.distance} km</div>
                <div>Estimated Time: {routeData.duration} minutes</div>
              </div>
            </div>
            {!isNavigating && routeData.steps && routeData.steps.length > 0 && (
              <button
                onClick={() => handleNavigationStart(true)}
                className="w-full backdrop-blur-md bg-blue-600 text-white px-4 py-3 rounded-full hover:bg-blue-700 transition-all font-medium shadow-lg"
              >
                🧭 Start Navigation
              </button>
            )}
          </div>
        )}
      </div>
      <div className="h-96 rounded-lg overflow-hidden border border-gray-200">
        <MapContainer
          center={[latitude, longitude]}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={destinationPos} icon={L.icon({
            iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
            iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
          })}>
            <Popup>
              <strong>{name}</strong><br />
              {address}
            </Popup>
          </Marker>
          {routeData && startLocation && (
            <>
              <Marker position={startLocation} icon={createCustomIcon('#3b82f6')}>
                <Popup>
                  <strong>Your Location</strong>
                </Popup>
              </Marker>
              <RouteRenderer 
                routeCoordinates={routeData.coordinates}
                showRoute={true}
                isNavigating={isNavigating}
              />
            </>
          )}
        </MapContainer>
      </div>
    </div>
  )
}

export default MapComponent



