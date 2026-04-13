import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../services/auth'

const Register = ({ onRegister }) => {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    setLoading(true)

    try {
      const response = await register(username, email, password)
      if (response && response.data) {
        setSuccess(true)
        // Wait a moment to show success message, then update auth and navigate
        setTimeout(async () => {
          await onRegister()
          navigate('/', { state: { isNewUser: true } })
        }, 1000)
      } else {
        setError('Registration failed. Please try again.')
      }
    } catch (err) {
      console.error('Registration error:', err)
      const errorMessage = err.response?.data?.error || 
                          err.response?.data?.message || 
                          err.message || 
                          'Registration failed. Please check your details and try again.'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-gray-50">
      <div className="backdrop-blur-xl bg-white/60 p-8 rounded-2xl shadow-xl w-full max-w-md border border-white/30">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold mb-2 text-gray-800">Lublin Tour Guide</h1>
          <p className="text-gray-600">Create your account to start exploring</p>
        </div>
        {error && (
          <div className="bg-red-100/80 backdrop-blur-sm text-red-700 p-3 rounded-lg mb-4 border border-red-200/50">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-100/80 backdrop-blur-sm text-green-700 p-3 rounded-lg mb-4 border border-green-200/50">
            Registration successful! Welcome to Lublin Tour Guide, {username}!
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/60 border border-gray-200/50 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-300 focus:bg-white/80 text-gray-800 placeholder-gray-500"
              placeholder="Enter your username"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2 font-medium">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 backdrop-blur-md bg-white/60 border border-gray-200/50 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-300 focus:bg-white/80 text-gray-800 placeholder-gray-500"
              placeholder="Enter your email"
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
              placeholder="Enter your password"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading || success}
            className="w-full backdrop-blur-md bg-gray-800/90 text-white px-8 py-3 rounded-full hover:bg-gray-900 transition-all transform hover:scale-105 disabled:opacity-50 shadow-lg border border-gray-700/30 font-medium"
          >
            {loading ? 'Registering...' : success ? 'Registered!' : 'Create Account'}
          </button>
        </form>
        <p className="mt-4 text-center text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register



