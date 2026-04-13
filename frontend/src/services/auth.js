import axios from 'axios'

const API_URL = '/api'

axios.defaults.withCredentials = true

export const register = async (username, email, password) => {
  try {
    const response = await axios.post(`${API_URL}/register`, {
      username,
      email,
      password
    })
    return response
  } catch (error) {
    console.error('Registration API error:', error)
    throw error
  }
}

export const login = async (username, password) => {
  try {
    const response = await axios.post(`${API_URL}/login`, {
      username,
      password
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    })
    return response
  } catch (error) {
    console.error('Login API error:', error)
    // Re-throw to let the component handle it
    throw error
  }
}

export const logout = async () => {
  const response = await axios.post(`${API_URL}/logout`)
  return response
}

export const checkAuth = async () => {
  const response = await axios.get(`${API_URL}/check-auth`)
  return response
}



