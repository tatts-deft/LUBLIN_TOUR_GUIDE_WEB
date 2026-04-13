import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'

const PaymentSuccess = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    const sessionId = searchParams.get('session_id')
    
    if (!sessionId) {
      setError('No session ID provided')
      setLoading(false)
      return
    }

    const confirmPayment = async () => {
      try {
        axios.defaults.withCredentials = true
        const response = await axios.get(`/api/payment-success?session_id=${sessionId}`)
        
        if (response.data && response.data.message) {
          setSuccess(true)
          // Redirect to My Bookings after 2 seconds
          setTimeout(() => {
            navigate('/my-bookings')
          }, 2000)
        } else {
          setError('Payment confirmation failed')
        }
      } catch (err) {
        console.error('Payment confirmation error:', err)
        setError(err.response?.data?.error || 'Failed to confirm payment')
      } finally {
        setLoading(false)
      }
    }

    confirmPayment()
  }, [searchParams, navigate])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 ml-20 flex items-center justify-center">
        <div className="backdrop-blur-xl bg-white/40 p-8 rounded-2xl shadow-xl border border-white/30 max-w-md text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-800 mx-auto mb-4"></div>
          <div className="text-xl text-gray-800">Confirming your payment...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 ml-20 flex items-center justify-center">
        <div className="backdrop-blur-xl bg-white/40 p-8 rounded-2xl shadow-xl border border-white/30 max-w-md">
          <div className="text-red-600 mb-4 text-center">
            <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-xl font-semibold">{error}</div>
          </div>
          <button
            onClick={() => navigate('/my-bookings')}
            className="w-full backdrop-blur-md bg-gray-800/90 text-white px-6 py-3 rounded-full hover:bg-gray-900 transition-all"
          >
            Go to My Bookings
          </button>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 ml-20 flex items-center justify-center">
        <div className="backdrop-blur-xl bg-white/40 p-8 rounded-2xl shadow-xl border border-white/30 max-w-md text-center">
          <div className="text-green-600 mb-4">
            <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-2xl font-bold mb-2">Payment Successful!</div>
            <div className="text-gray-700">Your booking has been confirmed.</div>
            <div className="text-sm text-gray-600 mt-2">Check your email for the receipt.</div>
          </div>
          <div className="text-sm text-gray-500 mt-4">Redirecting to My Bookings...</div>
        </div>
      </div>
    )
  }

  return null
}

export default PaymentSuccess





