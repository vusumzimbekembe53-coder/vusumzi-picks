
import React, { useCallback, useEffect, useState } from 'react'
import api from '../../services/api'

const formatPrice = (price) =>
  `R ${Number(price || 0).toLocaleString('en-ZA', {
    minimumFractionDigits: 2,
  })}`

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString('en-ZA', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'N/A'

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [customerDetails, setCustomerDetails] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')
  const [statusUpdating, setStatusUpdating] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')

  const fetchCustomers = useCallback(async (searchValue = '') => {
    try {
      setLoading(true)
      setError('')

      const query = searchValue.trim()
        ? `?search=${encodeURIComponent(searchValue.trim())}`
        : ''

      const data = await api(`/admin/customers${query}`)

      setCustomers(data.customers || [])
    } catch (err) {
      setError(err.message || 'Unable to load customers.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchCustomers(search)
    }, 350)

    return () => clearTimeout(timeout)
  }, [search, fetchCustomers])

  const viewCustomer = async (customerId) => {
    try {
      setSelectedCustomer(customerId)
      setCustomerDetails(null)
      setDetailsError('')
      setStatusMessage('')
      setDetailsLoading(true)

      const data = await api(`/admin/customers/${customerId}`)

      setCustomerDetails(data)
    } catch (err) {
      setDetailsError(err.message || 'Unable to load customer details.')
    } finally {
      setDetailsLoading(false)
    }
  }

  const closeDetails = () => {
    setSelectedCustomer(null)
    setCustomerDetails(null)
    setDetailsError('')
    setStatusMessage('')
  }

  const handleToggleStatus = async () => {
    if (!customerDetails?.customer || statusUpdating) return

    const customer = customerDetails.customer
    const nextStatus = !customer.isActive

    const confirmed = window.confirm(
      nextStatus
        ? `Activate ${customer.firstName}'s account?`
        : `Deactivate ${customer.firstName}'s account? They will no longer be able to log in.`
    )

    if (!confirmed) return

    try {
      setStatusUpdating(true)
      setStatusMessage('')

      const data = await api(
        `/admin/customers/${customer._id}/status`,
        {
          method: 'PUT',
          body: JSON.stringify({
            isActive: nextStatus,
          }),
        }
      )

      setCustomerDetails((previous) => ({
        ...previous,
        customer: data.customer,
      }))

      setCustomers((previous) =>
        previous.map((item) =>
          item._id === customer._id
            ? { ...item, isActive: data.customer.isActive }
            : item
        )
      )

      setStatusMessage(data.message)
    } catch (err) {
      setStatusMessage(
        err.message || 'Failed to update customer account status.'
      )
    } finally {
      setStatusUpdating(false)
    }
  }

  const totalCustomers = customers.length

  const totalOrders = customers.reduce(
    (total, customer) => total + (customer.totalOrders || 0),
    0
  )

  const totalSpent = customers.reduce(
    (total, customer) => total + (customer.totalSpent || 0),
    0
  )

  const activeCustomers = customers.filter(
    (customer) => customer.isActive
  ).length

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-sm uppercase tracking-widest text-[#66715A]">
            Store Management
          </p>

          <h1 className="mt-2 font-serif text-3xl text-[#333C32]">
            Customers
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            View and manage your registered customers.
          </p>
        </div>

        <button
          onClick={() => fetchCustomers(search)}
          disabled={loading}
          className="rounded-md border border-[#66715A] px-5 py-3 text-sm text-[#66715A] transition hover:bg-[#66715A] hover:text-white disabled:opacity-50"
        >
          {loading ? 'Refreshing...' : 'Refresh Customers'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Customers Found', value: totalCustomers },
          { label: 'Active Accounts', value: activeCustomers },
          { label: 'Total Orders', value: totalOrders },
          { label: 'Paid Customer Spending', value: formatPrice(totalSpent) },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[#E7E4D9] bg-white p-5"
          >
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="mt-3 text-2xl font-semibold text-[#333C32]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search customers by name or email..."
          className="w-full rounded-lg border border-[#D8D8CC] bg-white px-4 py-3 outline-none transition focus:border-[#66715A]"
        />
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-[#E7E4D9] bg-white">
        <div className="border-b border-[#E7E4D9] px-5 py-4">
          <h2 className="font-serif text-xl text-[#333C32]">
            Registered Customers
          </h2>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading customers...
          </div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            No customers found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#F5F3EB] text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Contact</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Orders</th>
                  <th className="px-5 py-4">Total Spent</th>
                  <th className="px-5 py-4">Joined</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EEECE5]">
                {customers.map((customer) => (
                  <tr
                    key={customer._id}
                    className="transition hover:bg-[#FAF9F5]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#333C32]">
                        {customer.firstName} {customer.lastName}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-700">
                        {customer.email}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {customer.phone || 'No phone number'}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          customer.isActive
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {customer.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-700">
                      {customer.totalOrders || 0}
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-[#333C32]">
                      {formatPrice(customer.totalSpent)}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {formatDate(customer.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => viewCustomer(customer._id)}
                        className="text-sm font-medium text-[#66715A] hover:text-[#333C32] hover:underline"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-[#E7E4D9] bg-white p-5">
              <h2 className="font-serif text-2xl text-[#333C32]">
                Customer Details
              </h2>

              <button
                onClick={closeDetails}
                className="rounded-md px-3 py-2 text-gray-500 hover:bg-[#F5F3EB] hover:text-[#333C32]"
                aria-label="Close customer details"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6 p-5">
              {detailsLoading && (
                <p className="py-10 text-center text-gray-500">
                  Loading customer details...
                </p>
              )}

              {detailsError && (
                <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                  {detailsError}
                </p>
              )}

              {customerDetails && (
                <>
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <h3 className="font-serif text-xl text-[#333C32]">
                        {customerDetails.customer.firstName}{' '}
                        {customerDetails.customer.lastName}
                      </h3>

                      <p className="mt-2 text-sm text-gray-500">
                        {customerDetails.customer.email}
                      </p>

                      <p className="text-sm text-gray-500">
                        {customerDetails.customer.phone || 'No phone number'}
                      </p>

                      <p className="mt-2 text-xs text-gray-400">
                        Customer since{' '}
                        {formatDate(customerDetails.customer.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-3 sm:items-end">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          customerDetails.customer.isActive
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {customerDetails.customer.isActive
                          ? 'Active Account'
                          : 'Inactive Account'}
                      </span>

                      <button
                        onClick={handleToggleStatus}
                        disabled={statusUpdating}
                        className={`rounded-md px-4 py-2 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                          customerDetails.customer.isActive
                            ? 'bg-red-600 hover:bg-red-700'
                            : 'bg-[#66715A] hover:bg-[#333C32]'
                        }`}
                      >
                        {statusUpdating
                          ? 'Updating...'
                          : customerDetails.customer.isActive
                            ? 'Deactivate Account'
                            : 'Activate Account'}
                      </button>
                    </div>
                  </div>

                  {statusMessage && (
                    <p className="rounded-lg bg-[#F5F3EB] p-3 text-sm text-[#333C32]">
                      {statusMessage}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-lg bg-[#F5F3EB] p-4">
                      <p className="text-xs text-gray-500">Total Orders</p>
                      <p className="mt-2 text-2xl font-semibold text-[#333C32]">
                        {customerDetails.stats.totalOrders}
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#F5F3EB] p-4">
                      <p className="text-xs text-gray-500">Paid Spending</p>
                      <p className="mt-2 text-xl font-semibold text-[#333C32]">
                        {formatPrice(customerDetails.stats.totalSpent)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-4 font-serif text-xl text-[#333C32]">
                      Order History
                    </h3>

                    {customerDetails.orders.length === 0 ? (
                      <p className="rounded-lg bg-[#F5F3EB] p-5 text-sm text-gray-500">
                        This customer has not placed any orders yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {customerDetails.orders.map((order) => (
                          <div
                            key={order._id}
                            className="rounded-lg border border-[#E7E4D9] p-4"
                          >
                            <div className="flex flex-wrap justify-between gap-3">
                              <div>
                                <p className="text-sm font-medium text-[#333C32]">
                                  Order #{order._id}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                  {formatDate(order.createdAt)}
                                </p>
                              </div>

                              <div className="text-right">
                                <p className="font-medium text-[#333C32]">
                                  {formatPrice(order.totalPrice)}
                                </p>
                                <p className="mt-1 text-xs capitalize text-gray-500">
                                  {order.orderStatus} · {order.paymentStatus}
                                </p>
                              </div>
                            </div>

                            <div className="mt-3 border-t border-[#EEECE5] pt-3">
                              {order.orderItems?.map((item, index) => (
                                <p
                                  key={`${item.product || item.name}-${index}`}
                                  className="text-sm text-gray-600"
                                >
                                  {item.name} × {item.quantity}
                                </p>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminCustomers
