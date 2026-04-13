import axios from 'axios'

const API_URL = '/api'

axios.defaults.withCredentials = true

export const getHotels = async () => {
  const response = await axios.get(`${API_URL}/hotels`)
  return response.data
}

export const getHotel = async (id) => {
  const response = await axios.get(`${API_URL}/hotels/${id}`)
  return response.data
}

export const getRestaurants = async () => {
  const response = await axios.get(`${API_URL}/restaurants`)
  return response.data
}

export const getRestaurant = async (id) => {
  const response = await axios.get(`${API_URL}/restaurants/${id}`)
  return response.data
}

export const getAttractions = async () => {
  const response = await axios.get(`${API_URL}/attractions`)
  return response.data
}

export const getAttraction = async (id) => {
  const response = await axios.get(`${API_URL}/attractions/${id}`)
  return response.data
}

export const createBooking = async (bookingData) => {
  const response = await axios.post(`${API_URL}/bookings`, bookingData)
  return response.data
}

export const getUserBookings = async () => {
  const response = await axios.get(`${API_URL}/bookings`)
  return response.data
}

export const search = async (query) => {
  const response = await axios.get(`${API_URL}/search`, { params: { q: query } })
  return response.data
}

export const getReviews = async (attractionId = null, hotelId = null, restaurantId = null) => {
  const params = {}
  if (attractionId) params.attraction_id = attractionId
  if (hotelId) params.hotel_id = hotelId
  if (restaurantId) params.restaurant_id = restaurantId
  
  const response = await axios.get(`${API_URL}/reviews`, { params })
  return response.data
}

export const createReview = async (reviewData) => {
  try {
    const response = await axios.post(`${API_URL}/reviews`, reviewData)
    return response.data
  } catch (error) {
    console.error('API Error creating review:', error)
    throw error
  }
}



