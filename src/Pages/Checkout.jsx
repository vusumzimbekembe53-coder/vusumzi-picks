
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import api from '../services/api'

const emptyForm = {
  firstName: '',
  lastName: '',
  phone: '',
  streetAddress: '',
  suburb: '',
  city: '',
  province: '',
  postalCode: '',
}

const getSavedToken = () => {
  return (
    localStorage.getItem('token') ||
    sessionStorage.getItem('token')
  )
}

const Checkout = () => {
  const {
    cartItems,
    cartSubtotal,
    removeFromCart,
  } = useCart()

  const [formData, setFormData] = useState(emptyForm)
  const [customerProfile, setCustomerProfile] = useState(null)

  const [paymentMethod, setPaymentMethod] = useState('eft')
  const [saveToAccount, setSaveToAccount] = useState(false)

  const [profileLoading, setProfileLoading] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [completedOrder, setCompletedOrder] = useState(null)

  // Promotion state.
  const [promotionCode, setPromotionCode] = useState('')
  const [appliedPromotion, setAppliedPromotion] = useState(null)
  const [discountAmount, setDiscountAmount] = useState(0)
  const [couponLoading, setCouponLoading] = useState(false)
  const [couponMessage, setCouponMessage] = useState('')
  const [couponError, setCouponError] = useState(false)

  // Fetch the latest saved customer profile.
  useEffect(() => {
    const fetchCustomerProfile = async () => {
      if (!getSavedToken()) {
        setError('Please log in before proceeding to checkout.')
        setProfileLoading(false)
        return
      }

      try {
        const response = await api('/auth/me')
        const user = response.user

        setCustomerProfile(user)

        setFormData({
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          phone: user.phone || '',
          streetAddress: user.address || '',
          suburb: '',
          city: user.city || '',
          province: user.province || '',
          postalCode: user.postalCode || '',
        })

        if (localStorage.getItem('user')) {
          localStorage.setItem('user', JSON.stringify(user))
        }

        if (sessionStorage.getItem('user')) {
          sessionStorage.setItem('user', JSON.stringify(user))
        }
      } catch (err) {
        setError(err.message || 'Could not load your saved details.')
      } finally {
        setProfileLoading(false)
      }
    }

    fetchCustomerProfile()
  }, [])

  // Remove a previously applied coupon if the cart subtotal changes.
  useEffect(() => {
    setAppliedPromotion(null)
    setDiscountAmount(0)
    setCouponMessage('')
  }, [cartSubtotal])

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
    }).format(price || 0)

  const estimatedTotal = Math.max(
    0,
    Number(cartSubtotal || 0) - discountAmount
  )

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Validate and apply a coupon.
  const handleApplyPromotion = async () => {
    setCouponMessage('')
    setCouponError(false)

    const code = promotionCode.trim()

    if (!code) {
      setCouponError(true)
      setCouponMessage('Please enter a promotion code.')
      return
    }

    if (!getSavedToken()) {
      setCouponError(true)
      setCouponMessage('Please log in before applying a promotion.')
      return
    }

    setCouponLoading(true)

    try {
      const response = await api('/promotions/validate', {
        method: 'POST',
        body: JSON.stringify({
          code,
          subtotal: cartSubtotal,
        }),
      })

      if (!response.success) {
        throw new Error(response.message || 'Could not apply promotion.')
      }

      setAppliedPromotion(response.promotion)
      setDiscountAmount(Number(response.discountAmount || 0))
      setPromotionCode(response.promotion.code)

      setCouponMessage(response.message || 'Promotion applied successfully.')
      setCouponError(false)
    } catch (err) {
      setAppliedPromotion(null)
      setDiscountAmount(0)
      setCouponError(true)
      setCouponMessage(err.message || 'Invalid promotion code.')
    } finally {
      setCouponLoading(false)
    }
  }

  const handleRemovePromotion = () => {
    setAppliedPromotion(null)
    setDiscountAmount(0)
    setPromotionCode('')
    setCouponMessage('Promotion removed.')
    setCouponError(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!getSavedToken()) {
      setError('Please log in before placing your order.')
      return
    }

    if (!customerProfile) {
      setError('Your customer profile could not be loaded. Please refresh the page.')
      return
    }

    if (cartItems.length === 0) {
      setError('Your cart is empty.')
      return
    }

    setLoading(true)

    try {
      // Save updated details only if the customer requests it.
      if (saveToAccount) {
        const updatedProfile = {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          phone: formData.phone.trim(),
          email: customerProfile.email,
          address: [
            formData.streetAddress.trim(),
            formData.suburb.trim(),
          ].filter(Boolean).join(', '),
          city: formData.city.trim(),
          province: formData.province.trim(),
          postalCode: formData.postalCode.trim(),
        }

        const profileResponse = await api('/auth/me', {
          method: 'PUT',
          body: JSON.stringify(updatedProfile),
        })

        setCustomerProfile(profileResponse.user)

        if (localStorage.getItem('user')) {
          localStorage.setItem(
            'user',
            JSON.stringify(profileResponse.user)
          )
        }

        if (sessionStorage.getItem('user')) {
          sessionStorage.setItem(
            'user',
            JSON.stringify(profileResponse.user)
          )
        }
      }

      const orderItems = cartItems.map((item) => ({
        product: item.productId || item._id || item.id,
        quantity: Number(item.quantity),
        fabricColor: item.category === 'sofa'
          ? item.fabricColor || ''
          : '',
        feetColor: item.category === 'sofa'
          ? item.feetColor || ''
          : '',
      }))

      const shippingAddress = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phone: formData.phone.trim(),
        address: [
          formData.streetAddress.trim(),
          formData.suburb.trim(),
        ].filter(Boolean).join(', '),
        city: formData.city.trim(),
        province: formData.province.trim(),
        postalCode: formData.postalCode.trim(),
      }

      const response = await api('/orders', {
        method: 'POST',
        body: JSON.stringify({
          orderItems,
          shippingAddress,
          paymentMethod,
          promotionCode: appliedPromotion?.code || '',
        }),
      })

      if (!response.success || !response.order) {
        throw new Error(response.message || 'Unable to place your order.')
      }

      // Clear the cart only after the backend confirms the order.
      cartItems.forEach((item) => {
        removeFromCart(item.cartItemId)
      })

      setCompletedOrder(response.order)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Successful order confirmation.
  if (completedOrder) {
    return (
      <section className="min-h-screen bg-[#F5F3EB] px-6 py-24">
        <div className="mx-auto max-w-2xl bg-white p-8 text-center sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8EBDD] text-3xl text-[#66715A]">
            ✓
          </div>

          <p className="mt-6 text-sm uppercase tracking-[0.25em] text-[#A8AA91]">
            Thank you for choosing us
          </p>

          <h1 className="mt-3 font-serif text-4xl text-[#333C32]">
            Your order is confirmed.
          </h1>

          <p className="mt-4 text-[#66715A]">
            Your order has been successfully submitted.
            A confirmation email will be sent to your account email address.
          </p>

          <div className="mt-8 border border-[#E3E1D7] p-6 text-left">
            <div className="flex justify-between gap-4">
              <span className="text-sm text-[#66715A]">Order number</span>
              <span className="break-all text-sm font-medium text-[#333C32]">
                {completedOrder._id}
              </span>
            </div>

            {completedOrder.promotionCode && (
              <>
                <div className="mt-4 flex justify-between gap-4">
                  <span className="text-sm text-[#66715A]">
                    Promotion
                  </span>
                  <span className="text-sm font-medium text-[#333C32]">
                    {completedOrder.promotionCode}
                  </span>
                </div>

                <div className="mt-4 flex justify-between gap-4">
                  <span className="text-sm text-[#66715A]">
                    Discount
                  </span>
                  <span className="text-sm font-medium text-[#66715A]">
                    -{formatPrice(completedOrder.discountAmount)}
                  </span>
                </div>
              </>
            )}

            <div className="mt-4 flex justify-between gap-4">
              <span className="text-sm text-[#66715A]">Total</span>
              <span className="font-medium text-[#333C32]">
                {formatPrice(completedOrder.totalPrice)}
              </span>
            </div>

            <div className="mt-4 flex justify-between gap-4">
              <span className="text-sm text-[#66715A]">Payment</span>
              <span className="text-sm font-medium text-[#333C32]">
                {completedOrder.paymentMethod === 'eft'
                  ? 'Electronic Funds Transfer'
                  : 'Cash on Delivery'}
              </span>
            </div>

            {completedOrder.paymentReference && (
              <div className="mt-4 border-t border-[#E3E1D7] pt-4">
                <p className="text-sm text-[#66715A]">
                  EFT Payment Reference
                </p>

                <p className="mt-2 font-semibold tracking-wider text-[#333C32]">
                  {completedOrder.paymentReference}
                </p>

                <p className="mt-2 text-xs leading-5 text-[#A8AA91]">
                  Keep this reference for your payment. Please wait for
                  the store's bank transfer instructions.
                </p>
              </div>
            )}
          </div>

          <Link
            to="/shop"
            className="mt-8 inline-block bg-[#66715A] px-8 py-4 text-sm uppercase tracking-wider text-white transition hover:bg-[#333C32]"
          >
            Continue Shopping
          </Link>
        </div>
      </section>
    )
  }

  // Empty cart.
  if (cartItems.length === 0) {
    return (
      <section className="min-h-screen bg-[#F5F3EB] px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-serif text-4xl text-[#333C32]">
            Your cart is empty
          </h1>

          <p className="mt-4 text-[#66715A]">
            Add some furniture to your cart before proceeding to checkout.
          </p>

          <Link
            to="/shop"
            className="mt-8 inline-block bg-[#66715A] px-8 py-3 text-white hover:bg-[#333C32]"
          >
            Explore Furniture
          </Link>
        </div>
      </section>
    )
  }

  const inputClass =
    'w-full border border-[#DAD8CE] bg-[#FDFCF9] px-4 py-3 outline-none focus:border-[#66715A]'

  if (profileLoading) {
    return (
      <section className="min-h-screen bg-[#F5F3EB] flex items-center justify-center">
        <p className="text-[#66715A]">
          Loading your saved details...
        </p>
      </section>
    )
  }

  return (
    <section className="min-h-screen bg-[#F5F3EB] px-4 py-16 sm:px-6 lg:px-12">
      <div className="mx-auto max-w-7xl">

        <div className="mb-12">
          <p className="text-sm uppercase tracking-[0.25em] text-[#A8AA91]">
            Almost yours
          </p>

          <h1 className="mt-3 font-serif text-4xl text-[#333C32] sm:text-5xl">
            Checkout
          </h1>

          <p className="mt-4 text-[#66715A]">
            Complete your details to prepare your furniture order.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-12 lg:grid-cols-[1fr_400px]">

            <div className="space-y-10">

              {/* Contact information */}
              <div className="bg-white p-6 sm:p-8">
                <h2 className="font-serif text-2xl text-[#333C32]">
                  Contact Information
                </h2>

                <p className="mt-2 text-sm text-[#A8AA91]">
                  Order confirmation will be sent to your account email.
                </p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-[#66715A]">
                      First Name
                    </label>

                    <input
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      type="text"
                      required
                      autoComplete="given-name"
                      placeholder="First name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-[#66715A]">
                      Last Name
                    </label>

                    <input
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      type="text"
                      required
                      autoComplete="family-name"
                      placeholder="Last name"
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm text-[#66715A]">
                      Phone Number
                    </label>

                    <input
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder="+27"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* Delivery address */}
              <div className="bg-white p-6 sm:p-8">
                <h2 className="font-serif text-2xl text-[#333C32]">
                  Delivery Address
                </h2>

                <p className="mt-2 text-sm text-[#A8AA91]">
                  Your saved delivery address has been filled in automatically.
                </p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm text-[#66715A]">
                      Street Address
                    </label>

                    <input
                      name="streetAddress"
                      value={formData.streetAddress}
                      onChange={handleChange}
                      type="text"
                      required
                      autoComplete="street-address"
                      placeholder="Street address"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-[#66715A]">
                      Suburb
                    </label>

                    <input
                      name="suburb"
                      value={formData.suburb}
                      onChange={handleChange}
                      type="text"
                      placeholder="Suburb"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-[#66715A]">
                      City
                    </label>

                    <input
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      type="text"
                      required
                      autoComplete="address-level2"
                      placeholder="City"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-[#66715A]">
                      Province
                    </label>

                    <input
                      name="province"
                      value={formData.province}
                      onChange={handleChange}
                      type="text"
                      required
                      placeholder="Province"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-[#66715A]">
                      Postal Code
                    </label>

                    <input
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleChange}
                      type="text"
                      required
                      autoComplete="postal-code"
                      placeholder="Postal code"
                      className={inputClass}
                    />
                  </div>
                </div>

                <label className="mt-6 flex cursor-pointer items-start gap-3 border-t border-[#E3E1D7] pt-5">
                  <input
                    type="checkbox"
                    checked={saveToAccount}
                    onChange={(e) => setSaveToAccount(e.target.checked)}
                    className="mt-1 accent-[#66715A]"
                  />

                  <span>
                    <span className="block text-sm font-medium text-[#333C32]">
                      Save these details to my account
                    </span>

                    <span className="mt-1 block text-xs text-[#A8AA91]">
                      Your updated contact and delivery details will be used for future checkouts.
                    </span>
                  </span>
                </label>
              </div>

              {/* Payment */}
              <div className="bg-white p-6 sm:p-8">
                <h2 className="font-serif text-2xl text-[#333C32]">
                  Payment Method
                </h2>

                <div className="mt-6 space-y-4">
                  <label className="flex cursor-pointer items-start gap-4 border border-[#DAD8CE] p-5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="eft"
                      checked={paymentMethod === 'eft'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mt-1 accent-[#66715A]"
                    />

                    <span>
                      <span className="block font-medium text-[#333C32]">
                        Electronic Funds Transfer (EFT)
                      </span>

                      <span className="mt-1 block text-sm text-[#66715A]">
                        Receive a unique payment reference after placing your order.
                      </span>
                    </span>
                  </label>

                  <label className="flex cursor-pointer items-start gap-4 border border-[#DAD8CE] p-5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cash-on-delivery"
                      checked={paymentMethod === 'cash-on-delivery'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mt-1 accent-[#66715A]"
                    />

                    <span>
                      <span className="block font-medium text-[#333C32]">
                        Cash on Delivery
                      </span>

                      <span className="mt-1 block text-sm text-[#66715A]">
                        Pay when your furniture is delivered.
                      </span>
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Order summary */}
            <aside className="h-fit bg-white p-6 sm:p-8">
              <h2 className="font-serif text-2xl text-[#333C32]">
                Your Order
              </h2>

              <div className="mt-6 space-y-5">
                {cartItems.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="flex justify-between gap-4 border-b border-[#E3E1D7] pb-5"
                  >
                    <div>
                      <p className="font-medium text-[#333C32]">
                        {item.name}
                      </p>

                      <p className="mt-1 text-sm text-[#66715A]">
                        Quantity: {item.quantity}
                      </p>

                      {item.category === 'sofa' && (
                        <p className="mt-1 text-xs text-[#A8AA91]">
                          {item.selectedFabric || 'Default fabric'} / {item.selectedFeet || 'Default feet'}
                        </p>
                      )}
                    </div>

                    <p className="whitespace-nowrap text-sm text-[#333C32]">
                      {formatPrice(Number(item.price) * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Promotion code */}
              <div className="mt-8 border-t border-[#E3E1D7] pt-6">
                <h3 className="font-medium text-[#333C32]">
                  Have a promotion code?
                </h3>

                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={promotionCode}
                    onChange={(e) => {
                      setPromotionCode(e.target.value.toUpperCase())
                      setCouponMessage('')
                      setCouponError(false)
                    }}
                    disabled={Boolean(appliedPromotion) || couponLoading}
                    placeholder="Enter code"
                    className="min-w-0 flex-1 border border-[#DAD8CE] bg-[#FDFCF9] px-3 py-3 text-sm uppercase outline-none focus:border-[#66715A] disabled:opacity-60"
                  />

                  {appliedPromotion ? (
                    <button
                      type="button"
                      onClick={handleRemovePromotion}
                      className="bg-[#333C32] px-4 py-3 text-sm text-white hover:bg-[#66715A]"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyPromotion}
                      disabled={couponLoading || !promotionCode.trim()}
                      className="bg-[#66715A] px-4 py-3 text-sm text-white hover:bg-[#333C32] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {couponLoading ? 'Checking...' : 'Apply'}
                    </button>
                  )}
                </div>

                {couponMessage && (
                  <p className={`mt-3 text-sm ${
                    couponError ? 'text-red-600' : 'text-[#66715A]'
                  }`}>
                    {couponMessage}
                  </p>
                )}

                {appliedPromotion && (
                  <p className="mt-2 text-xs text-[#66715A]">
                    Code {appliedPromotion.code} has been applied.
                  </p>
                )}
              </div>

              {/* Price breakdown */}
              <div className="mt-6 space-y-4 text-sm text-[#66715A]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartSubtotal)}</span>
                </div>

                {appliedPromotion && (
                  <div className="flex justify-between text-[#66715A]">
                    <span>Discount ({appliedPromotion.code})</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Delivery</span>
                  <span>To be confirmed</span>
                </div>
              </div>

              <div className="my-6 border-t border-[#E3E1D7]" />

              <div className="flex justify-between text-lg font-medium text-[#333C32]">
                <span>Estimated Total</span>
                <span>{formatPrice(estimatedTotal)}</span>
              </div>

              <p className="mt-2 text-xs text-[#A8AA91]">
                Delivery charges, if applicable, will be confirmed separately.
              </p>

              {error && (
                <div className="mt-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}

                  {!getSavedToken() && (
                    <Link
                      to="/login"
                      className="mt-2 block font-medium underline"
                    >
                      Go to Login
                    </Link>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || profileLoading || !customerProfile}
                className="mt-8 w-full bg-[#66715A] px-6 py-4 text-sm uppercase tracking-wider text-white transition hover:bg-[#333C32] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Placing Order...' : 'Place Order'}
              </button>

              <Link
                to="/cart"
                className="mt-5 block text-center text-sm text-[#66715A] underline underline-offset-4"
              >
                Return to cart
              </Link>
            </aside>

          </div>
        </form>
      </div>
    </section>
  )
}

export default Checkout
