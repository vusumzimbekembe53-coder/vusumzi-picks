
import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../services/api'

const initialForm = {
  name: '',
  description: '',
  price: '',
  category: 'sofa',
  stock: '',
  features: '',
  isActive: true,
}

const AdminProductForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const isEditing = Boolean(id)

  const [formData, setFormData] = useState(initialForm)
  const [existingImages, setExistingImages] = useState([])
  const [newImages, setNewImages] = useState([])
  const [modelFile, setModelFile] = useState(null)
  const [existingModel, setExistingModel] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEditing) return

    const fetchProduct = async () => {
      try {
        setLoading(true)

        const response = await api(`/products/${id}`)
        const product = response.product

        setFormData({
          name: product.name || '',
          description: product.description || '',
          price: product.price ?? '',
          category: product.category || 'sofa',
          stock: product.stock ?? 0,
          features: (product.features || []).join('\n'),
          isActive: product.isActive ?? true,
        })

        setExistingImages(product.images || [])
        setExistingModel(product.model || '')
      } catch (err) {
        setError(err.message || 'Failed to load product.')
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id, isEditing])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || [])

    if (existingImages.length + newImages.length + selectedFiles.length > 8) {
      setError('You can upload a maximum of 8 product images.')
      e.target.value = ''
      return
    }

    setError('')

    setNewImages((prev) => [...prev, ...selectedFiles])
    e.target.value = ''
  }

  const removeExistingImage = (index) => {
    setExistingImages((prev) =>
      prev.filter((_, i) => i !== index)
    )
  }

  const removeNewImage = (index) => {
    setNewImages((prev) =>
      prev.filter((_, i) => i !== index)
    )
  }

  const handleModelChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    if (!file.name.toLowerCase().endsWith('.glb')) {
      setError('Please select a GLB model file.')
      e.target.value = ''
      return
    }

    if (file.size > 50 * 1024 * 1024) {
      setError('The 3D model must not exceed 50 MB.')
      e.target.value = ''
      return
    }

    setError('')
    setModelFile(file)
    e.target.value = ''
  }

  const uploadMedia = async () => {
    if (newImages.length === 0 && !modelFile) {
      return {
        images: existingImages,
        model: existingModel,
      }
    }

    const uploadData = new FormData()

    newImages.forEach((image) => {
      uploadData.append('images', image)
    })

    if (modelFile) {
      uploadData.append('model', modelFile)
    }

    const response = await api('/uploads/product-media', {
      method: 'POST',
      body: uploadData,
    })

    return {
      images: [
        ...existingImages,
        ...(response.images || []),
      ],
      model: response.model || existingModel,
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      setSaving(true)

      // Upload files first
      const media = await uploadMedia()

      // Prepare product data
      const productData = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        images: media.images,
        model: media.model,
        features: formData.features
          .split('\n')
          .map((feature) => feature.trim())
          .filter(Boolean),
      }

      if (isEditing) {
        await api(`/products/${id}`, {
          method: 'PUT',
          body: JSON.stringify(productData),
        })
      } else {
        await api('/products', {
          method: 'POST',
          body: JSON.stringify(productData),
        })
      }

      navigate('/admin/products')
    } catch (err) {
      setError(err.message || 'Failed to save product.')
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-[#D9D9CE] bg-white px-4 py-3 text-sm outline-none focus:border-[#66715A]'

  const labelClass =
    'mb-2 block text-sm font-medium text-[#333C32]'

  if (loading) {
    return (
      <p className="p-8 text-[#66715A]">
        Loading product...
      </p>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8">
        <Link
          to="/admin/products"
          className="text-sm text-[#66715A] hover:underline"
        >
          ← Back to Products
        </Link>

        <h1 className="mt-4 text-2xl font-semibold text-[#333C32]">
          {isEditing ? 'Edit Product' : 'Add New Product'}
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your furniture and home decor products.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Product Information */}
        <section className="rounded-xl border border-[#E5E3DA] bg-white p-6">
          <h2 className="mb-5 font-semibold text-[#333C32]">
            Product Information
          </h2>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>Product Name</label>
              <input
                className={inputClass}
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="e.g. Modern Lounge Sofa"
              />
            </div>

            <div>
              <label className={labelClass}>Description</label>
              <textarea
                className={inputClass}
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="5"
                required
                placeholder="Describe your product..."
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Price (R)</label>
                <input
                  className={inputClass}
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Stock Quantity</label>
                <input
                  className={inputClass}
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Category</label>
              <select
                className={inputClass}
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="sofa">Sofa</option>
                <option value="table">Table</option>
                <option value="chair">Chair</option>
                <option value="storage">Storage</option>
                <option value="home-accessory">Home Accessory</option>
              </select>
            </div>
          </div>
        </section>

        {/* Product Images */}
        <section className="rounded-xl border border-[#E5E3DA] bg-white p-6">
          <h2 className="mb-2 font-semibold text-[#333C32]">
            Product Images
          </h2>

          <p className="mb-5 text-sm text-gray-500">
            Upload up to 8 product images. JPG, PNG and WebP are supported.
          </p>

          <label className={labelClass}>
            Choose Product Images
          </label>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleImageChange}
            className={inputClass}
          />

          {(existingImages.length > 0 || newImages.length > 0) && (
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {existingImages.map((image, index) => (
                <div key={`${image}-${index}`} className="relative">
                  <img
                    src={image}
                    alt={`Product ${index + 1}`}
                    className="h-32 w-full rounded-lg object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeExistingImage(index)}
                    className="absolute right-2 top-2 rounded-full bg-red-600 px-2 py-1 text-xs text-white"
                  >
                    Remove
                  </button>
                </div>
              ))}

              {newImages.map((image, index) => (
                <div key={`${image.name}-${index}`} className="relative">
                  <img
                    src={URL.createObjectURL(image)}
                    alt={image.name}
                    className="h-32 w-full rounded-lg object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    className="absolute right-2 top-2 rounded-full bg-red-600 px-2 py-1 text-xs text-white"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3D Model */}
        <section className="rounded-xl border border-[#E5E3DA] bg-white p-6">
          <h2 className="mb-2 font-semibold text-[#333C32]">
            3D Product Model
          </h2>

          <p className="mb-5 text-sm text-gray-500">
            Upload your Blender GLB model. Maximum size: 50 MB.
          </p>

          {existingModel && (
            <p className="mb-3 break-all text-sm text-green-700">
              Existing model: {existingModel}
            </p>
          )}

          <label className={labelClass}>
            Choose GLB Model
          </label>

          <input
            type="file"
            accept=".glb,model/gltf-binary"
            onChange={handleModelChange}
            className={inputClass}
          />

          {modelFile && (
            <div className="mt-3 flex items-center justify-between rounded-lg bg-[#F5F3EB] p-3 text-sm">
              <span className="break-all text-[#333C32]">
                {modelFile.name}
              </span>

              <button
                type="button"
                onClick={() => setModelFile(null)}
                className="ml-3 text-red-600"
              >
                Remove
              </button>
            </div>
          )}
        </section>

        {/* Features */}
        <section className="rounded-xl border border-[#E5E3DA] bg-white p-6">
          <h2 className="mb-5 font-semibold text-[#333C32]">
            Product Features
          </h2>

          <label className={labelClass}>Features</label>

          <textarea
            className={inputClass}
            name="features"
            value={formData.features}
            onChange={handleChange}
            rows="4"
            placeholder={'Comfortable cushioning\nPremium materials\nModern design'}
          />

          <p className="mt-2 text-xs text-gray-500">
            Enter one feature per line.
          </p>
        </section>

        {/* Product Status */}
        <section className="rounded-xl border border-[#E5E3DA] bg-white p-6">
          <label className="flex items-center gap-3 text-sm font-medium text-[#333C32]">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="h-4 w-4 accent-[#66715A]"
            />
            Product is active and visible in the store
          </label>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap justify-end gap-3">
          <Link
            to="/admin/products"
            className="rounded-lg border border-[#D9D9CE] px-6 py-3 text-sm text-[#333C32]"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#66715A] px-6 py-3 text-sm font-medium text-white hover:bg-[#526047] disabled:opacity-60"
          >
            {saving
              ? 'Uploading and Saving...'
              : isEditing
                ? 'Update Product'
                : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default AdminProductForm
