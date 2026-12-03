
import React, { useState } from 'react'
import { Link } from 'react-router-dom'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    setMessage('')
    setError('')

    // Password reset will be connected to the backend later.
    setMessage('Password reset requests are not connected yet.')
  }

  return (
    <section className="flex min-h-screen items-center justify-center bg-[#F5F3EB] px-4 py-16">
      <div className="grid w-full max-w-5xl overflow-hidden bg-white shadow-sm md:grid-cols-2">

        {/* Left panel */}
        <div className="flex flex-col justify-center bg-[#333C32] px-8 py-16 text-[#F5F3EB] sm:px-12">
          <p className="text-xs uppercase tracking-[0.3em] text-[#A8AA91]">
            Account assistance
          </p>

          <h1 className="mt-6 font-serif text-4xl leading-tight sm:text-5xl">
            We're here to help you get back in.
          </h1>

          <p className="mt-6 max-w-sm leading-7 text-[#E1E0D6]">
            Forgotten your password? Don't worry. Enter the email address
            associated with your account and we'll help you regain access.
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

        {/* Reset request form */}
        <div className="flex flex-col justify-center px-8 py-14 sm:px-12">
          <p className="text-sm uppercase tracking-[0.2em] text-[#A8AA91]">
            Password recovery
          </p>

          <h2 className="mt-3 font-serif text-3xl text-[#333C32]">
            Forgot Password?
          </h2>

          <p className="mt-4 text-sm leading-6 text-[#66715A]">
            Enter your registered email address. If an account exists,
            you'll be able to request a password-reset link.
          </p>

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
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setMessage('')
                  setError('')
                }}
                placeholder="you@example.com"
                required
                className="w-full border border-[#DAD8CE] bg-[#FDFCF9] px-4 py-3 text-sm outline-none transition focus:border-[#66715A]"
              />
            </div>

            {message && (
              <p
                role="status"
                className="border border-[#DCE4D6] bg-[#F1F4ED] p-4 text-sm text-[#526348]"
              >
                {message}
              </p>
            )}

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-[#66715A] px-6 py-4 text-sm uppercase tracking-[0.15em] text-white transition hover:bg-[#333C32]"
            >
              Request Reset Link
            </button>
          </form>

          <div className="mt-8 border-t border-[#E3E1D7] pt-6 text-center">
            <Link
              to="/login"
              className="text-sm font-medium text-[#333C32] underline underline-offset-4 hover:text-[#66715A]"
            >
              Back to Sign In
            </Link>
          </div>
        </div>

      </div>
    </section>
  )
}

export default ForgotPassword
