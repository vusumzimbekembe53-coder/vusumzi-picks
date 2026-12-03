
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

const AdminProducts = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api('/products/admin/all')
      setProducts(response.products || [])
    } catch (error) {
      setError(error.message || 'Failed to load products.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const formatCurrency = (price) =>
    new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
    }).format(price || 0)

  const handleDeactivate = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${product.name}?`
    )

    if (!confirmed) return

    try {
      setActionMessage('')

      await api(`/products/${product._id}`, {
        method: 'DELETE',
      })

      setActionMessage(`${product.name} was deactivated successfully.`)
      await fetchProducts()
    } catch (error) {
      setActionMessage(error.message || 'Failed to deactivate product.')
    }
  }

  const handleRestore = async (product) => {
    try {
      setActionMessage('')

      await api(`/products/${product._id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: true }),
      })

      setActionMessage(`${product.name} was restored successfully.`)
      await fetchProducts()
    } catch (error) {
      setActionMessage(error.message || 'Failed to restore product.')
    }
  }

  if (loading) {
    return (
      <div className="py-20 text-center text-[#66715A]">
        Loading products...
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-[#66715A] mb-1">
            Store Management
          </p>

          <h1 className="text-3xl font-serif text-[#333C32]">
            Products
          </h1>

          <p className="text-gray-500 mt-2">
            Manage your furniture catalogue and inventory.
          </p>
        </div>

        <Link
          to="/admin/products/new"
          className="bg-[#66715A] hover:bg-[#333C32] text-white px-6 py-3 rounded-lg text-center transition"
        >
          + Add Product
        </Link>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-5">
          {error}

          <button
            onClick={fetchProducts}
            className="underline ml-3"
          >
            Try again
          </button>
        </div>
      )}

      {actionMessage && (
        <div className="bg-[#E8EDE4] text-[#333C32] p-4 rounded-lg mb-5">
          {actionMessage}
        </div>
      )}

      {/* Product count */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-[#E7E4D9] rounded-xl p-5">
          <p className="text-sm text-gray-500">Total Products</p>
          <h2 className="text-2xl font-semibold text-[#333C32] mt-2">
            {products.length}
          </h2>
        </div>

        <div className="bg-white border border-[#E7E4D9] rounded-xl p-5">
          <p className="text-sm text-gray-500">Active Products</p>
          <h2 className="text-2xl font-semibold text-[#333C32] mt-2">
            {products.filter((product) => product.isActive).length}
          </h2>
        </div>

        <div className="bg-white border border-[#E7E4D9] rounded-xl p-5 col-span-2 sm:col-span-1">
          <p className="text-sm text-gray-500">Inactive Products</p>
          <h2 className="text-2xl font-semibold text-[#333C32] mt-2">
            {products.filter((product) => !product.isActive).length}
          </h2>
        </div>
      </div>

      {/* Products table */}
      <div className="bg-white border border-[#E7E4D9] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#E7E4D9]">
          <h2 className="text-lg font-serif text-[#333C32]">
            All Products
          </h2>
        </div>

        {products.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No products found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#F9F8F3] text-gray-500 text-sm">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr
                    key={product._id}
                    className="border-t border-[#E7E4D9] text-sm"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3 min-w-48">
                        {product.images?.[0] ? (
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="w-14 h-14 object-cover rounded-lg bg-[#F5F3EB]"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-lg bg-[#F5F3EB] flex items-center justify-center text-xl">
                            🪑
                          </div>
                        )}

                        <span className="font-medium text-[#333C32]">
                          {product.name}
                        </span>
                      </div>
                    </td>

                    <td className="p-4 capitalize text-gray-600">
                      {product.category?.replace('-', ' ')}
                    </td>

                    <td className="p-4 font-medium">
                      {formatCurrency(product.price)}
                    </td>

                    <td className="p-4">
                      <span className={product.stock <= 5 ? 'text-red-600 font-medium' : 'text-gray-600'}>
                        {product.stock}
                      </span>
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${
                          product.isActive
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {product.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Link
                          to={`/admin/products/edit/${product._id}`}
                          className="text-[#66715A] hover:underline"
                        >
                          Edit
                        </Link>

                        {product.isActive ? (
                          <button
                            onClick={() => handleDeactivate(product)}
                            className="text-red-600 hover:underline"
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            onClick={() => handleRestore(product)}
                            className="text-[#66715A] hover:underline"
                          >
                            Restore
                          </button>
                        )}
                      </div>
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

export default AdminProducts
