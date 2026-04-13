import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const NavigationControls = ({ latitude, longitude, address }) => {
  const [userLocation, setUserLocation] = useState(null)
  const [travelMode, setTravelMode] = useState('driving')

  const getDirections = () => {
    if (!userLocation) {
      // Get user's current location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setUserLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude
            })
            openDirections(position.coords.latitude, position.coords.longitude)
          },
          () => {
            alert('Unable to get your location. Opening directions from city center.')
            openDirections(51.2465, 22.5684) // Lublin city center
          }
        )
      } else {
        openDirections(51.2465, 22.5684) // Fallback to city center
      }
    } else {
      openDirections(userLocation.lat, userLocation.lng)
    }
  }

  const openDirections = (startLat, startLng) => {
    const mode = travelMode === 'walking' ? 'walking' : 'driving'
    const url = `https://www.google.com/maps/dir/?api=1&origin=${startLat},${startLng}&destination=${latitude},${longitude}&travelmode=${mode}`
    window.open(url, '_blank')
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow-md mb-4">
      <h3 className="font-semibold mb-3">Get Directions</h3>
      <div className="mb-3">
        <label className="block mb-2">Travel Mode:</label>
        <div className="flex gap-4">
          <label className="flex items-center">
            <input
              type="radio"
              value="driving"
              checked={travelMode === 'driving'}
              onChange={(e) => setTravelMode(e.target.value)}
              className="mr-2"
            />
            🚗 Driving
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              value="walking"
              checked={travelMode === 'walking'}
              onChange={(e) => setTravelMode(e.target.value)}
              className="mr-2"
            />
            🚶 Walking
          </label>
        </div>
      </div>
      <button
        onClick={getDirections}
        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
      >
        Show Directions
      </button>
    </div>
  )
}

const MapComponent = ({ latitude, longitude, name, address }) => {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="h-96 bg-gray-200 rounded-lg flex items-center justify-center">Loading map...</div>
  }

  return (
    <div>
      <NavigationControls latitude={latitude} longitude={longitude} address={address} />
      <div className="h-96 rounded-lg overflow-hidden">
        <MapContainer
          center={[latitude, longitude]}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[latitude, longitude]}>
            <Popup>
              <strong>{name}</strong><br />
              {address}
            </Popup>
          </Marker>
        </MapContainer>
      </div>
    </div>
  )
}

export default MapComponent

