import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getReviews, createReview } from '../services/api'

const About = () => {
  const navigate = useNavigate()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: ''
  })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchReviews()
  }, [])

  const fetchReviews = async () => {
    try {
      setLoading(true)
      const data = await getReviews()
      setReviews(data)
    } catch (err) {
      console.error('Error fetching reviews:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setSubmitting(true)

    try {
      await createReview(reviewForm)
      setMessage('Thank you for your review!')
      setReviewForm({ rating: 5, comment: '' })
      setShowForm(false)
      fetchReviews() // Refresh reviews
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <svg
        key={i}
        className={`w-5 h-5 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 ml-20 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">About Lublin Tour Guide</h1>
        
        {/* About Section */}
        <div className="backdrop-blur-xl bg-white/40 rounded-2xl shadow-xl p-8 mb-8 border border-white/30">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">Welcome to Lublin!</h2>
          <p className="text-gray-700 mb-4">
            Lublin Tour Guide is your comprehensive companion for exploring the beautiful city of Lublin, Poland. 
            Whether you're planning a visit or already here, our platform helps you discover the best hotels, 
            restaurants, and attractions that this historic city has to offer.
          </p>
          
          <h3 className="text-xl font-semibold mb-3 mt-6 text-gray-800">Features</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-2 mb-4">
            <li>Browse and book hotels with instant email confirmations</li>
            <li>Book hotels and check all details on My Booking Page</li>
            <li>Discover amazing restaurants serving local and international cuisine</li>
            <li>Explore historical attractions and cultural sites</li>
            <li>Real-time navigation with walking and driving directions</li>
            <li>Interactive maps for all locations</li>
            <li>Search functionality to quickly find what you're looking for</li>
          </ul>

          <h3 className="text-xl font-semibold mb-3 mt-6 text-gray-800">About Lublin</h3>
          <p className="text-gray-700 mb-4">
            Lublin is one of Poland's oldest cities, with a rich history dating back to the 6th century. 
            It's known for its beautiful Old Town, historic Lublin Castle, and vibrant cultural scene. 
            The city offers a perfect blend of medieval architecture and modern amenities, making it an 
            ideal destination for tourists and travelers.
          </p>

          <h3 className="text-xl font-semibold mb-3 mt-6 text-gray-800">Contact</h3>
          <p className="text-gray-700">
            For any questions or support, please contact us through the application or visit our website.
          </p>
        </div>

        {/* Reviews Section */}
        <div className="backdrop-blur-xl bg-white/40 rounded-2xl shadow-xl p-8 mb-8 border border-white/30">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-gray-800">User Reviews</h2>
            <button
              onClick={() => setShowForm(!showForm)}
              className="backdrop-blur-md bg-gray-800/90 text-white px-6 py-2 rounded-full hover:bg-gray-900 transition-all"
            >
              {showForm ? 'Cancel' : 'Write a Review'}
            </button>
          </div>

          {/* Review Form */}
          {showForm && (
            <div className="mb-8 p-6 bg-white/60 rounded-lg border border-gray-200/50">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">Share Your Experience</h3>
              {error && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                  {error}
                </div>
              )}
              {message && (
                <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                  {message}
                </div>
              )}
              <form onSubmit={handleSubmitReview}>
                <div className="mb-4">
                  <label className="block text-gray-700 font-medium mb-2">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={(e) => {
                          e.preventDefault()
                          setReviewForm({ ...reviewForm, rating: star })
                        }}
                        className="focus:outline-none cursor-pointer hover:scale-110 transition-transform"
                        aria-label={`Rate ${star} star${star !== 1 ? 's' : ''}`}
                      >
                        <svg
                          className={`w-8 h-8 transition-all ${
                            star <= reviewForm.rating
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300 fill-none'
                          }`}
                          fill={star <= reviewForm.rating ? 'currentColor' : 'none'}
                          stroke={star <= reviewForm.rating ? 'currentColor' : 'currentColor'}
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </button>
                    ))}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Selected: {reviewForm.rating} star{reviewForm.rating !== 1 ? 's' : ''}</p>
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 font-medium mb-2">Your Review</label>
                  <textarea
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800/50"
                    rows="4"
                    placeholder="Share your experience with Lublin Tour Guide..."
                    required
                    minLength={10}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {reviewForm.comment.length}/10 characters minimum
                    {reviewForm.comment.trim().length >= 10 && (
                      <span className="text-green-600 ml-2">✓ Ready to submit</span>
                    )}
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={submitting || reviewForm.comment.trim().length < 10}
                  className={`backdrop-blur-md text-white px-6 py-2 rounded-full transition-all ${
                    submitting || reviewForm.comment.trim().length < 10
                      ? 'bg-gray-400 cursor-not-allowed opacity-50'
                      : 'bg-gray-800/90 hover:bg-gray-900 cursor-pointer'
                  }`}
                >
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
                {reviewForm.comment.trim().length < 10 && reviewForm.comment.length > 0 && (
                  <p className="text-sm text-orange-600 mt-2">
                    Please enter at least {10 - reviewForm.comment.trim().length} more character{10 - reviewForm.comment.trim().length !== 1 ? 's' : ''}
                  </p>
                )}
              </form>
            </div>
          )}

          {/* Reviews List */}
          {loading ? (
            <div className="text-center py-8">
              <div className="text-gray-600">Loading reviews...</div>
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">No reviews yet. Be the first to share your experience!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-white/60 p-6 rounded-lg border border-gray-200/50"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-gray-800/90 flex items-center justify-center text-white font-semibold">
                          {review.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-800">{review.username}</h4>
                          <p className="text-sm text-gray-500">{formatDate(review.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex gap-1 mb-2">
                        {renderStars(review.rating)}
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="text-center">
          <button
            onClick={() => navigate('/')}
            className="backdrop-blur-md bg-gray-800/90 text-white px-6 py-3 rounded-full hover:bg-gray-900 transition-all"
          >
            Continue Exploring
          </button>
        </div>
      </div>
    </div>
  )
}

export default About
