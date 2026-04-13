import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getHotel } from '../services/api'
import MapComponent from '../components/MapComponent'
import { formatPLN } from '../utils/currency'

const HotelDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [hotel, setHotel] = useState(null)
  const [showMap, setShowMap] = useState(false)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [bookingData, setBookingData] = useState({
    check_in: '',
    check_out: '',
    guests: 1
  })
  const [loading, setLoading] = useState(true)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchHotel()
  }, [id])

  const fetchHotel = async () => {
    try {
      const data = await getHotel(id)
      setHotel(data)
    } catch (error) {
      console.error('Error fetching hotel:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleBooking = async (e) => {
    e.preventDefault()
    setBookingLoading(true)
    setMessage('')

    // Validate dates
    const checkInDate = new Date(bookingData.check_in)
    const checkOutDate = new Date(bookingData.check_out)
    
    if (checkOutDate <= checkInDate) {
      setMessage('Check-out date must be after check-in date')
      setBookingLoading(false)
      return
    }

    // Navigate to payment page with booking data
    navigate('/payment', {
      state: {
        bookingData: {
          hotel_id: parseInt(id),
          ...bookingData
        }
      }
    })
    setBookingLoading(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  if (!hotel) {
    return <div>Hotel not found</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8 ml-20">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/hotels')}
          className="mb-4 text-blue-600 hover:underline"
        >
          ← Back to Hotels
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
          {hotel.image_url && (
            <img
              src={hotel.image_url}
              alt={hotel.name}
              className="w-full h-64 object-cover"
            />
          )}
          <div className="p-6">
            <h1 className="text-3xl font-bold mb-4">{hotel.name}</h1>
            <p className="text-gray-600 mb-4">{hotel.description}</p>
            <div className="mb-4">
              <p className="font-semibold">Address:</p>
              <p className="text-gray-700">{hotel.address}</p>
              <button
                onClick={() => setShowMap(!showMap)}
                className="mt-2 text-blue-600 hover:underline"
              >
                {showMap ? 'Hide Map' : 'Show Map & Directions'}
              </button>
            </div>
            <div className="flex gap-4 mb-4">
              <span className="text-yellow-500">⭐ {hotel.rating}</span>
              <span className="text-blue-600 font-semibold">{formatPLN(hotel.price_per_night)}/night</span>
            </div>

            {showMap && (
              <div className="mb-4">
                <MapComponent
                  latitude={hotel.latitude}
                  longitude={hotel.longitude}
                  name={hotel.name}
                  address={hotel.address}
                />
              </div>
            )}

            <button
              onClick={() => setShowBookingForm(!showBookingForm)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors mb-4"
            >
              {showBookingForm ? 'Cancel Booking' : 'Book Now'}
            </button>

            {showBookingForm && (
              <form onSubmit={handleBooking} className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="mb-4">
                  <label className="block mb-2">Check-in Date</label>
                  <input
                    type="date"
                    value={bookingData.check_in}
                    onChange={(e) => setBookingData({ ...bookingData, check_in: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="mb-4">
                  <label className="block mb-2">Check-out Date</label>
                  <input
                    type="date"
                    value={bookingData.check_out}
                    onChange={(e) => setBookingData({ ...bookingData, check_out: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    required
                    min={bookingData.check_in || new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="mb-4">
                  <label className="block mb-2">Number of Guests</label>
                  <input
                    type="number"
                    value={bookingData.guests}
                    onChange={(e) => setBookingData({ ...bookingData, guests: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border rounded-lg"
                    min="1"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {bookingLoading ? 'Loading...' : 'Proceed to Payment'}
                </button>
              </form>
            )}

            {message && (
              <div className={`mt-4 p-3 rounded ${message.includes('successful') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {message}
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

export default HotelDetail



