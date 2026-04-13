import { useState, useEffect } from 'react'
import { getReviews, createReview } from '../services/api'

const ReviewSection = ({ entityId = null, entityType = null }) => {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityId])

  const fetchReviews = async () => {
    try {
      setLoading(true)
      
      let attractionId = null
      let hotelId = null
      let restaurantId = null
      
      // Only set entity IDs if entityId is provided
      if (entityId) {
        // Ensure entityId is an integer
        const id = typeof entityId === 'string' ? parseInt(entityId) : entityId
        
        if (!isNaN(id)) {
          if (entityType === 'attraction') attractionId = id
          else if (entityType === 'hotel') hotelId = id
          else if (entityType === 'restaurant') restaurantId = id
        }
      }
      // If no entityId, all will be null, fetching general reviews
      
      const data = await getReviews(attractionId, hotelId, restaurantId)
      console.log('Fetched reviews:', data) // Debug log
      setReviews(data || [])
    } catch (err) {
      console.error('Error fetching reviews:', err)
      setError('Failed to load reviews. Please try again.')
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
      const reviewData = {
        rating: reviewForm.rating,
        comment: reviewForm.comment.trim()
      }
      
      // Only add entity ID if entityId is provided
      if (entityId) {
        // Ensure entityId is an integer
        const id = typeof entityId === 'string' ? parseInt(entityId, 10) : entityId
        
        if (isNaN(id)) {
          setError('Invalid entity ID')
          setSubmitting(false)
          return
        }
        
        // Add the appropriate entity ID based on entityType
        if (entityType === 'attraction') {
          reviewData.attraction_id = id
        } else if (entityType === 'hotel') {
          reviewData.hotel_id = id
        } else if (entityType === 'restaurant') {
          reviewData.restaurant_id = id
        }
      }
      // If no entityId, reviewData will only have rating and comment (general review)
      
      console.log('Submitting review:', reviewData) // Debug log
      const response = await createReview(reviewData)
      console.log('Review submitted successfully:', response) // Debug log
      
      setMessage('Thank you for your review!')
      setReviewForm({ rating: 5, comment: '' })
      setShowForm(false)
      
      // Wait a moment before refreshing to ensure database has updated
      setTimeout(() => {
        fetchReviews() // Refresh reviews
      }, 500)
    } catch (err) {
      console.error('Error submitting review:', err)
      console.error('Error details:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      })
      
      const errorMessage = err.response?.data?.error || 
                          err.response?.data?.message || 
                          err.message || 
                          'Failed to submit review. Please try again.'
      setError(errorMessage)
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  }

  const renderStars = (rating) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className={`w-5 h-5 ${
              star <= rating ? 'text-yellow-400' : 'text-gray-300'
            }`}
            fill={star <= rating ? 'currentColor' : 'none'}
            stroke={star <= rating ? 'none' : 'currentColor'}
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    )
  }

  return (
    <div className="backdrop-blur-xl bg-white/40 rounded-2xl shadow-xl p-8 mb-8 border border-white/30">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Reviews</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="backdrop-blur-md bg-gray-800/90 text-white px-6 py-2 rounded-full hover:bg-gray-900 transition-all"
        >
          {showForm ? 'Cancel' : 'Write a Review'}
        </button>
      </div>

      {/* Success Message - Show even when form is closed */}
      {message && !showForm && (
        <div className="mb-6 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
          {message}
        </div>
      )}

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
                    onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                    className="focus:outline-none cursor-pointer hover:scale-110 transition-transform"
                  >
                    <svg
                      className={`w-8 h-8 ${
                        star <= reviewForm.rating
                          ? 'text-yellow-400'
                          : 'text-gray-300'
                      }`}
                      fill={star <= reviewForm.rating ? 'currentColor' : 'none'}
                      stroke={star <= reviewForm.rating ? 'none' : 'currentColor'}
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">Your Review</label>
              <textarea
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800/50"
                rows="4"
                placeholder="Share your experience..."
                required
                minLength={10}
              />
              <p className="text-sm text-gray-500 mt-1">
                {reviewForm.comment.trim().length < 10 ? (
                  `${reviewForm.comment.trim().length}/10 characters minimum (${10 - reviewForm.comment.trim().length} more needed)`
                ) : (
                  <span className="text-green-600">Ready to submit!</span>
                )}
              </p>
            </div>
            <button
              type="submit"
              disabled={submitting || reviewForm.comment.trim().length < 10}
              className="backdrop-blur-md bg-gray-800/90 text-white px-6 py-2 rounded-full hover:bg-gray-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-500"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <p className="text-gray-500 text-center py-4">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="text-gray-500 text-center py-4">No reviews yet. Be the first to review!</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="backdrop-blur-md bg-white/50 rounded-lg p-4 border border-white/30"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
                  {review.username.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-semibold text-gray-800">{review.username}</p>
                      <p className="text-sm text-gray-500">{formatDate(review.created_at)}</p>
                    </div>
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
  )
}

export default ReviewSection

