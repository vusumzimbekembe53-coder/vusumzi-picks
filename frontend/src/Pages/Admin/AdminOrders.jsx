
import React, { useCallback, useEffect, useState } from 'react'
import api from '../../services/api'

const formatPrice = (price) =>
  `R ${Number(price || 0).toLocaleString('en-ZA', {
    minimumFractionDigits: 2,
  })}`

const formatDate = (date) =>
  new Date(date).toLocaleString('en-ZA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

const statusStyles = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  paid: 'bg-green-100 text-green-800',
}

const AdminOrders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [expandedOrder, setExpandedOrder] = useState(null)
  const [updatingOrder, setUpdatingOrder] = useState(null)
  const [verifyingOrder, setVerifyingOrder] = useState(null)
  const [notice, setNotice] = useState('')

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await api('/orders')
      setOrders(data.orders || [])
    } catch (err) {
      setError(err.message || 'Unable to load orders.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const handleStatusChange = async (orderId, orderStatus) => {
    try {
      setUpdatingOrder(orderId)
      setNotice('')

      const data = await api(`/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ orderStatus }),
      })

      setOrders((previous) =>
        previous.map((order) =>
          order._id === orderId
            ? { ...order, orderStatus: data.order.orderStatus }
            : order
        )
      )

      setNotice('Order status updated successfully.')
    } catch (err) {
      setNotice(err.message || 'Failed to update order status.')
    } finally {
      setUpdatingOrder(null)
    }
  }

  const handleVerifyPayment = async (orderId) => {
    const confirmed = window.confirm(
      'Have you confirmed that this EFT payment reflects in your bank account?'
    )

    if (!confirmed) return

    try {
      setVerifyingOrder(orderId)
      setNotice('')

      const data = await api(`/orders/${orderId}/verify-payment`, {
        method: 'PUT',
      })

      setOrders((previous) =>
        previous.map((order) =>
          order._id === orderId
            ? { ...order, ...data.order }
            : order
        )
      )

      setNotice('EFT payment verified successfully.')
    } catch (err) {
      setNotice(err.message || 'Payment verification failed.')
    } finally {
      setVerifyingOrder(null)
    }
  }

  const filteredOrders = orders.filter((order) => {
    const customer = order.user
    const customerName = customer
      ? `${customer.firstName || ''} ${customer.lastName || ''}`
      : ''

    const searchValue = [
      order._id,
      order.paymentReference,
      customerName,
      customer?.email,
    ]
      .join(' ')
      .toLowerCase()

    const matchesSearch = searchValue.includes(search.toLowerCase())

    const matchesFilter =
      filter === 'all' ||
      order.orderStatus === filter ||
      (filter === 'unpaid' && order.paymentStatus !== 'paid') ||
      (filter === 'paid' && order.paymentStatus === 'paid')

    return matchesSearch && matchesFilter
  })

  const stats = {
    total: orders.length,
    pending: orders.filter(
      (order) => order.orderStatus === 'pending'
    ).length,
    processing: orders.filter(
      (order) => order.orderStatus === 'processing'
    ).length,
    unpaid: orders.filter(
      (order) => order.paymentStatus !== 'paid'
    ).length,
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-sm uppercase tracking-widest text-[#66715A]">
            Store Management
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[#333C32]">
            Orders
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage customer purchases, payments and deliveries.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="rounded-md border border-[#66715A] px-5 py-3 text-sm text-[#66715A] hover:bg-[#66715A] hover:text-white disabled:opacity-50"
        >
          {loading ? 'Refreshing...' : 'Refresh Orders'}
        </button>
      </div>

      {notice && (
        <div className="rounded-lg border border-[#D8D8CC] bg-white p-4 text-sm text-[#333C32]">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Orders', value: stats.total },
          { label: 'Pending Orders', value: stats.pending },
          { label: 'Processing', value: stats.processing },
          { label: 'Unpaid Orders', value: stats.unpaid },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[#E7E4D9] bg-white p-5"
          >
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="mt-3 text-3xl font-semibold text-[#333C32]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4 md:flex-row">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search order, customer or payment reference..."
          className="w-full rounded-lg border border-[#D8D8CC] bg-white px-4 py-3 outline-none focus:border-[#66715A]"
        />

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="rounded-lg border border-[#D8D8CC] bg-white px-4 py-3 outline-none"
        >
          <option value="all">All Orders</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
        </select>
      </div>

      {loading && (
        <div className="rounded-xl bg-white p-12 text-center text-gray-500">
          Loading orders...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl bg-white p-10 text-center">
          <p className="text-red-600">{error}</p>
          <button
            onClick={fetchOrders}
            className="mt-4 rounded-md bg-[#333C32] px-5 py-2 text-white"
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && filteredOrders.length === 0 && (
        <div className="rounded-xl border border-[#E7E4D9] bg-white p-12 text-center text-gray-500">
          No orders found.
        </div>
      )}

      {!loading && !error && filteredOrders.length > 0 && (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const customer = order.user
            const isExpanded = expandedOrder === order._id

            return (
              <div
                key={order._id}
                className="overflow-hidden rounded-xl border border-[#E7E4D9] bg-white"
              >
                <div className="space-y-5 p-5">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div>
                      <p className="text-xs text-gray-400">
                        ORDER NUMBER
                      </p>
                      <p className="mt-1 break-all font-medium text-[#333C32]">
                        #{order._id}
                      </p>
                      <p className="mt-2 text-xs text-gray-500">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">CUSTOMER</p>
                      <p className="mt-1 font-medium text-[#333C32]">
                        {customer
                          ? `${customer.firstName || ''} ${customer.lastName || ''}`
                          : 'Customer unavailable'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {customer?.email || 'No email available'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">TOTAL</p>
                      <p className="mt-1 text-lg font-semibold text-[#333C32]">
                        {formatPrice(order.totalPrice)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                          statusStyles[order.orderStatus] ||
                          'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {order.orderStatus}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                          statusStyles[order.paymentStatus] ||
                          'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {order.paymentStatus || 'pending'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EEECE5] pt-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="text-sm text-gray-500">
                        Order status:
                      </label>

                      <select
                        value={order.orderStatus}
                        disabled={updatingOrder === order._id}
                        onChange={(event) =>
                          handleStatusChange(
                            order._id,
                            event.target.value
                          )
                        }
                        className="rounded-md border border-[#D8D8CC] px-3 py-2 text-sm capitalize disabled:opacity-50"
                      >
                        {[
                          'pending',
                          'processing',
                          'shipped',
                          'delivered',
                          'cancelled',
                        ].map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {order.paymentMethod === 'eft' &&
                        order.paymentStatus === 'pending' && (
                          <button
                            onClick={() =>
                              handleVerifyPayment(order._id)
                            }
                            disabled={verifyingOrder === order._id}
                            className="rounded-md bg-[#66715A] px-4 py-2 text-sm text-white hover:bg-[#333C32] disabled:opacity-50"
                          >
                            {verifyingOrder === order._id
                              ? 'Verifying...'
                              : 'Verify EFT'}
                          </button>
                        )}

                      <button
                        onClick={() =>
                          setExpandedOrder(
                            isExpanded ? null : order._id
                          )
                        }
                        className="rounded-md border border-[#66715A] px-4 py-2 text-sm text-[#66715A] hover:bg-[#66715A] hover:text-white"
                      >
                        {isExpanded ? 'Hide Details' : 'View Details'}
                      </button>
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="space-y-6 border-t border-[#E7E4D9] bg-[#F9F8F3] p-5">
                    <div>
                      <h3 className="font-serif text-lg text-[#333C32]">
                        Purchased Products
                      </h3>

                      <div className="mt-4 space-y-4">
                        {order.orderItems?.map((item, index) => (
                          <div
                            key={`${item.product || item.name}-${index}`}
                            className="flex flex-col gap-4 rounded-lg bg-white p-4 sm:flex-row sm:items-center"
                          >
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-20 w-20 rounded-md object-cover"
                              />
                            )}

                            <div className="flex-1">
                              <p className="font-medium text-[#333C32]">
                                {item.name}
                              </p>
                              <p className="mt-1 text-sm text-gray-500">
                                Quantity: {item.quantity}
                              </p>

                              {item.fabricColor && (
                                <p className="mt-1 text-sm text-gray-500">
                                  Fabric: {item.fabricColor}
                                </p>
                              )}

                              {item.feetColor && (
                                <p className="text-sm text-gray-500">
                                  Feet: {item.feetColor}
                                </p>
                              )}
                            </div>

                            <p className="font-medium text-[#333C32]">
                              {formatPrice(
                                item.price * item.quantity
                              )}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <h3 className="font-serif text-lg text-[#333C32]">
                          Delivery Information
                        </h3>

                        <div className="mt-3 space-y-1 text-sm text-gray-600">
                          <p>
                            {order.shippingAddress?.fullName ||
                              `${customer?.firstName || ''} ${customer?.lastName || ''}`}
                          </p>
                          <p>{order.shippingAddress?.phone}</p>
                          <p>{order.shippingAddress?.address}</p>
                          <p>
                            {[
                              order.shippingAddress?.city,
                              order.shippingAddress?.province,
                              order.shippingAddress?.postalCode,
                            ]
                              .filter(Boolean)
                              .join(', ')}
                          </p>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-serif text-lg text-[#333C32]">
                          Payment Information
                        </h3>

                        <div className="mt-3 space-y-2 text-sm text-gray-600">
                          <p>
                            Method:{' '}
                            <span className="capitalize">
                              {order.paymentMethod?.replaceAll('-', ' ')}
                            </span>
                          </p>
                          <p>
                            Reference: {order.paymentReference || 'N/A'}
                          </p>
                          <p>
                            Items: {formatPrice(order.itemsPrice)}
                          </p>
                          <p>
                            Delivery: {formatPrice(order.shippingPrice)}
                          </p>
                          <p className="font-semibold text-[#333C32]">
                            Total: {formatPrice(order.totalPrice)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default AdminOrders
