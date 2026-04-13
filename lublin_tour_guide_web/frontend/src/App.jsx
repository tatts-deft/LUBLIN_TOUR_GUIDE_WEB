import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import Hotels from './pages/Hotels'
import Restaurants from './pages/Restaurants'
import Attractions from './pages/Attractions'
import About from './pages/About'
import HotelDetail from './pages/HotelDetail'
import RestaurantDetail from './pages/RestaurantDetail'
import AttractionDetail from './pages/AttractionDetail'
import Sidebar from './components/Sidebar'
import { checkAuth } from './services/auth'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)

  useEffect(() => {
    checkAuthStatus()
  }, [])

  const checkAuthStatus = async () => {
    try {
      const response = await checkAuth()
      if (response.data.authenticated) {
        setIsAuthenticated(true)
        setUser(response.data.user)
      }
    } catch (error) {
      setIsAuthenticated(false)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={
          isAuthenticated ? <Navigate to="/" /> : <Login onLogin={checkAuthStatus} />
        } />
        <Route path="/register" element={
          isAuthenticated ? <Navigate to="/" /> : <Register onRegister={checkAuthStatus} />
        } />
        <Route path="/*" element={
          isAuthenticated ? (
            <div className="flex h-screen">
              <Sidebar />
              <div className="flex-1 overflow-auto">
                <Routes>
                  <Route path="/" element={<Home user={user} />} />
                  <Route path="/hotels" element={<Hotels />} />
                  <Route path="/hotels/:id" element={<HotelDetail />} />
                  <Route path="/restaurants" element={<Restaurants />} />
                  <Route path="/restaurants/:id" element={<RestaurantDetail />} />
                  <Route path="/attractions" element={<Attractions />} />
                  <Route path="/attractions/:id" element={<AttractionDetail />} />
                  <Route path="/about" element={<About />} />
                </Routes>
              </div>
            </div>
          ) : (
            <Navigate to="/login" />
          )
        } />
      </Routes>
    </Router>
  )
}

export default App

