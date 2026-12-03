
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../../services/api'

const getStockStatus = (stock) => {
  if (stock <= 0) {
    return {
      label: 'Out of Stock',
      style: 'bg-red-100 text-red-700',
    }
  }

  if (stock <= 5) {
    return {
      label: 'Low Stock',
      style: 'bg-amber-100 text-amber-700',
    }
  }

  return {
    label: 'In Stock',
    style: 'bg-green-100 text-green-700',
  }
}

const AdminInventory = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [editingProduct, setEditingProduct] = useState(null)
  const [newStock, setNewStock] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await api('/products/admin/all')
      setProducts(data.products || [])
    } catch (err) {
      setError(err.message || 'Unable to load inventory.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const activeProducts = products.filter(
    (product) => product.isActive
  )

  const lowStock = activeProducts.filter(
    (product) => product.stock > 0 && product.stock <= 5
  )

  const outOfStock = activeProducts.filter(
    (product) => product.stock <= 0
  )

  const totalUnits = activeProducts.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  )

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.category.toLowerCase().includes(search.toLowerCase())

      const matchesFilter =
        filter === 'all' ||
        (filter === 'in-stock' && product.stock > 5) ||
        (filter === 'low-stock' &&
          product.stock > 0 &&
          product.stock <= 5) ||
        (filter === 'out-of-stock' && product.stock <= 0)

      return matchesSearch && matchesFilter && product.isActive
    })
  }, [products, search, filter])

  const openStockEditor = (product) => {
    setEditingProduct(product)
    setNewStock(String(product.stock ?? 0))
    setMessage('')
  }

  const closeStockEditor = () => {
    setEditingProduct(null)
    setNewStock('')
  }

  const handleStockUpdate = async (event) => {
    event.preventDefault()

    const quantity = Number(newStock)

    if (!Number.isInteger(quantity) || quantity < 0) {
      setMessage('Enter a valid whole number of zero or more.')
      return
    }

    try {
      setSaving(true)
      setMessage('')

      await api(`/products/${editingProduct._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          stock: quantity,
        }),
      })

      setProducts((previous) =>
        previous.map((product) =>
          product._id === editingProduct._id
            ? { ...product, stock: quantity }
            : product
        )
      )

      closeStockEditor()
    } catch (err) {
      setMessage(err.message || 'Failed to update stock.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm uppercase tracking-widest text-[#66715A]">
            Store Management
          </p>

          <h1 className="mt-2 font-serif text-3xl text-[#333C32]">
            Inventory Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Monitor stock levels and manage product quantities.
          </p>
        </div>

        <button
          onClick={fetchProducts}
          disabled={loading}
          className="rounded-md border border-[#66715A] px-5 py-3 text-sm text-[#66715A] transition hover:bg-[#66715A] hover:text-white disabled:opacity-50"
        >
          {loading ? 'Refreshing...' : 'Refresh Inventory'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Active Products',
            value: activeProducts.length,
          },
          {
            label: 'Total Stock Units',
            value: totalUnits,
          },
          {
            label: 'Low Stock Products',
            value: lowStock.length,
          },
          {
            label: 'Out of Stock',
            value: outOfStock.length,
          },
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

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-[#E7E4D9] bg-white p-5">
        <h2 className="mb-4 font-serif text-xl text-[#333C32]">
          Stock Alerts
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-amber-50 p-4">
            <p className="text-sm font-medium text-amber-800">
              Low Stock
            </p>
            <p className="mt-2 text-2xl font-semibold text-amber-800">
              {lowStock.length}
            </p>
            <p className="mt-1 text-xs text-amber-700">
              Products with 1–5 units remaining.
            </p>
          </div>

          <div className="rounded-lg bg-red-50 p-4">
            <p className="text-sm font-medium text-red-800">
              Out of Stock
            </p>
            <p className="mt-2 text-2xl font-semibold text-red-800">
              {outOfStock.length}
            </p>
            <p className="mt-1 text-xs text-red-700">
              Products that need restocking.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="font-serif text-2xl text-[#333C32]">
            Product Inventory
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Search products and update their available quantities.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by product name or category..."
            className="min-w-0 flex-1 rounded-lg border border-[#D8D8CC] bg-white px-4 py-3 outline-none focus:border-[#66715A]"
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-lg border border-[#D8D8CC] bg-white px-4 py-3 outline-none focus:border-[#66715A]"
          >
            <option value="all">All Stock</option>
            <option value="in-stock">In Stock</option>
            <option value="low-stock">Low Stock</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#E7E4D9] bg-white">
          {loading ? (
            <div className="p-12 text-center text-gray-500">
              Loading inventory...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              No products found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-[#F5F3EB] text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Quantity</th>
                    <th className="px-5 py-4">Stock Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EEECE5]">
                  {filteredProducts.map((product) => {
                    const status = getStockStatus(product.stock)

                    return (
                      <tr
                        key={product._id}
                        className="transition hover:bg-[#FAF9F5]"
                      >
                        <td className="px-5 py-4">
                          <p className="font-medium text-[#333C32]">
                            {product.name}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm capitalize text-gray-600">
                          {product.category.replace('-', ' ')}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-700">
                          {`R ${Number(product.price).toLocaleString('en-ZA')}`}
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-[#333C32]">
                          {product.stock}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${status.style}`}
                          >
                            {status.label}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            onClick={() => openStockEditor(product)}
                            className="text-sm font-medium text-[#66715A] hover:underline"
                          >
                            Update Stock
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleStockUpdate}
            className="w-full max-w-md space-y-5 rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#333C32]">
                Update Stock
              </h2>

              <button
                type="button"
                onClick={closeStockEditor}
                className="text-gray-500 hover:text-[#333C32]"
              >
                ✕
              </button>
            </div>

            <div>
              <p className="font-medium text-[#333C32]">
                {editingProduct.name}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Current quantity: {editingProduct.stock}
              </p>
            </div>

            <div>
              <label
                htmlFor="stockQuantity"
                className="mb-2 block text-sm font-medium text-[#333C32]"
              >
                New stock quantity
              </label>

              <input
                id="stockQuantity"
                type="number"
                min="0"
                step="1"
                required
                value={newStock}
                onChange={(event) => setNewStock(event.target.value)}
                className="w-full rounded-lg border border-[#D8D8CC] px-4 py-3 outline-none focus:border-[#66715A]"
              />
            </div>

            {message && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {message}
              </p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeStockEditor}
                className="flex-1 rounded-md border border-gray-300 py-3 text-sm text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-md bg-[#333C32] py-3 text-sm text-white transition hover:bg-[#66715A] disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Stock'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default AdminInventory
