import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../services/auth'
import loginBg from '../assets/loginbg.jpg'

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await login(username, password)
      if (response && response.data) {
        const isNewUser = response.data.is_new_user || false
        // Wait for auth status to update before navigating
        await onLogin()
        navigate('/', { state: { isNewUser } })
      } else {
        setError('Invalid response from server')
      }
    } catch (err) {
      console.error('Login error:', err)
      const errorMessage = err.response?.data?.error || err.message || 'Login failed. Please check your credentials and try again.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div 
      className="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat relative"
      style={{
        backgroundImage: `url('${loginBg}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <div className="relative backdrop-blur-xl bg-white/20 p-8 rounded-2xl shadow-xl w-full max-w-md border border-white/30">
        <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">Login</h2>
        {error && <div className="bg-red-100/80 backdrop-blur-sm text-red-700 p-3 rounded-lg mb-4 border border-red-200/50">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2 font-medium">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/60 border border-gray-200/50 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-300 focus:bg-white/80 text-gray-800 placeholder-gray-500"
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 mb-2 font-medium">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/60 border border-gray-200/50 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-300 focus:bg-white/80 text-gray-800 placeholder-gray-500"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full backdrop-blur-md bg-gray-800/90 text-white px-8 py-3 rounded-full hover:bg-gray-900 transition-all transform hover:scale-105 disabled:opacity-50 shadow-lg border border-gray-700/30 font-medium"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="mt-4 text-center text-gray-600">
          Don't have an account?{' '}
          <Link to="/register" className="text-gray-800 font-semibold hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login



