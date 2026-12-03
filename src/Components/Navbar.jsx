
import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'

const Navbar = () => {
  const [open, setOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  const location = useLocation()
  const navigate = useNavigate()

  const { cartCount } = useCart()

  // Check customer authentication
  useEffect(() => {
    const token =
      localStorage.getItem('token') ||
      sessionStorage.getItem('token')

    setIsLoggedIn(Boolean(token))
  }, [location.pathname])

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'Our Story', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ]

  const closeMenu = () => setOpen(false)

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')

    // Tell CartContext to switch back to the guest cart
    window.dispatchEvent(
      new Event('vusumzipicks-auth-change')
    )

    setIsLoggedIn(false)
    closeMenu()
    navigate('/')
  }

  return (
    <header className="relative z-50 font-sans">

      {/* ANNOUNCEMENT BAR */}
      <div className="bg-[#333C32] text-[#F5F3EB] text-center py-2 px-4">
        <p className="text-xs md:text-sm tracking-wide animate-marquee">
          A little something for your home. Come and have a look.
        </p>
      </div>

      {/* MAIN NAVBAR */}
      <nav className="bg-[#F5F3EB] border-b border-[#A8AA91]/40">

        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-5 flex items-center justify-between">

          {/* BRAND LOGO */}
          <Link
            to="/"
            onClick={closeMenu}
            className="text-[#333C32] font-serif text-2xl md:text-3xl font-bold tracking-tight"
          >
            Vusumzipicks
            <span className="text-[#66715A]">.</span>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm transition duration-300 relative
                  ${
                    location.pathname === link.path
                      ? 'text-[#66715A] font-semibold'
                      : 'text-[#555B50] hover:text-[#B78C6C]'
                  }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* DESKTOP ACTIONS */}
          <div className="hidden md:flex items-center gap-5">

            <Link
              to={isLoggedIn ? '/account' : '/login'}
              className="text-sm text-[#333C32] hover:text-[#66715A] transition"
            >
              My Account
            </Link>

            {isLoggedIn && (
              <button
                onClick={handleLogout}
                className="text-sm text-[#333C32] hover:text-[#B78C6C] transition"
              >
                Logout
              </button>
            )}

            <Link
              to="/cart"
              className="relative text-[#333C32] hover:text-[#66715A] transition"
              aria-label={`Shopping cart, ${cartCount} items`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="23"
                height="23"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 3h2l2.4 12.4a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 2-1.6L22 7H6" />
                <circle cx="10" cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
              </svg>

              {cartCount > 0 && (
                <span className="absolute -top-2 -right-3 min-w-5 h-5 px-1 rounded-full bg-[#B78C6C] text-white text-[10px] flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>

          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden text-[#333C32] p-2"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>

        </div>

        {/* MOBILE NAVIGATION */}
        {open && (
          <div className="md:hidden bg-[#F5F3EB] border-t border-[#A8AA91]/40 px-6 py-6 space-y-5">

            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={closeMenu}
                className={`block text-sm transition
                  ${
                    location.pathname === link.path
                      ? 'text-[#66715A] font-semibold'
                      : 'text-[#333C32] hover:text-[#B78C6C]'
                  }`}
              >
                {link.name}
              </Link>
            ))}

            <div className="border-t border-[#A8AA91]/40 pt-5 flex items-center justify-between">

              <div className="flex items-center gap-5">
                <Link
                  to={isLoggedIn ? '/account' : '/login'}
                  onClick={closeMenu}
                  className="text-sm text-[#333C32]"
                >
                  My Account
                </Link>

                {isLoggedIn && (
                  <button
                    onClick={handleLogout}
                    className="text-sm text-[#B78C6C]"
                  >
                    Logout
                  </button>
                )}
              </div>

              <Link
                to="/cart"
                onClick={closeMenu}
                className="text-sm text-[#66715A] font-semibold"
              >
                Shopping Cart ({cartCount}) →
              </Link>

            </div>

          </div>
        )}

      </nav>

    </header>
  )
}

export default Navbar
