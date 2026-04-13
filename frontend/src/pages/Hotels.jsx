import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getHotels } from '../services/api'
import { formatPLN } from '../utils/currency'

const Hotels = () => {
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchHotels()
  }, [])

  const fetchHotels = async () => {
    try {
      const data = await getHotels()
      setHotels(data)
    } catch (error) {
      console.error('Error fetching hotels:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl">Loading hotels...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8 ml-20">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-blue-900 mb-8">Hotels in Lublin</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hotels.map((hotel) => (
            <div
              key={hotel.id}
              className="bg-white rounded-lg shadow-lg overflow-hidden cursor-pointer hover:shadow-xl transition-shadow"
              onClick={() => navigate(`/hotels/${hotel.id}`)}
            >
              {hotel.image_url && (
                <img
                  src={hotel.image_url}
                  alt={hotel.name}
                  className="w-full h-48 object-cover"
                />
              )}
              <div className="p-6">
                <h2 className="text-xl font-semibold mb-2">{hotel.name}</h2>
                <p className="text-gray-600 text-sm mb-2">{hotel.address}</p>
                <div className="flex justify-between items-center">
                  <span className="text-yellow-500">⭐ {hotel.rating}</span>
                  <span className="text-blue-600 font-semibold">{formatPLN(hotel.price_per_night)}/night</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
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

export default Hotels



