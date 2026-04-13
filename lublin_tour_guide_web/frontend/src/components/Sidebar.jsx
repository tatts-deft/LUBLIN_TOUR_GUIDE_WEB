import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { logout } from '../services/auth'
import { useNavigate } from 'react-router-dom'

const Sidebar = () => {
  const [isExpanded, setIsExpanded] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const menuItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/hotels', label: 'Hotels', icon: '🏨' },
    { path: '/restaurants', label: 'Restaurants', icon: '🍽️' },
    { path: '/attractions', label: 'Attractions', icon: '🎯' },
    { path: '/about', label: 'About', icon: 'ℹ️' }
  ]

  return (
    <div className={`bg-blue-900 text-white transition-all duration-300 ${isExpanded ? 'w-64' : 'w-20'} flex flex-col h-screen fixed left-0 top-0 z-50`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-4 text-left hover:bg-blue-800 transition-colors"
      >
        <span className="text-2xl">{isExpanded ? '✕' : '☰'}</span>
      </button>
      
      <nav className="flex-1 overflow-y-auto">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center p-4 hover:bg-blue-800 transition-colors ${
              location.pathname === item.path ? 'bg-blue-700' : ''
            }`}
          >
            <span className="text-2xl mr-3">{item.icon}</span>
            {isExpanded && <span className="text-lg">{item.label}</span>}
          </Link>
        ))}
      </nav>
      
      <button
        onClick={handleLogout}
        className="p-4 text-left hover:bg-blue-800 transition-colors border-t border-blue-700"
      >
        <span className="text-2xl mr-3">🚪</span>
        {isExpanded && <span className="text-lg">Logout</span>}
      </button>
    </div>
  )
}

export default Sidebar

