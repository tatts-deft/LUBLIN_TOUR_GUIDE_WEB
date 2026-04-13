import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getRestaurant } from '../services/api'
import MapComponent from '../components/MapComponent'

const RestaurantDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [restaurant, setRestaurant] = useState(null)
  const [showMap, setShowMap] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRestaurant()
  }, [id])

  const fetchRestaurant = async () => {
    try {
      const data = await getRestaurant(id)
      setRestaurant(data)
    } catch (error) {
      console.error('Error fetching restaurant:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  if (!restaurant) {
    return <div>Restaurant not found</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8 ml-20">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/restaurants')}
          className="mb-4 text-blue-600 hover:underline"
        >
          ← Back to Restaurants
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
          {restaurant.image_url && (
            <img
              src={restaurant.image_url}
              alt={restaurant.name}
              className="w-full h-64 object-cover"
            />
          )}
          <div className="p-6">
            <h1 className="text-3xl font-bold mb-4">{restaurant.name}</h1>
            <p className="text-gray-600 mb-4">{restaurant.description}</p>
            <div className="mb-4">
              <p className="font-semibold">Address:</p>
              <p className="text-gray-700">{restaurant.address}</p>
              <button
                onClick={() => setShowMap(!showMap)}
                className="mt-2 text-blue-600 hover:underline"
              >
                {showMap ? 'Hide Map' : 'Show Map & Directions'}
              </button>
            </div>
            <div className="flex gap-4 mb-4">
              <span className="text-yellow-500">⭐ {restaurant.rating}</span>
              <span className="text-blue-600 font-semibold">{restaurant.cuisine_type}</span>
            </div>

            {showMap && (
              <div className="mb-4">
                <MapComponent
                  latitude={restaurant.latitude}
                  longitude={restaurant.longitude}
                  name={restaurant.name}
                  address={restaurant.address}
                />
              </div>
            )}
          </div>
        </div>

        <div className="text-center">
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Continue Exploring
          </button>
        </div>
      </div>
    </div>
  )
}

export default RestaurantDetail







