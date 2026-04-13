import { useEffect } from 'react'

const WelcomeModal = ({ user, onClose, isNewUser }) => {
  useEffect(() => {
    // Auto-close after 10 seconds
    const timer = setTimeout(() => {
      onClose()
    }, 10000)

    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="backdrop-blur-xl bg-white/90 rounded-2xl shadow-2xl max-w-2xl w-full border border-white/30 animate-in fade-in zoom-in duration-300">
        <div className="p-8">
          <div className="text-center mb-6">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              {isNewUser ? `Welcome to Lublin Tour Guide, ${user?.username}!` : `Welcome back, ${user?.username}!`}
            </h2>
            {isNewUser && (
              <p className="text-gray-600">
                We're excited to help you explore Lublin!
              </p>
            )}
          </div>

          {isNewUser && (
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 mb-6 border border-blue-200/50">
              <h3 className="font-semibold text-lg text-gray-800 mb-4">Get Started:</h3>
              <div className="space-y-3 text-left">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold flex-shrink-0 mt-0.5">1</div>
                  <div>
                    <p className="font-medium text-gray-800">Browse & Search</p>
                    <p className="text-sm text-gray-600">Use the search bar or explore Hotels, Restaurants, and Attractions</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold flex-shrink-0 mt-0.5">2</div>
                  <div>
                    <p className="font-medium text-gray-800">Book Hotels</p>
                    <p className="text-sm text-gray-600">Book your stay with secure payment and instant email confirmation</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold flex-shrink-0 mt-0.5">3</div>
                  <div>
                    <p className="font-medium text-gray-800">Navigate</p>
                    <p className="text-sm text-gray-600">Get real-time directions with walking or driving options</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold flex-shrink-0 mt-0.5">4</div>
                  <div>
                    <p className="font-medium text-gray-800">Manage Bookings</p>
                    <p className="text-sm text-gray-600">View all your bookings in "My Bookings" from the sidebar</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-4 justify-center">
            <button
              onClick={onClose}
              className="backdrop-blur-md bg-gray-800/90 text-white px-8 py-3 rounded-full hover:bg-gray-900 transition-all transform hover:scale-105 shadow-lg font-medium"
            >
              {isNewUser ? "Let's Explore!" : 'Continue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WelcomeModal

