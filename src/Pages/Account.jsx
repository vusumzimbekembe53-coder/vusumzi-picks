
import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

const emptyProfile = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  province: '',
  postalCode: '',
}

const Account = () => {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(emptyProfile)
  const [orders, setOrders] = useState([])

  const [loading, setLoading] = useState(true)
  const [redirecting, setRedirecting] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const notifyAuthChange = () => {
    window.dispatchEvent(
      new Event('vusumzipicks-auth-change')
    )
  }

  // Load the account and check the user's role first.
  useEffect(() => {
    let isMounted = true

    const fetchAccount = async () => {
      const token =
        localStorage.getItem('token') ||
        sessionStorage.getItem('token')

      if (!token) {
        navigate('/login', { replace: true })
        return
      }

      try {
        setLoading(true)
        setError('')

        // Always verify the user's role with the backend.
        const profileResponse = await api('/auth/me')
        const authenticatedUser = profileResponse.user

        if (!authenticatedUser) {
          throw new Error('Unable to retrieve your account details.')
        }

        // Admins must use the admin dashboard, not the customer account.
        if (authenticatedUser.role === 'admin') {
          if (isMounted) {
            setRedirecting(true)
          }

          navigate('/admin', { replace: true })
          return
        }

        if (isMounted) {
          setUser(authenticatedUser)

          setProfile({
            ...emptyProfile,
            ...authenticatedUser,
          })
        }

        // Only customers should load their personal order history.
        const ordersResponse = await api('/orders/myorders')

        const customerOrders =
          ordersResponse.orders ||
          ordersResponse.data?.orders ||
          (Array.isArray(ordersResponse.data)
            ? ordersResponse.data
            : [])

        if (isMounted) {
          setOrders(
            Array.isArray(customerOrders)
              ? customerOrders
              : []
          )
        }
      } catch (err) {
        console.error('Failed to load account:', err)

        if (!isMounted) return

        setError(err.message || 'Unable to load your account.')

        const message = err.message?.toLowerCase() || ''

        if (
          message.includes('token') ||
          message.includes('authorized') ||
          message.includes('access denied')
        ) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          sessionStorage.removeItem('token')
          sessionStorage.removeItem('user')

          notifyAuthChange()
          navigate('/login', { replace: true })
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchAccount()

    return () => {
      isMounted = false
    }
  }, [navigate])

  const handleChange = (e) => {
    const { name, value } = e.target

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await api('/auth/me', {
        method: 'PUT',
        body: JSON.stringify(profile),
      })

      const updatedUser = response.user

      setUser(updatedUser)

      setProfile({
        ...emptyProfile,
        ...updatedUser,
      })

      if (localStorage.getItem('user')) {
        localStorage.setItem(
          'user',
          JSON.stringify(updatedUser)
        )
      }

      if (sessionStorage.getItem('user')) {
        sessionStorage.setItem(
          'user',
          JSON.stringify(updatedUser)
        )
      }

      setEditing(false)
      setSuccess('Your account details have been updated.')
    } catch (err) {
      setError(err.message || 'Could not update your account.')
    } finally {
      setSaving(false)
    }
  }

  const handleCancelEdit = () => {
    setProfile({
      ...emptyProfile,
      ...user,
    })

    setEditing(false)
    setError('')
    setSuccess('')
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')

    notifyAuthChange()

    navigate('/', { replace: true })
  }

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
    }).format(price || 0)

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-ZA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })

  const getStatusStyle = (status) => {
    const styles = {
      pending: 'bg-amber-100 text-amber-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      paid: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      refunded: 'bg-gray-200 text-gray-700',
    }

    return styles[status?.toLowerCase()] || 'bg-gray-100 text-gray-700'
  }

  const inputClass =
    'w-full border border-[#D9D8CE] bg-[#FDFCF8] px-4 py-3 text-sm text-[#333C32] outline-none focus:border-[#66715A] transition'

  const renderField = (label, name, type = 'text') => (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-xs uppercase tracking-wider text-[#77796D]"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={profile[name] || ''}
        onChange={handleChange}
        className={inputClass}
        required={['firstName', 'lastName', 'email', 'phone'].includes(name)}
      />
    </div>
  )

  if (loading || redirecting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F3EB]">
        <p className="text-[#66715A]">
          {redirecting
            ? 'Redirecting to your admin dashboard...'
            : 'Loading your account...'}
        </p>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-[#F5F3EB] px-5 py-12 md:px-12">
      <div className="mx-auto max-w-6xl">

        {/* Customer Account Header */}
        <div className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-2 text-sm uppercase tracking-[0.2em] text-[#A8AA91]">
              My Account
            </p>

            <h1 className="font-serif text-3xl text-[#333C32] md:text-4xl">
              Welcome back{user?.firstName ? `, ${user.firstName}` : ''}
            </h1>

            <p className="mt-2 text-[#77796D]">
              Manage your details and keep track of your orders.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="border border-[#66715A] px-6 py-3 text-sm text-[#66715A] transition hover:bg-[#66715A] hover:text-white"
          >
            Log Out
          </button>
        </div>

        {error && (
          <div className="mb-6 border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 border border-green-200 bg-green-50 p-4 text-green-800">
            {success}
          </div>
        )}

        {/* Personal Information */}
        <section className="mb-10 bg-white p-6 md:p-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-serif text-xl text-[#333C32]">
                Personal Information
              </h2>

              <p className="mt-2 text-sm text-[#77796D]">
                Keep your contact and delivery details up to date.
              </p>
            </div>

            {!editing && (
              <button
                onClick={() => {
                  setEditing(true)
                  setSuccess('')
                  setError('')
                }}
                className="border border-[#66715A] px-6 py-3 text-sm text-[#66715A] transition hover:bg-[#66715A] hover:text-white"
              >
                Edit Details
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSaveProfile} className="space-y-8">

              <div>
                <h3 className="mb-5 text-sm font-semibold text-[#333C32]">
                  Contact Information
                </h3>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {renderField('First Name', 'firstName')}
                  {renderField('Last Name', 'lastName')}
                  {renderField('Email Address', 'email', 'email')}
                  {renderField('Phone Number', 'phone', 'tel')}
                </div>
              </div>

              <div className="border-t border-[#E8E6DD] pt-7">
                <h3 className="mb-2 text-sm font-semibold text-[#333C32]">
                  Default Delivery Address
                </h3>

                <p className="mb-5 text-sm text-[#77796D]">
                  This address will automatically appear at checkout.
                </p>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="md:col-span-2">
                    {renderField('Street Address', 'address')}
                  </div>

                  {renderField('City', 'city')}
                  {renderField('Province', 'province')}
                  {renderField('Postal Code', 'postalCode')}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#66715A] px-8 py-3 text-sm text-white transition hover:bg-[#333C32] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>

                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="border border-[#D9D8CE] px-8 py-3 text-sm text-[#555B50] transition hover:bg-[#F5F3EB]"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 gap-x-8 gap-y-7 md:grid-cols-2">
              {[
                ['First Name', user?.firstName],
                ['Last Name', user?.lastName],
                ['Email Address', user?.email],
                ['Phone Number', user?.phone],
                ['Street Address', user?.address],
                ['City', user?.city],
                ['Province', user?.province],
                ['Postal Code', user?.postalCode],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="mb-2 text-xs uppercase tracking-wider text-[#A8AA91]">
                    {label}
                  </p>

                  <p className="text-[#333C32]">
                    {value || (
                      <span className="italic text-[#A8AA91]">
                        Not added yet
                      </span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Customer Order History */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="mb-2 text-sm uppercase tracking-[0.2em] text-[#A8AA91]">
                Your Purchases
              </p>

              <h2 className="font-serif text-2xl text-[#333C32] md:text-3xl">
                Order History
              </h2>
            </div>

            <span className="text-sm text-[#77796D]">
              {orders.length} {orders.length === 1 ? 'Order' : 'Orders'}
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white p-10 text-center">
              <h3 className="mb-3 font-serif text-xl text-[#333C32]">
                No orders yet
              </h3>

              <p className="mb-6 text-[#77796D]">
                Your next favourite piece might be waiting for you.
              </p>

              <Link
                to="/shop"
                className="inline-block bg-[#66715A] px-8 py-3 text-sm text-white transition hover:bg-[#333C32]"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => (
                <article
                  key={order._id}
                  className="bg-white p-6 md:p-8"
                >
                  <div className="mb-6 flex flex-col gap-5 border-b border-[#E8E6DD] pb-6 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="mb-2 text-xs uppercase tracking-wider text-[#A8AA91]">
                        Order Number
                      </p>

                      <p className="break-all font-medium text-[#333C32]">
                        {order._id}
                      </p>

                      <p className="mt-2 text-sm text-[#77796D]">
                        Placed on {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <span className={`px-3 py-2 text-xs capitalize ${getStatusStyle(order.orderStatus)}`}>
                        {order.orderStatus}
                      </span>

                      <span className={`px-3 py-2 text-xs capitalize ${getStatusStyle(order.paymentStatus)}`}>
                        Payment: {order.paymentStatus}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-5">
                    {order.orderItems?.map((item, index) => (
                      <div
                        key={item._id || index}
                        className="flex items-center gap-4"
                      >
                        <div className="h-20 w-20 flex-shrink-0 bg-[#F5F3EB]">
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>

                        <div className="flex-1">
                          <h3 className="font-medium text-[#333C32]">
                            {item.name}
                          </h3>

                          <p className="mt-1 text-sm text-[#77796D]">
                            Quantity: {item.quantity}
                          </p>

                          {item.fabricColor && (
                            <p className="mt-1 text-xs text-[#77796D]">
                              Fabric: {item.fabricColor}
                            </p>
                          )}

                          {item.feetColor && (
                            <p className="text-xs text-[#77796D]">
                              Feet: {item.feetColor}
                            </p>
                          )}
                        </div>

                        <p className="text-sm text-[#333C32]">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-col gap-5 border-t border-[#E8E6DD] pt-6 md:flex-row md:justify-between">
                    <div className="space-y-2 text-sm text-[#77796D]">
                      <p>
                        Payment method:{' '}
                        <span className="capitalize text-[#333C32]">
                          {order.paymentMethod?.replaceAll('-', ' ')}
                        </span>
                      </p>

                      {order.paymentReference && (
                        <p>
                          EFT Reference:{' '}
                          <span className="font-medium text-[#333C32]">
                            {order.paymentReference}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="md:text-right">
                      <p className="mb-2 text-xs uppercase tracking-wider text-[#A8AA91]">
                        Order Total
                      </p>

                      <p className="font-serif text-xl text-[#333C32]">
                        {formatPrice(order.totalPrice)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  )
}

export default Account
