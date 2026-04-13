import { useNavigate } from 'react-router-dom'
import { useLottie } from 'lottie-react'
import TravellerAnimation from '../assets/traveller.json'

const HeroBanner = () => {
  const navigate = useNavigate()

  const options = {
    animationData: TravellerAnimation,
    loop: true,
    autoplay: true,
  }

  const { View } = useLottie(options)

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-gray-50 min-h-[80vh] flex items-center justify-center">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(0,0,0,0.1) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>
      
      <div className="relative max-w-7xl mx-auto px-8 py-16 md:py-24 w-full">
        <div className="flex flex-col items-center justify-center text-center">
          {/* Glassmorphism Card with Animation */}
          <div className="w-full max-w-4xl mb-8 backdrop-blur-xl bg-white/30 rounded-3xl p-8 md:p-12 shadow-2xl border border-white/20">
            {/* Lottie Animation - Smaller and centered */}
            <div className="w-full max-w-md mx-auto mb-8">
              <div className="scale-75 md:scale-90">
                {View}
              </div>
            </div>
            
            {/* Text content with glassmorphism */}
            <div className="z-10 max-w-3xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-light mb-4 text-gray-800 tracking-wide">
                Your Ultimate Tour Guide
              </h2>
              <p className="text-lg md:text-xl mb-8 text-gray-600 font-light">
                Discover the best hotels, restaurants, and attractions in beautiful Lublin, Poland
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => {
                    const searchSection = document.getElementById('search-section')
                    if (searchSection) {
                      searchSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                  }}
                  className="backdrop-blur-md bg-white/80 text-gray-800 px-8 py-3 rounded-full font-medium hover:bg-white/90 transition-all transform hover:scale-105 shadow-lg border border-white/50 flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Start Exploring
                </button>
                <button
                  onClick={() => navigate('/about')}
                  className="backdrop-blur-md bg-transparent border-2 border-gray-300 text-gray-700 px-8 py-3 rounded-full font-medium hover:bg-white/50 transition-all transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Learn More
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HeroBanner

