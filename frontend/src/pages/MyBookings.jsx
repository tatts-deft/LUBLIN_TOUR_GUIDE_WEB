import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUserBookings } from '../services/api'
import { formatPLN } from '../utils/currency'

const MyBookings = () => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      setLoading(true)
      const data = await getUserBookings()
      setBookings(data)
      setError(null)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load bookings')
      console.error('Error fetching bookings:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 ml-20 flex items-center justify-center">
        <div className="text-xl">Loading your bookings...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 ml-20 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">My Bookings</h1>
          <p className="text-gray-600">View all your hotel reservations</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {bookings.length === 0 ? (
          <div className="backdrop-blur-xl bg-white/40 p-12 rounded-2xl shadow-xl border border-white/30 text-center">
            <svg className="w-24 h-24 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">No Bookings Yet</h2>
            <p className="text-gray-600 mb-6">Start exploring and book your first hotel in Lublin!</p>
            <button
              onClick={() => navigate('/hotels')}
              className="backdrop-blur-md bg-gray-800/90 text-white px-6 py-3 rounded-full hover:bg-gray-900 transition-all transform hover:scale-105 shadow-lg"
            >
              Browse Hotels
            </button>
          </div>
        ) : (
          <div className="grid gap-6">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="backdrop-blur-xl bg-white/40 p-6 rounded-2xl shadow-xl border border-white/30 hover:shadow-2xl transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex gap-4 flex-1">
                        {booking.hotel_image_url && (
                          <img 
                            src={booking.hotel_image_url} 
                            alt={booking.hotel_name}
                            className="w-32 h-32 object-cover rounded-lg"
                          />
                        )}
                        <div className="flex-1">
                          <h3 className="text-2xl font-bold text-gray-800 mb-2">{booking.hotel_name}</h3>
                          <div className="flex flex-wrap gap-4 mb-2">
                            {booking.user_id && (
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-500">User ID:</span>
                                <span className="text-sm font-semibold text-gray-700">{booking.user_id}</span>
                              </div>
                            )}
                            {booking.username && (
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-500">Username:</span>
                                <span className="text-sm font-semibold text-gray-700">{booking.username}</span>
                              </div>
                            )}
                          </div>
                          <p className="text-gray-600 mb-1">
                            <svg className="w-4 h-4 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {booking.hotel_address}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900">{formatPLN(booking.total_price)}</div>
                        <div className="text-sm text-gray-500">Total Paid</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                      {booking.user_id && (
                        <div className="bg-white/50 p-4 rounded-lg">
                          <div className="text-sm text-gray-600 mb-1">User ID</div>
                          <div className="font-semibold text-gray-800">{booking.user_id}</div>
                        </div>
                      )}
                      {booking.username && (
                        <div className="bg-white/50 p-4 rounded-lg">
                          <div className="text-sm text-gray-600 mb-1">Username</div>
                          <div className="font-semibold text-gray-800">{booking.username}</div>
                        </div>
                      )}
                      <div className="bg-white/50 p-4 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Check-in</div>
                        <div className="font-semibold text-gray-800">{formatDate(booking.check_in)}</div>
                      </div>
                      <div className="bg-white/50 p-4 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Check-out</div>
                        <div className="font-semibold text-gray-800">{formatDate(booking.check_out)}</div>
                      </div>
                      <div className="bg-white/50 p-4 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Guests</div>
                        <div className="font-semibold text-gray-800">{booking.guests} {booking.guests === 1 ? 'Guest' : 'Guests'}</div>
                      </div>
                      {booking.payment_method && (
                        <div className="bg-white/50 p-4 rounded-lg">
                          <div className="text-sm text-gray-600 mb-1">Payment Method</div>
                          <div className="font-semibold text-gray-800">
                            {booking.payment_method.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </div>
                        </div>
                      )}
                      {booking.payment_status && (
                        <div className="bg-white/50 p-4 rounded-lg">
                          <div className="text-sm text-gray-600 mb-1">Payment Status</div>
                          <div className={`font-semibold ${
                            booking.payment_status === 'completed' ? 'text-green-600' : 
                            booking.payment_status === 'pending' ? 'text-yellow-600' : 
                            'text-red-600'
                          }`}>
                            {booking.payment_status.charAt(0).toUpperCase() + booking.payment_status.slice(1)}
                          </div>
                        </div>
                      )}
                    </div>

                    {booking.created_at && (
                      <div className="mt-4 text-sm text-gray-500">
                        Booked on {formatDate(booking.created_at)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Continue Exploring Button */}
        <div className="text-center mt-8">
          <button
            onClick={() => navigate('/')}
            className="backdrop-blur-md bg-gray-800/90 text-white px-8 py-3 rounded-full hover:bg-gray-900 transition-all transform hover:scale-105 shadow-lg border border-gray-700/30 font-medium"
          >
            Continue Exploring
          </button>
        </div>
      </div>
    </div>
  )
}

export default MyBookings

