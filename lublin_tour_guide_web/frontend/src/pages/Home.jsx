import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { search } from '../services/api'

const Home = ({ user }) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8 ml-20">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-blue-900 mb-4">I ❤️ Lublin</h1>
          <p className="text-xl text-gray-600">Your Ultimate Tour Guide</p>
          {user && <p className="text-lg text-gray-500 mt-2">Welcome, {user.username}!</p>}
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <form onSubmit={handleSearch} className="flex gap-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hotels, restaurants, attractions..."
              className="flex-1 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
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
                      className="p-3 bg-gray-50 rounded cursor-pointer hover:bg-gray-100 transition-colors mb-2"
                    >
                      <p className="font-medium">{hotel.name}</p>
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
                      className="p-3 bg-gray-50 rounded cursor-pointer hover:bg-gray-100 transition-colors mb-2"
                    >
                      <p className="font-medium">{restaurant.name}</p>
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
                      className="p-3 bg-gray-50 rounded cursor-pointer hover:bg-gray-100 transition-colors mb-2"
                    >
                      <p className="font-medium">{attraction.name}</p>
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
            className="bg-white rounded-lg shadow-lg p-6 cursor-pointer hover:shadow-xl transition-shadow"
          >
            <div className="text-4xl mb-4">🏨</div>
            <h2 className="text-xl font-semibold mb-2">Hotels</h2>
            <p className="text-gray-600">Find the perfect place to stay</p>
          </div>

          <div
            onClick={() => navigate('/restaurants')}
            className="bg-white rounded-lg shadow-lg p-6 cursor-pointer hover:shadow-xl transition-shadow"
          >
            <div className="text-4xl mb-4">🍽️</div>
            <h2 className="text-xl font-semibold mb-2">Restaurants</h2>
            <p className="text-gray-600">Discover amazing dining experiences</p>
          </div>

          <div
            onClick={() => navigate('/attractions')}
            className="bg-white rounded-lg shadow-lg p-6 cursor-pointer hover:shadow-xl transition-shadow"
          >
            <div className="text-4xl mb-4">🎯</div>
            <h2 className="text-xl font-semibold mb-2">Attractions</h2>
            <p className="text-gray-600">Explore Lublin's best sights</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home

