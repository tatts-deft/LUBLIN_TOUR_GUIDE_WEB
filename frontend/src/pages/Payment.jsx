import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import axios from 'axios'
import { formatPLN } from '../utils/currency'

const stripePromise = loadStripe('pk_test_51SjhxDJVO0Gi5jEsin6uLIUJt1O7NLMqhKHz88aTob70c6BLNWggPzobDAGNHigerL0sTCF0edDqBCtfrdUOWOZ100Cx3v4q7v')

const CardPaymentForm = ({ clientSecret, bookingInfo, onSuccess }) => {
  const stripe = useStripe()
  const elements = useElements()
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!stripe || !elements) {
      return
    }

    setProcessing(true)
    setError(null)

    const cardElement = elements.getElement(CardElement)

    const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement,
      }
    })

    if (stripeError) {
      setError(stripeError.message)
      setProcessing(false)
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      // Confirm payment on backend
      try {
        axios.defaults.withCredentials = true
        const response = await axios.post('/api/confirm-payment', {
          payment_intent_id: paymentIntent.id,
          payment_method: 'card'
        })
        onSuccess(response.data)
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to confirm booking')
        setProcessing(false)
      }
    }
  }

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
      },
      invalid: {
        color: '#9e2146',
      },
    },
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="backdrop-blur-md bg-white/60 p-6 rounded-lg border border-gray-200/50">
        <label className="block text-gray-700 font-medium mb-3">Card Details</label>
        <div className="px-4 py-3 border border-gray-300 rounded-lg bg-white">
          <CardElement options={cardElementOptions} />
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={processing || !stripe}
        className="w-full backdrop-blur-md bg-gray-800/90 text-white px-8 py-4 rounded-full hover:bg-gray-900 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg border border-gray-700/30 font-medium text-lg"
      >
        {processing ? 'Processing...' : `Pay ${formatPLN(bookingInfo.amount)}`}
      </button>
    </form>
  )
}

const Payment = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [clientSecret, setClientSecret] = useState(null)
  const [bookingInfo, setBookingInfo] = useState(null)
  const [hotelInfo, setHotelInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [processing, setProcessing] = useState(false)
  const [succeeded, setSucceeded] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    // Get booking data from location state
    const bookingData = location.state?.bookingData
    if (!bookingData) {
      navigate('/hotels')
      return
    }

    // Initialize booking info from location state
    const initBookingInfo = async () => {
      try {
        setLoading(true)
        // Always fetch hotel info first
        axios.defaults.withCredentials = true
        const hotelResponse = await axios.get(`/api/hotels/${bookingData.hotel_id}`)
        const checkIn = new Date(bookingData.check_in)
        const checkOut = new Date(bookingData.check_out)
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))
        const totalPrice = hotelResponse.data.price_per_night * nights * bookingData.guests
        
        setBookingInfo({
          ...bookingData,
          amount: totalPrice,
          nights: nights
        })
        setHotelInfo(hotelResponse.data)

        // For card payments, create Stripe Payment Link
        if (paymentMethod === 'card') {
          const response = await axios.post('/api/create-payment-intent', {
            ...bookingData,
            payment_method: 'payment_link'
          })
          if (response.data.paymentLink) {
            // Store payment link instead of clientSecret
            setClientSecret(response.data.paymentLink)
          } else if (response.data.clientSecret) {
            // Fallback to inline form
            setClientSecret(response.data.clientSecret)
          }
        }
        
        setLoading(false)
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to initialize booking')
        setLoading(false)
      }
    }

    initBookingInfo()
  }, [location, navigate])

  // Create payment link when switching to card payment
  useEffect(() => {
    if (paymentMethod === 'card' && bookingInfo && !clientSecret) {
      const createPaymentLink = async () => {
        try {
          axios.defaults.withCredentials = true
          const bookingData = {
            hotel_id: bookingInfo.hotel_id,
            check_in: bookingInfo.check_in,
            check_out: bookingInfo.check_out,
            guests: bookingInfo.guests,
            payment_method: 'payment_link'
          }
          const response = await axios.post('/api/create-payment-intent', bookingData)
          if (response.data.paymentLink) {
            setClientSecret(response.data.paymentLink)
          } else if (response.data.clientSecret) {
            setClientSecret(response.data.clientSecret)
          }
        } catch (err) {
          setError(err.response?.data?.error || 'Failed to create payment link')
        }
      }
      createPaymentLink()
    }
  }, [paymentMethod, bookingInfo])

  const handleAlternativePayment = async () => {
    if (!bookingInfo) return

    setProcessing(true)
    setError(null)

    try {
      axios.defaults.withCredentials = true
      const response = await axios.post('/api/confirm-payment', {
        payment_method: paymentMethod,
        hotel_id: bookingInfo.hotel_id,
        check_in: bookingInfo.check_in,
        check_out: bookingInfo.check_out,
        guests: bookingInfo.guests,
        total_price: bookingInfo.amount
      })

      setSucceeded(true)
      setSuccessMessage('Booking confirmed! Check your email for confirmation and payment instructions.')
      setTimeout(() => {
        navigate('/my-bookings')
      }, 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to confirm booking')
      setProcessing(false)
    }
  }

  const handleCardSuccess = (responseData) => {
    setSucceeded(true)
    setSuccessMessage('Payment successful! Check your email for the receipt.')
    setTimeout(() => {
      navigate('/my-bookings')
    }, 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 ml-20 flex items-center justify-center">
        <div className="text-xl">Loading payment form...</div>
      </div>
    )
  }

  if (error && !bookingInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 ml-20 flex items-center justify-center">
        <div className="backdrop-blur-xl bg-white/40 p-8 rounded-2xl shadow-xl border border-white/30 max-w-md">
          <div className="text-red-600 mb-4">{error}</div>
          <button
            onClick={() => navigate('/hotels')}
            className="backdrop-blur-md bg-gray-800/90 text-white px-6 py-2 rounded-full hover:bg-gray-900 transition-all"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  if (!bookingInfo || !hotelInfo) {
    return null
  }

  const totalAmount = bookingInfo.amount
  const nights = bookingInfo.nights || Math.ceil((new Date(bookingInfo.check_out) - new Date(bookingInfo.check_in)) / (1000 * 60 * 60 * 24))

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 ml-20 p-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/hotels')}
          className="mb-6 backdrop-blur-md bg-white/60 px-4 py-2 rounded-full text-gray-800 hover:bg-white/80 transition-all border border-white/30"
        >
          ← Back to Hotels
        </button>

        {succeeded && (
          <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
            {successMessage}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* Booking Summary */}
          <div className="backdrop-blur-xl bg-white/40 p-6 rounded-2xl shadow-xl border border-white/30">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Booking Summary</h2>
            
            <div className="space-y-4 mb-6">
              <div>
                <h3 className="font-semibold text-lg text-gray-800">{hotelInfo.name}</h3>
                <p className="text-gray-600 text-sm">{hotelInfo.address}</p>
              </div>
              
              <div className="pt-4 border-t border-gray-200">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-700">Check-in</span>
                  <span className="font-medium text-gray-800">{new Date(bookingInfo.check_in).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-700">Check-out</span>
                  <span className="font-medium text-gray-800">{new Date(bookingInfo.check_out).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-700">Guests</span>
                  <span className="font-medium text-gray-800">{bookingInfo.guests}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-700">Nights</span>
                  <span className="font-medium text-gray-800">{nights}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t-2 border-gray-300">
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold text-gray-800">Total</span>
                <span className="text-2xl font-bold text-gray-900">{formatPLN(totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <div className="backdrop-blur-xl bg-white/40 p-6 rounded-2xl shadow-xl border border-white/30">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Payment Method</h2>
            
            {/* Payment Method Selection */}
            <div className="mb-6 space-y-3">
              <label className="block text-gray-700 font-medium mb-3">Choose Payment Method</label>
              <div className="space-y-2">
                <label className="flex items-center p-4 backdrop-blur-md bg-white/60 rounded-lg border border-gray-200/50 cursor-pointer hover:bg-white/80 transition-all">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-3 w-4 h-4 text-gray-800"
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800">Credit/Debit Card</div>
                    <div className="text-sm text-gray-600">Pay securely with Stripe</div>
                  </div>
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                </label>

                <label className="flex items-center p-4 backdrop-blur-md bg-white/60 rounded-lg border border-gray-200/50 cursor-pointer hover:bg-white/80 transition-all">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="bank_transfer"
                    checked={paymentMethod === 'bank_transfer'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-3 w-4 h-4 text-gray-800"
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800">Bank Transfer</div>
                    <div className="text-sm text-gray-600">Transfer directly to our account</div>
                  </div>
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                  </svg>
                </label>

                <label className="flex items-center p-4 backdrop-blur-md bg-white/60 rounded-lg border border-gray-200/50 cursor-pointer hover:bg-white/80 transition-all">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="blik"
                    checked={paymentMethod === 'blik'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-3 w-4 h-4 text-gray-800"
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800">BLIK</div>
                    <div className="text-sm text-gray-600">Pay with your mobile banking app</div>
                  </div>
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </label>

                <label className="flex items-center p-4 backdrop-blur-md bg-white/60 rounded-lg border border-gray-200/50 cursor-pointer hover:bg-white/80 transition-all">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash_on_arrival"
                    checked={paymentMethod === 'cash_on_arrival'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-3 w-4 h-4 text-gray-800"
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800">Cash on Arrival</div>
                    <div className="text-sm text-gray-600">Pay when you arrive at the hotel</div>
                  </div>
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </label>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                {error}
              </div>
            )}

            {/* Payment Forms */}
            {paymentMethod === 'card' && (
              clientSecret ? (
                // Check if it's a payment link URL or client secret
                clientSecret.startsWith('https://') ? (
                  // Stripe Payment Link (hosted checkout)
                  <div className="space-y-4">
                    <div className="backdrop-blur-md bg-blue-50/80 p-6 rounded-lg border border-blue-200/50">
                      <h3 className="font-semibold text-gray-800 mb-3">Secure Payment via Stripe</h3>
                      <div className="space-y-2 text-sm text-gray-700">
                        <p>Click the button below to complete your payment securely through Stripe's hosted checkout page.</p>
                        <p className="text-xs text-gray-600">You will be redirected to Stripe's secure payment page. After payment, you'll be redirected back to your bookings.</p>
                      </div>
                    </div>
                    <a
                      href={clientSecret}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full backdrop-blur-md bg-gray-800/90 text-white px-8 py-4 rounded-full hover:bg-gray-900 transition-all transform hover:scale-105 shadow-lg border border-gray-700/30 font-medium text-lg text-center block"
                    >
                      Pay {formatPLN(bookingInfo.amount)} with Stripe
                    </a>
                  </div>
                ) : (
                  // Fallback to inline form
                  <Elements stripe={stripePromise}>
                    <CardPaymentForm 
                      clientSecret={clientSecret}
                      bookingInfo={bookingInfo}
                      onSuccess={handleCardSuccess}
                    />
                  </Elements>
                )
              ) : (
                <div className="p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg">
                  Loading payment form...
                </div>
              )
            )}

            {paymentMethod === 'bank_transfer' && (
              <div className="space-y-4">
                <div className="backdrop-blur-md bg-yellow-50/80 p-6 rounded-lg border border-yellow-200/50">
                  <h3 className="font-semibold text-gray-800 mb-3">Bank Transfer Instructions</h3>
                  <div className="space-y-2 text-sm text-gray-700">
                    <p><strong>Bank:</strong> PKO Bank Polski</p>
                    <p><strong>Account Number:</strong> PL 12 1234 5678 9012 3456 7890 1234</p>
                    <p><strong>Account Holder:</strong> Lublin Tour Guide</p>
                    <p><strong>Amount:</strong> {formatPLN(totalAmount)}</p>
                    <p className="text-xs text-gray-600 mt-3">Your booking reference will be sent to your email after confirmation.</p>
                  </div>
                </div>
                <button
                  onClick={handleAlternativePayment}
                  disabled={processing || succeeded}
                  className="w-full backdrop-blur-md bg-gray-800/90 text-white px-8 py-4 rounded-full hover:bg-gray-900 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg border border-gray-700/30 font-medium text-lg"
                >
                  {processing ? 'Confirming...' : succeeded ? 'Confirmed!' : 'Confirm Booking'}
                </button>
              </div>
            )}

            {paymentMethod === 'blik' && (
              <div className="space-y-4">
                <div className="backdrop-blur-md bg-blue-50/80 p-6 rounded-lg border border-blue-200/50">
                  <h3 className="font-semibold text-gray-800 mb-3">BLIK Payment Instructions</h3>
                  <div className="space-y-2 text-sm text-gray-700">
                    <p>1. Open your banking app</p>
                    <p>2. Select BLIK payment</p>
                    <p>3. Enter the BLIK code shown below</p>
                    <p>4. Confirm payment of {formatPLN(totalAmount)}</p>
                    <div className="mt-4 p-4 bg-white rounded-lg border-2 border-blue-400 text-center">
                      <p className="text-xs text-gray-600 mb-1">BLIK Code</p>
                      <p className="text-2xl font-bold text-blue-600 tracking-widest">BLIK</p>
                    </div>
                    <p className="text-xs text-gray-600 mt-3">Your booking will be confirmed once payment is received. Full instructions will be sent to your email.</p>
                  </div>
                </div>
                <button
                  onClick={handleAlternativePayment}
                  disabled={processing || succeeded}
                  className="w-full backdrop-blur-md bg-gray-800/90 text-white px-8 py-4 rounded-full hover:bg-gray-900 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg border border-gray-700/30 font-medium text-lg"
                >
                  {processing ? 'Confirming...' : succeeded ? 'Confirmed!' : 'Confirm Booking'}
                </button>
              </div>
            )}

            {paymentMethod === 'cash_on_arrival' && (
              <div className="space-y-4">
                <div className="backdrop-blur-md bg-green-50/80 p-6 rounded-lg border border-green-200/50">
                  <h3 className="font-semibold text-gray-800 mb-3">Cash on Arrival</h3>
                  <div className="space-y-2 text-sm text-gray-700">
                    <p>You will pay <strong>{formatPLN(totalAmount)}</strong> when you arrive at the hotel.</p>
                    <p>Your booking is confirmed. Please bring cash payment when you check in.</p>
                    <p className="text-xs text-gray-600 mt-3">A confirmation email with all details will be sent to you.</p>
                  </div>
                </div>
                <button
                  onClick={handleAlternativePayment}
                  disabled={processing || succeeded}
                  className="w-full backdrop-blur-md bg-gray-800/90 text-white px-8 py-4 rounded-full hover:bg-gray-900 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg border border-gray-700/30 font-medium text-lg"
                >
                  {processing ? 'Confirming...' : succeeded ? 'Confirmed!' : 'Confirm Booking'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Payment
