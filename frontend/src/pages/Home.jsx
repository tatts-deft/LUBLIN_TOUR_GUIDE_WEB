import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { search } from '../services/api'
import HeroBanner from '../components/HeroBanner'
import WelcomeModal from '../components/WelcomeModal'

const Home = ({ user }) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showWelcomeModal, setShowWelcomeModal] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    // Check if user is coming from registration/login with isNewUser flag
    if (location.state?.isNewUser) {
      setShowWelcomeModal(true)
      // Clear the state
      navigate(location.pathname, { replace: true })
    }
  }, [location, navigate])

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    setLoading(true)
    try {
      const results = await search(searchQuery)
      setSearchResults(results)
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleResultClick = (type, id) => {
    navigate(`/${type}/${id}`)
    setSearchResults(null)
    setSearchQuery('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 ml-20">
      {/* Welcome Modal */}
      {showWelcomeModal && user && (
        <WelcomeModal
          user={user}
          isNewUser={location.state?.isNewUser || false}
          onClose={() => setShowWelcomeModal(false)}
        />
      )}

      {/* Welcome message - Top right */}
      {user && (
        <div className="absolute top-4 right-8 z-40">
          <div className="backdrop-blur-xl bg-white/60 rounded-full px-6 py-3 shadow-lg border border-white/40 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-800/90 flex items-center justify-center text-white font-semibold text-sm">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <p className="text-sm text-gray-700">
              Welcome back, <span className="font-semibold text-gray-900">{user.username}</span>
            </p>
          </div>
        </div>
      )}
      
      {/* Hero Banner with Animation */}
      <HeroBanner />
      
      <div className="max-w-4xl mx-auto p-8">

        <div id="search-section" className="backdrop-blur-xl bg-white/40 rounded-2xl shadow-xl p-6 mb-8 border border-white/30">
          <form onSubmit={handleSearch} className="flex gap-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hotels, restaurants, attractions..."
              className="flex-1 px-4 py-3 backdrop-blur-md bg-white/60 border border-gray-200/50 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-300 focus:bg-white/80 text-gray-800 placeholder-gray-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="backdrop-blur-md bg-gray-800/90 text-white px-8 py-3 rounded-full hover:bg-gray-900 transition-all transform hover:scale-105 disabled:opacity-50 shadow-lg border border-gray-700/30"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {searchResults && (
            <div className="mt-6 space-y-4">
              {searchResults.hotels.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-2">Hotels</h3>
                  {searchResults.hotels.map((hotel) => (
                    <div
                      key={hotel.id}
                      onClick={() => handleResultClick('hotels', hotel.id)}
                      className="p-3 backdrop-blur-md bg-white/50 rounded-xl cursor-pointer hover:bg-white/70 transition-all mb-2 border border-white/30 shadow-sm"
                    >
                      <p className="font-medium text-gray-800">{hotel.name}</p>
                      <p className="text-sm text-gray-600">{hotel.address}</p>
                    </div>
                  ))}
                </div>
              )}

              {searchResults.restaurants.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-2">Restaurants</h3>
                  {searchResults.restaurants.map((restaurant) => (
                    <div
                      key={restaurant.id}
                      onClick={() => handleResultClick('restaurants', restaurant.id)}
                      className="p-3 backdrop-blur-md bg-white/50 rounded-xl cursor-pointer hover:bg-white/70 transition-all mb-2 border border-white/30 shadow-sm"
                    >
                      <p className="font-medium text-gray-800">{restaurant.name}</p>
                      <p className="text-sm text-gray-600">{restaurant.address}</p>
                    </div>
                  ))}
                </div>
              )}

              {searchResults.attractions.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-2">Attractions</h3>
                  {searchResults.attractions.map((attraction) => (
                    <div
                      key={attraction.id}
                      onClick={() => handleResultClick('attractions', attraction.id)}
                      className="p-3 backdrop-blur-md bg-white/50 rounded-xl cursor-pointer hover:bg-white/70 transition-all mb-2 border border-white/30 shadow-sm"
                    >
                      <p className="font-medium text-gray-800">{attraction.name}</p>
                      <p className="text-sm text-gray-600">{attraction.address}</p>
                    </div>
                  ))}
                </div>
              )}

              {searchResults.hotels.length === 0 && 
               searchResults.restaurants.length === 0 && 
               searchResults.attractions.length === 0 && (
                <p className="text-gray-500 text-center py-4">No results found</p>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            onClick={() => navigate('/hotels')}
            className="backdrop-blur-xl bg-white/40 rounded-2xl shadow-xl p-6 cursor-pointer hover:bg-white/60 transition-all transform hover:scale-105 border border-white/30 group"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2 text-gray-800">Hotels</h2>
            <p className="text-gray-600 text-sm">Find the perfect place to stay</p>
          </div>

          <div
            onClick={() => navigate('/restaurants')}
            className="backdrop-blur-xl bg-white/40 rounded-2xl shadow-xl p-6 cursor-pointer hover:bg-white/60 transition-all transform hover:scale-105 border border-white/30 group"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2 text-gray-800">Restaurants</h2>
            <p className="text-gray-600 text-sm">Discover amazing dining experiences</p>
          </div>

          <div
            onClick={() => navigate('/attractions')}
            className="backdrop-blur-xl bg-white/40 rounded-2xl shadow-xl p-6 cursor-pointer hover:bg-white/60 transition-all transform hover:scale-105 border border-white/30 group"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2 text-gray-800">Attractions</h2>
            <p className="text-gray-600 text-sm">Explore Lublin's best sights</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home

