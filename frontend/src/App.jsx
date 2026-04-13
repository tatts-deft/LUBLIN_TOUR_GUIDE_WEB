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
import Payment from './pages/Payment'
import PaymentSuccess from './pages/PaymentSuccess'
import MyBookings from './pages/MyBookings'
import Sidebar from './components/Sidebar'
import WelcomeModal from './components/WelcomeModal'
import { checkAuth, logout } from './services/auth'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [isNewUser, setIsNewUser] = useState(false)
  const [showWelcomeModal, setShowWelcomeModal] = useState(false)

  useEffect(() => {
    checkAuthStatus()
  }, [])

  const checkAuthStatus = async () => {
    try {
      const response = await checkAuth()
      if (response && response.data && response.data.authenticated) {
        setIsAuthenticated(true)
        setUser(response.data.user)
        if (response.data.is_new_user) {
          setIsNewUser(true)
          setShowWelcomeModal(true)
        }
      } else {
        setIsAuthenticated(false)
        setUser(null)
        setIsNewUser(false)
        setShowWelcomeModal(false)
      }
    } catch (error) {
      console.error('Auth check error:', error)
      setIsAuthenticated(false)
      setUser(null)
      setIsNewUser(false)
      setShowWelcomeModal(false)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      setIsAuthenticated(false)
      setUser(null)
    } catch (error) {
      console.error('Logout error:', error)
      // Still clear the state even if API call fails
      setIsAuthenticated(false)
      setUser(null)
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
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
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
              <Sidebar onLogout={handleLogout} />
              <div className="flex-1 overflow-auto">
                <Routes>
                  <Route path="/" element={<Home user={user} />} />
                  <Route path="/hotels" element={<Hotels />} />
                  <Route path="/hotels/:id" element={<HotelDetail />} />
                  <Route path="/payment" element={<Payment />} />
                  <Route path="/payment-success" element={<PaymentSuccess />} />
                  <Route path="/restaurants" element={<Restaurants />} />
                  <Route path="/restaurants/:id" element={<RestaurantDetail />} />
                  <Route path="/attractions" element={<Attractions />} />
                  <Route path="/attractions/:id" element={<AttractionDetail />} />
                  <Route path="/my-bookings" element={<MyBookings />} />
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

