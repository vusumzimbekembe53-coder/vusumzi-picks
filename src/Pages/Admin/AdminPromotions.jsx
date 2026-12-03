
import React, { useCallback, useEffect, useState } from 'react'
import api from '../../services/api'

const initialForm = {
  code: '',
  discountType: 'percentage',
  discountValue: '',
  minimumOrderAmount: '0',
  expiryDate: '',
  usageLimit: '',
}

const formatPrice = (amount) =>
  `R ${Number(amount || 0).toLocaleString('en-ZA', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

const AdminPromotions = () => {
  const [promotions, setPromotions] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)

  const fetchPromotions = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await api('/promotions')
      setPromotions(data.promotions || [])
    } catch (err) {
      setError(err.message || 'Failed to load promotions.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPromotions()
  }, [fetchPromotions])

  const updateForm = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const resetForm = () => {
    setForm(initialForm)
    setEditingId(null)
    setShowForm(false)
  }

  const openCreateForm = () => {
    setMessage('')
    setError('')
    setForm(initialForm)
    setEditingId(null)
    setShowForm(true)
  }

  const openEditForm = (promotion) => {
    setMessage('')
    setError('')
    setEditingId(promotion._id)

    setForm({
      code: promotion.code,
      discountType: promotion.discountType,
      discountValue: String(promotion.discountValue),
      minimumOrderAmount: String(promotion.minimumOrderAmount || 0),
      expiryDate: new Date(promotion.expiryDate)
        .toISOString()
        .slice(0, 10),
      usageLimit:
        promotion.usageLimit === null
          ? ''
          : String(promotion.usageLimit),
    })

    setShowForm(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setMessage('')

      const payload = {
        ...form,
        code: form.code.trim().toUpperCase(),
        discountValue: Number(form.discountValue),
        minimumOrderAmount: Number(form.minimumOrderAmount),
        expiryDate: form.expiryDate,
        usageLimit: form.usageLimit
          ? Number(form.usageLimit)
          : null,
      }

      if (editingId) {
        await api(`/promotions/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })

        setMessage('Promotion updated successfully.')
      } else {
        await api('/promotions', {
          method: 'POST',
          body: JSON.stringify(payload),
        })

        setMessage('Promotion created successfully.')
      }

      resetForm()
      await fetchPromotions()
    } catch (err) {
      setError(err.message || 'Failed to save promotion.')
    } finally {
      setSaving(false)
    }
  }

  const togglePromotion = async (promotion) => {
    try {
      setError('')
      setMessage('')

      await api(`/promotions/${promotion._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          isActive: !promotion.isActive,
        }),
      })

      setMessage(
        promotion.isActive
          ? 'Promotion deactivated successfully.'
          : 'Promotion activated successfully.'
      )

      await fetchPromotions()
    } catch (err) {
      setError(err.message || 'Failed to update promotion.')
    }
  }

  const activeCount = promotions.filter(
    (promotion) =>
      promotion.isActive &&
      new Date(promotion.expiryDate) > new Date()
  ).length

  const expiredCount = promotions.filter(
    (promotion) =>
      new Date(promotion.expiryDate) <= new Date()
  ).length

  const totalUsage = promotions.reduce(
    (total, promotion) => total + promotion.usageCount,
    0
  )

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm uppercase tracking-widest text-[#66715A]">
            Store Management
          </p>

          <h1 className="mt-2 font-serif text-3xl text-[#333C32]">
            Discounts & Promotions
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Create and manage discount codes for your customers.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="rounded-md bg-[#333C32] px-5 py-3 text-sm text-white transition hover:bg-[#66715A]"
        >
          + Create Promotion
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: 'Total Promotions',
            value: promotions.length,
          },
          {
            label: 'Active Promotions',
            value: activeCount,
          },
          {
            label: 'Total Redemptions',
            value: totalUsage,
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

      {/* Create / Edit Form */}
      {showForm && (
        <div className="rounded-xl border border-[#E7E4D9] bg-white p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#333C32]">
              {editingId ? 'Edit Promotion' : 'Create Promotion'}
            </h2>

            <button
              onClick={resetForm}
              className="text-sm text-gray-500 hover:text-red-600"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#333C32]">
                  Promotion Code
                </label>

                <input
                  type="text"
                  name="code"
                  required
                  minLength={3}
                  maxLength={20}
                  pattern="[A-Za-z0-9_-]+"
                  value={form.code}
                  onChange={updateForm}
                  placeholder="WELCOME10"
                  className="w-full rounded-lg border border-[#D8D8CC] px-4 py-3 uppercase outline-none focus:border-[#66715A]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#333C32]">
                  Discount Type
                </label>

                <select
                  name="discountType"
                  value={form.discountType}
                  onChange={updateForm}
                  className="w-full rounded-lg border border-[#D8D8CC] bg-white px-4 py-3 outline-none focus:border-[#66715A]"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (R)</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#333C32]">
                  Discount Value
                </label>

                <input
                  type="number"
                  name="discountValue"
                  required
                  min="0.01"
                  max={form.discountType === 'percentage' ? '100' : undefined}
                  step="0.01"
                  value={form.discountValue}
                  onChange={updateForm}
                  placeholder={
                    form.discountType === 'percentage' ? '10' : '100'
                  }
                  className="w-full rounded-lg border border-[#D8D8CC] px-4 py-3 outline-none focus:border-[#66715A]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#333C32]">
                  Minimum Order Amount (R)
                </label>

                <input
                  type="number"
                  name="minimumOrderAmount"
                  min="0"
                  step="0.01"
                  value={form.minimumOrderAmount}
                  onChange={updateForm}
                  className="w-full rounded-lg border border-[#D8D8CC] px-4 py-3 outline-none focus:border-[#66715A]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#333C32]">
                  Expiry Date
                </label>

                <input
                  type="date"
                  name="expiryDate"
                  required
                  min={new Date().toLocaleDateString('en-CA')}
                  value={form.expiryDate}
                  onChange={updateForm}
                  className="w-full rounded-lg border border-[#D8D8CC] px-4 py-3 outline-none focus:border-[#66715A]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#333C32]">
                  Usage Limit
                </label>

                <input
                  type="number"
                  name="usageLimit"
                  min="1"
                  step="1"
                  value={form.usageLimit}
                  onChange={updateForm}
                  placeholder="Unlimited"
                  className="w-full rounded-lg border border-[#D8D8CC] px-4 py-3 outline-none focus:border-[#66715A]"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Leave empty for unlimited usage.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={resetForm}
                className="rounded-md border border-gray-300 px-6 py-3 text-sm text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-[#333C32] px-6 py-3 text-sm text-white hover:bg-[#66715A] disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Save Changes'
                    : 'Create Promotion'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Promotions Table */}
      <div className="space-y-4">
        <div>
          <h2 className="font-serif text-2xl text-[#333C32]">
            All Promotions
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            View and manage your discount codes.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#E7E4D9] bg-white">
          {loading ? (
            <div className="p-12 text-center text-gray-500">
              Loading promotions...
            </div>
          ) : promotions.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              No promotions created yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-[#F5F3EB] text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Code</th>
                    <th className="px-5 py-4">Discount</th>
                    <th className="px-5 py-4">Minimum Order</th>
                    <th className="px-5 py-4">Usage</th>
                    <th className="px-5 py-4">Expiry</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EEECE5]">
                  {promotions.map((promotion) => {
                    const expired =
                      new Date(promotion.expiryDate) <= new Date()

                    const limitReached =
                      promotion.usageLimit !== null &&
                      promotion.usageCount >= promotion.usageLimit

                    const active =
                      promotion.isActive &&
                      !expired &&
                      !limitReached

                    return (
                      <tr key={promotion._id}>
                        <td className="px-5 py-4">
                          <span className="font-semibold tracking-wide text-[#333C32]">
                            {promotion.code}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-700">
                          {promotion.discountType === 'percentage'
                            ? `${promotion.discountValue}%`
                            : formatPrice(promotion.discountValue)}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-700">
                          {formatPrice(promotion.minimumOrderAmount)}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-700">
                          {promotion.usageCount}
                          {' / '}
                          {promotion.usageLimit ?? 'Unlimited'}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-700">
                          {new Date(
                            promotion.expiryDate
                          ).toLocaleDateString('en-ZA')}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              active
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {active
                              ? 'Active'
                              : expired
                                ? 'Expired'
                                : limitReached
                                  ? 'Limit Reached'
                                  : 'Inactive'}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => openEditForm(promotion)}
                              className="text-sm font-medium text-[#66715A] hover:underline"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => togglePromotion(promotion)}
                              disabled={expired || limitReached}
                              className={`text-sm font-medium hover:underline disabled:cursor-not-allowed disabled:opacity-40 ${
                                promotion.isActive
                                  ? 'text-red-600'
                                  : 'text-green-700'
                              }`}
                            >
                              {promotion.isActive
                                ? 'Deactivate'
                                : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="text-xs text-gray-400">
          Expired promotions and promotions that have reached their usage
          limit cannot be activated.
        </p>

        {expiredCount > 0 && (
          <p className="text-sm text-gray-500">
            {expiredCount} promotion(s) have expired.
          </p>
        )}
      </div>
    </div>
  )
}

export default AdminPromotions
