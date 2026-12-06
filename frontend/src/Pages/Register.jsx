
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

const Register = () => {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })

  const [error, setError] = useState('')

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

    if (formData.password !== formData.confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    if (formData.password.length < 8) {
      setError('Your password must contain at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      const response = await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone.trim(),
          password: formData.password,
        }),
      })

      if (!response.success || !response.token || !response.user) {
        throw new Error(response.message || 'Registration failed.')
      }

      // Clear any previous account session.
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('user')

      // Save the newly registered customer.
      localStorage.setItem('token', response.token)
      localStorage.setItem('user', JSON.stringify(response.user))

      // Switch CartContext to the new customer's cart.
      window.dispatchEvent(
        new Event('vusumzipicks-auth-change')
      )

      // New customers start with their own empty cart.
      navigate('/')

    } catch (err) {
      setError(err.message || 'Unable to create your account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="min-h-screen bg-[#F5F3EB] px-4 py-16">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden bg-white shadow-sm md:grid-cols-2">

        {/* Left panel */}
        <div className="flex flex-col justify-center bg-[#333C32] px-8 py-16 text-[#F5F3EB] sm:px-12">
          <p className="text-xs uppercase tracking-[0.3em] text-[#A8AA91]">
            Welcome to Vusumzipicks
          </p>

          <h1 className="mt-6 font-serif text-4xl leading-tight sm:text-5xl">
            Make yourself at home.
          </h1>

          <p className="mt-6 max-w-sm leading-7 text-[#E1E0D6]">
            Create an account to make ordering easier, keep track of your
            purchases and stay connected with your furniture collection.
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

        {/* Registration form */}
        <div className="px-8 py-14 sm:px-12">
          <p className="text-sm uppercase tracking-[0.2em] text-[#A8AA91]">
            Create your account
          </p>

          <h2 className="mt-3 font-serif text-3xl text-[#333C32]">
            Join us
          </h2>

          <p className="mt-3 text-sm text-[#66715A]">
            Fill in your details to get started.
          </p>

          <form onSubmit={handleSubmit} className="mt-9 space-y-5">

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className="mb-2 block text-sm text-[#333C32]">
                  First Name
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="First name"
                  required
                  className="w-full border border-[#DAD8CE] bg-[#FDFCF9] px-4 py-3 text-sm outline-none focus:border-[#66715A]"
                />
              </div>

              <div>
                <label htmlFor="lastName" className="mb-2 block text-sm text-[#333C32]">
                  Last Name
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  autoComplete="family-name"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Last name"
                  required
                  className="w-full border border-[#DAD8CE] bg-[#FDFCF9] px-4 py-3 text-sm outline-none focus:border-[#66715A]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm text-[#333C32]">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className="w-full border border-[#DAD8CE] bg-[#FDFCF9] px-4 py-3 text-sm outline-none focus:border-[#66715A]"
              />
            </div>

            <div>
              <label htmlFor="phone" className="mb-2 block text-sm text-[#333C32]">
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+27"
                required
                className="w-full border border-[#DAD8CE] bg-[#FDFCF9] px-4 py-3 text-sm outline-none focus:border-[#66715A]"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm text-[#333C32]">
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="At least 8 characters"
                  minLength={8}
                  required
                  className="w-full border border-[#DAD8CE] bg-[#FDFCF9] px-4 py-3 pr-20 text-sm outline-none focus:border-[#66715A]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#66715A]"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-2 block text-sm text-[#333C32]">
                Confirm Password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  required
                  className="w-full border border-[#DAD8CE] bg-[#FDFCF9] px-4 py-3 pr-20 text-sm outline-none focus:border-[#66715A]"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#66715A]"
                >
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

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
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

          </form>

          <div className="mt-8 border-t border-[#E3E1D7] pt-6 text-center">
            <p className="text-sm text-[#66715A]">
              Already have an account?
            </p>

            <Link
              to="/login"
              className="mt-2 inline-block text-sm font-medium text-[#333C32] underline underline-offset-4 hover:text-[#66715A]"
            >
              Sign in
            </Link>
          </div>
        </div>

      </div>
    </section>
  )
}

export default Register
