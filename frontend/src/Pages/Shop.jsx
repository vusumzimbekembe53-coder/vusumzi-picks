
import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import Product3DViiewer from '../Components/Product3DViiewer'

const Shop = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await api('/products')
      setProducts(data.products || [])
    } catch (err) {
      console.error('Failed to fetch products:', err)
      setError(err.message || 'Unable to load products.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  return (
    <main className="min-h-screen bg-[#F5F3EB] text-[#333C32]">
      <section className="mx-auto max-w-4xl px-6 py-16 text-center md:px-12 md:py-24">
        <p className="mb-5 text-sm uppercase tracking-[0.2em] text-[#66715A]">
          The Vusumzipicks Collection
        </p>

        <h1 className="font-serif text-4xl font-medium leading-tight md:text-6xl">
          Find something that feels like home.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#666B60] md:text-lg">
          Take your time exploring our furniture collection. Rotate each piece
          in 3D, have a closer look, and find something that belongs in your space.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-20 md:px-12">
        <div className="mb-8 flex items-center justify-between border-b border-[#D8D8CC] pb-5">
          <h2 className="font-serif text-2xl md:text-3xl">
            Our Collection
          </h2>

          <p className="text-sm text-[#666B60]">
            {products.length} {products.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>

        {loading && (
          <div className="py-16 text-center">
            <p className="text-[#666B60]">Loading our collection...</p>
          </div>
        )}

        {!loading && error && (
          <div className="py-16 text-center">
            <p className="mb-4 text-red-600">{error}</p>

            <button
              onClick={fetchProducts}
              className="rounded-md bg-[#333C32] px-6 py-3 text-white transition-colors hover:bg-[#66715A]"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const imagePath = product.images?.[0] || ''

              return (
                <article key={product._id} className="group space-y-4">
                  {/* Independent interactive 3D viewer */}
                  <div className="overflow-hidden rounded-lg">
                    <Product3DViiewer
                      modelPath={product.model}
                      imagePath={imagePath}
                      enableCustomization={product.category === 'sofa'}
                    />
                  </div>

                  <div>
                    <p className="mb-2 text-xs uppercase tracking-[0.15em] text-[#66715A]">
                      {product.category?.replace('-', ' ') || 'Furniture'}
                    </p>

                    <h3 className="font-serif text-xl text-[#333C32]">
                      {product.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#666B60]">
                      {product.description ||
                        'Discover this beautiful piece from our collection.'}
                    </p>

                    <p className="mt-3 font-medium">
                      R {Number(product.price).toLocaleString('en-ZA')}
                    </p>
                  </div>

                  <Link
                    to={`/product/${product._id}`}
                    className="block w-full rounded-md border border-[#66715A] py-3 text-center text-[#66715A] transition-colors duration-300 hover:bg-[#66715A] hover:text-white"
                  >
                    View Product
                  </Link>
                </article>
              )
            })}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-[#666B60]">
              Our collection is being prepared. Please check back soon.
            </p>
          </div>
        )}
      </section>

      <section className="bg-[#A8AA91] px-6 py-16 text-center md:py-20">
        <p className="mb-4 text-sm uppercase tracking-[0.2em] text-[#333C32]">
          Made to feel like yours
        </p>

        <h2 className="font-serif text-3xl text-[#333C32] md:text-5xl">
          Have something specific in mind?
        </h2>

        <p className="mx-auto mt-5 max-w-xl leading-relaxed text-[#333C32]">
          We're working towards giving you more ways to personalise your
          furniture, from fabric choices to finishing details.
        </p>

        <Link
          to="/contact"
          className="mt-8 inline-block rounded-md bg-[#333C32] px-8 py-3 text-white transition-colors hover:bg-[#66715A]"
        >
          Talk to us
        </Link>
      </section>
    </main>
  )
}

export default Shop
