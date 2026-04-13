import { useNavigate } from 'react-router-dom'

const About = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8 ml-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-blue-900 mb-8">About Lublin Tour Guide</h1>
        
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-2xl font-semibold mb-4">Welcome to Lublin!</h2>
          <p className="text-gray-700 mb-4">
            Lublin Tour Guide is your comprehensive companion for exploring the beautiful city of Lublin, Poland. 
            Whether you're planning a visit or already here, our platform helps you discover the best hotels, 
            restaurants, and attractions that this historic city has to offer.
          </p>
          
          <h3 className="text-xl font-semibold mb-3 mt-6">Features</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-2 mb-4">
            <li>Browse and book hotels with instant email confirmations</li>
            <li>Discover amazing restaurants serving local and international cuisine</li>
            <li>Explore historical attractions and cultural sites</li>
            <li>Real-time navigation with walking and driving directions</li>
            <li>Interactive maps for all locations</li>
            <li>Search functionality to quickly find what you're looking for</li>
          </ul>

          <h3 className="text-xl font-semibold mb-3 mt-6">About Lublin</h3>
          <p className="text-gray-700 mb-4">
            Lublin is one of Poland's oldest cities, with a rich history dating back to the 6th century. 
            It's known for its beautiful Old Town, historic Lublin Castle, and vibrant cultural scene. 
            The city offers a perfect blend of medieval architecture and modern amenities, making it an 
            ideal destination for tourists and travelers.
          </p>

          <h3 className="text-xl font-semibold mb-3 mt-6">Contact</h3>
          <p className="text-gray-700">
            For any questions or support, please contact us through the application or visit our website.
          </p>
        </div>

        <div className="text-center">
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Continue Exploring
          </button>
        </div>
      </div>
    </div>
  )
}

export default About

