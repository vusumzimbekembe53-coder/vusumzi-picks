
import React, { useEffect, useState } from 'react'
import api from '../../services/api'

const AdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDashboard = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api('/admin/dashboard')

      setStats(response.stats)
      setRecentOrders(response.recentOrders || [])
    } catch (error) {
      setError(error.message || 'Failed to load dashboard.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
    }).format(amount || 0)
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-ZA', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const statCards = [
    {
      title: 'Total Orders',
      value: stats?.totalOrders ?? 0,
      icon: '📦',
    },
    {
      title: 'Total Customers',
      value: stats?.totalCustomers ?? 0,
      icon: '👥',
    },
    {
      title: 'Total Products',
      value: stats?.totalProducts ?? 0,
      icon: '🪑',
    },
    {
      title: 'Low Stock Products',
      value: stats?.lowStockProducts ?? 0,
      icon: '⚠️',
    },
    {
      title: 'Pending Payments',
      value: stats?.pendingPayments ?? 0,
      icon: '💳',
    },
    {
      title: 'Paid Revenue',
      value: formatCurrency(stats?.paidRevenue),
      icon: '💰',
    },
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F3EB] flex items-center justify-center">
        <p className="text-[#66715A]">Loading dashboard...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F5F3EB] p-8">
        <p className="text-red-600 mb-4">{error}</p>

        <button
          onClick={fetchDashboard}
          className="bg-[#66715A] text-white px-5 py-2 rounded-lg"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F5F3EB] p-5 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-[#66715A] mb-1">
            Vusumzipicks Administration
          </p>

          <h1 className="text-3xl font-serif text-[#333C32]">
            Dashboard
          </h1>

          <p className="text-gray-500 mt-2">
            Overview of your store's performance.
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          className="bg-[#66715A] hover:bg-[#333C32] text-white px-5 py-3 rounded-lg transition"
        >
          Refresh Dashboard
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-10">
        {statCards.map((card) => (
          <div
            key={card.title}
            className="bg-white rounded-xl p-6 shadow-sm border border-[#E7E4D9]"
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-gray-500 text-sm">{card.title}</p>

              <span className="text-2xl">{card.icon}</span>
            </div>

            <h2 className="text-2xl font-semibold text-[#333C32]">
              {card.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl shadow-sm border border-[#E7E4D9] overflow-hidden">
        <div className="p-6 border-b border-[#E7E4D9]">
          <h2 className="text-xl font-serif text-[#333C32]">
            Recent Orders
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Your latest customer orders.
          </p>
        </div>

        {recentOrders.length === 0 ? (
          <p className="p-6 text-gray-500">
            No orders found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#F9F8F3] text-gray-500 text-sm">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-t border-[#E7E4D9] text-sm"
                  >
                    <td className="p-4 font-medium text-[#333C32]">
                      #{order._id.slice(-6).toUpperCase()}
                    </td>

                    <td className="p-4">
                      {order.user
                        ? `${order.user.firstName} ${order.user.lastName}`
                        : 'Unknown customer'}
                    </td>

                    <td className="p-4 text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="p-4 font-medium">
                      {formatCurrency(order.totalPrice)}
                    </td>

                    <td className="p-4 capitalize">
                      {order.paymentStatus}
                    </td>

                    <td className="p-4 capitalize">
                      {order.orderStatus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard
