
import React, { useState } from 'react'
import { Link } from 'react-router-dom'

const Footer = () => {
  const [email, setEmail] = useState('')
  const [subscribe, setSubscribe] = useState(false)

  const handleSubscribe = (e) => {
    e.preventDefault()

    if (!email.trim()) return

    // Frontend demonstration only.
    // Connect this to your backend to save subscribers.
    setSubscribe(true)
  }

  return (
    <footer className="bg-[#F5F3EB] text-[#333C32]">

      {/* Newsletter */}
      <section className="px-6 py-16 md:py-20 text-center">
        <p className="text-[#66715A] text-sm uppercase tracking-[0.2em] mb-4">
          Stay in touch
        </p>

        <h2 className="font-serif text-3xl md:text-4xl max-w-2xl mx-auto leading-tight">
          A little inspiration for your home.
        </h2>

        <p className="text-[#666B60] max-w-lg mx-auto mt-4 leading-relaxed">
          Sign up to hear about new furniture, fresh ideas, and pieces
          we're excited to share with you.
        </p>

        <form
          onSubmit={handleSubscribe}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8 max-w-lg mx-auto"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setSubscribe(false)
            }}
            placeholder="Your email address"
            aria-label="Email address"
            required
            className="w-full sm:flex-1 border border-[#A8AA91] rounded-md py-3 px-4 bg-white text-[#333C32] outline-none focus:border-[#66715A]"
          />

          <button
            type="submit"
            className="w-full sm:w-auto cursor-pointer bg-[#66715A] text-white px-7 py-3 rounded-md hover:bg-[#333C32] transition-colors duration-300"
          >
            {subscribe ? 'Subscribed ✓' : 'Subscribe'}
          </button>
        </form>

        {subscribe && (
          <p className="text-sm text-[#66715A] mt-3" role="status">
            Thank you! We're glad to have you here.
          </p>
        )}
      </section>

      {/* Footer Navigation */}
      <div className="border-t border-[#D8D8CC]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 px-6 md:px-12 py-12 max-w-7xl mx-auto">

          {/* Brand */}
          <div className="text-center sm:text-left">
            <Link
              to="/"
              className="inline-block font-serif text-2xl tracking-wide text-[#333C32] hover:text-[#66715A] transition-colors"
            >
              Vusumzipicks.
            </Link>

            <p className="text-sm text-[#666B60] mt-4 leading-relaxed max-w-sm mx-auto sm:mx-0">
              Furniture and thoughtful pieces for everyday living.
              Helping you create a home that feels like yours.
            </p>

            <p className="text-xs text-[#666B60] mt-6">
              © {new Date().getFullYear()} Vusumzipicks. All rights reserved.
            </p>
          </div>

          {/* Quick Links */}
          <div className="text-center sm:text-left">
            <h3 className="font-semibold uppercase tracking-wider text-sm mb-5">
              Explore
            </h3>

            <nav className="flex flex-col gap-3 text-sm text-[#666B60]">
              <Link to="/" className="hover:text-[#66715A] transition-colors">
                Home
              </Link>

              <Link to="/shop" className="hover:text-[#66715A] transition-colors">
                Shop
              </Link>

              <Link to="/about" className="hover:text-[#66715A] transition-colors">
                Our Story
              </Link>

              <Link to="/contact" className="hover:text-[#66715A] transition-colors">
                Contact
              </Link>

              <Link to="/cart" className="hover:text-[#66715A] transition-colors">
                Shopping Cart
              </Link>
            </nav>
          </div>

          {/* Customer Care */}
          <div className="text-center sm:text-left">
            <h3 className="font-semibold uppercase tracking-wider text-sm mb-5">
              Here to Help
            </h3>

            <div className="flex flex-col gap-3 text-sm text-[#666B60]">
              <Link to="/shipping" className="hover:text-[#66715A] transition-colors">
                Shipping & Delivery
              </Link>

              <Link to="/returns" className="hover:text-[#66715A] transition-colors">
                Returns & Exchanges
              </Link>

              <Link to="/care-guide" className="hover:text-[#66715A] transition-colors">
                Care & Maintenance
              </Link>

              <Link to="/faq" className="hover:text-[#66715A] transition-colors">
                Frequently Asked Questions
              </Link>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-[#333C32] text-[#F5F3EB] text-center text-xs tracking-wide py-5 px-4">
        Made for everyday living. Chosen with care.
      </div>

    </footer>
  )
}

export default Footer
