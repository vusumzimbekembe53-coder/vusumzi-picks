
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

const Login = () => {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      })

      if (!response.success || !response.token || !response.user) {
        throw new Error(response.message || 'Login failed.')
      }

      // Clear any previous account session.
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('user')

      // Save the new account session.
      const storage = rememberMe ? localStorage : sessionStorage

      storage.setItem('token', response.token)
      storage.setItem('user', JSON.stringify(response.user))

      // Switch CartContext to this customer's cart.
      window.dispatchEvent(
        new Event('vusumzipicks-auth-change')
      )

      // Check this customer's saved cart, not the previous guest cart.
      const userId = response.user.id || response.user._id

      const userCartKey = `vusumzipicks-cart:user:${userId}`

      let userCart = []

      try {
        userCart = JSON.parse(
          localStorage.getItem(userCartKey) || '[]'
        )
      } catch {
        userCart = []
      }

      // Redirect administrators to their dashboard.
if (response.user.role === 'admin') {
  navigate('/admin')
  return
}

// Preserve customer cart redirection.
navigate(userCart.length > 0 ? '/checkout' : '/')

    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="flex min-h-screen items-center justify-center bg-[#F5F3EB] px-4 py-16">
      <div className="grid w-full max-w-5xl overflow-hidden bg-white shadow-sm md:grid-cols-2">

        {/* Left panel */}
        <div className="flex flex-col justify-center bg-[#333C32] px-8 py-16 text-[#F5F3EB] sm:px-12">
          <p className="text-xs uppercase tracking-[0.3em] text-[#A8AA91]">
            Welcome home
          </p>

          <h1 className="mt-6 font-serif text-4xl leading-tight sm:text-5xl">
            Furniture that makes a space feel like yours.
          </h1>

          <p className="mt-6 max-w-sm leading-7 text-[#E1E0D6]">
            Sign in to access your account, keep track of your orders and
            make your next furniture purchase a little easier.
          </p>

          <div className="mt-12 border-t border-[#66715A] pt-6">
            <p className="font-serif text-xl">
              Vusumzipicks
            </p>
            <p className="mt-2 text-xs tracking-wider text-[#A8AA91]">
              NATURAL LIVING. THOUGHTFULLY DESIGNED.
            </p>
          </div>
        </div>

        {/* Login form */}
        <div className="flex flex-col justify-center px-8 py-14 sm:px-12">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-[#A8AA91]">
              Your account
            </p>

            <h2 className="mt-3 font-serif text-3xl text-[#333C32]">
              Sign in
            </h2>

            <p className="mt-3 text-sm text-[#66715A]">
              Enter your details to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-9 space-y-6">

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm text-[#333C32]"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full border border-[#DAD8CE] bg-[#FDFCF9] px-4 py-3 text-sm outline-none transition focus:border-[#66715A]"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label
                  htmlFor="password"
                  className="text-sm text-[#333C32]"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs text-[#66715A] hover:text-[#333C32]"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full border border-[#DAD8CE] bg-[#FDFCF9] px-4 py-3 pr-20 text-sm outline-none transition focus:border-[#66715A]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#66715A] hover:text-[#333C32]"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 text-sm text-[#66715A]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 accent-[#66715A]"
              />
              Remember me
            </label>

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#66715A] px-6 py-4 text-sm uppercase tracking-[0.15em] text-white transition hover:bg-[#333C32] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>

          </form>

          <div className="mt-8 border-t border-[#E3E1D7] pt-6 text-center">
            <p className="text-sm text-[#66715A]">
              Don't have an account?
            </p>

            <Link
              to="/register"
              className="mt-2 inline-block text-sm font-medium text-[#333C32] underline underline-offset-4 hover:text-[#66715A]"
            >
              Create an account
            </Link>
          </div>
        </div>

      </div>
    </section>
  )
}

export default Login
