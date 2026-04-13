import axios from 'axios'

const API_URL = '/api'

axios.defaults.withCredentials = true

export const register = async (username, email, password) => {
  const response = await axios.post(`${API_URL}/register`, {
    username,
    email,
    password
  })
  return response
}

export const login = async (username, password) => {
  const response = await axios.post(`${API_URL}/login`, {
    username,
    password
  })
  return response
}

export const logout = async () => {
  const response = await axios.post(`${API_URL}/logout`)
  return response
}

export const checkAuth = async () => {
  const response = await axios.get(`${API_URL}/check-auth`)
  return response
}

