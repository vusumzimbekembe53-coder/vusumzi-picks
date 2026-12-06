
import React from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import Product3DViiewer from '../Components/Product3DViiewer'

const Cart = () => {
  const {
    cartItems,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    cartSubtotal,
  } = useCart()

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
    }).format(price)

  if (cartItems.length === 0) {
    return (
      <section className="min-h-screen bg-[#F5F3EB] px-6 py-24">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-serif text-4xl text-[#333C32]">
            Your Cart
          </h1>

          <p className="mt-4 text-[#66715A]">
            Your cart is currently empty. Find something beautiful for your home.
          </p>

          <Link
            to="/shop"
            className="mt-8 inline-block bg-[#66715A] px-8 py-3 text-white transition hover:bg-[#333C32]"
          >
            Explore Furniture
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="min-h-screen bg-[#F5F3EB] px-4 py-16 sm:px-6 lg:px-12">
      <div className="mx-auto max-w-7xl">

        <div className="mb-12">
          <p className="text-sm uppercase tracking-[0.25em] text-[#A8AA91]">
            Your selection
          </p>

          <h1 className="mt-3 font-serif text-4xl text-[#333C32] sm:text-5xl">
            Shopping Cart
          </h1>

          <p className="mt-4 text-[#66715A]">
            Review your furniture and selected finishes before checkout.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-[1fr_350px]">

          {/* Cart items */}
          <div className="space-y-6">
            {cartItems.map((item) => {
             const itemKey = item.cartItemId

              const isSofa = item.category === 'sofa'

              return (
                <article
                  key={itemKey}
                  className="overflow-hidden border border-[#E3E1D7] bg-white"
                >
                  <div className="grid md:grid-cols-[240px_1fr]">

                    {/* 3D product preview */}
                    <div className="flex min-h-[220px] items-center justify-center overflow-hidden bg-[#EFEEE7]">
                      {item.model ? (
                        <div className="h-[240px] w-full">
                          <Product3DViiewer
                            modelPath={item.model}
                            fabricColor={item.fabricColor || '#C8BBA7'}
                            feetColor={item.feetColor || '#8B5E3C'}
                            enableCustomization={isSofa}
                          />
                        </div>
                      ) : (
                        <div className="text-sm text-[#66715A]">
                          Furniture preview unavailable
                        </div>
                      )}
                    </div>

                    {/* Product details */}
                    <div className="flex flex-col justify-between p-6">

                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <h2 className="font-serif text-2xl text-[#333C32]">
                              {item.name}
                            </h2>

                            <p className="mt-2 text-lg font-medium text-[#66715A]">
                              {formatPrice(item.price)}
                            </p>
                          </div>

                          <button
                            onClick={() => removeFromCart(itemKey)}
                            className="text-sm text-[#A36F57] transition hover:text-[#333C32]"
                          >
                            Remove
                          </button>
                        </div>

                        {/* Sofa customisation details */}
                        {isSofa && (
                          <div className="mt-5 space-y-3 border-t border-[#E3E1D7] pt-4">
                            <p className="text-xs uppercase tracking-wider text-[#A8AA91]">
                              Your selected finishes
                            </p>

                            {item.selectedFabric && (
                              <div className="flex items-center gap-3 text-sm text-[#66715A]">
                                <span
                                  className="h-5 w-5 rounded-full border border-[#D5D2C7]"
                                  style={{
                                    backgroundColor: item.fabricColor || '#C8BBA7',
                                  }}
                                />
                                <span>
                                  Fabric: {item.selectedFabric}
                                </span>
                              </div>
                            )}

                            {item.selectedFeet && (
                              <div className="flex items-center gap-3 text-sm text-[#66715A]">
                                <span
                                  className="h-5 w-5 rounded-full border border-[#D5D2C7]"
                                  style={{
                                    backgroundColor: item.feetColor || '#8B5E3C',
                                  }}
                                />
                                <span>
                                  Feet: {item.selectedFeet}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Quantity and item total */}
                      <div className="mt-8 flex flex-wrap items-center justify-between gap-5">
                        <div className="flex items-center border border-[#DAD8CE]">
                          <button
                            onClick={() => decreaseQuantity(itemKey)}
                            className="px-4 py-2 text-lg text-[#333C32] hover:bg-[#F5F3EB]"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            −
                          </button>

                          <span className="min-w-10 text-center text-sm text-[#333C32]">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() => increaseQuantity(itemKey)}
                            className="px-4 py-2 text-lg text-[#333C32] hover:bg-[#F5F3EB]"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            +
                          </button>
                        </div>

                        <p className="font-medium text-[#333C32]">
                          {formatPrice(Number(item.price) * item.quantity)}
                        </p>
                      </div>

                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          {/* Order summary */}
          <aside className="h-fit border border-[#E3E1D7] bg-white p-6">
            <h2 className="font-serif text-2xl text-[#333C32]">
              Order Summary
            </h2>

            <div className="mt-6 space-y-4 text-sm text-[#66715A]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(cartSubtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span>Delivery</span>
                <span>Calculated at checkout</span>
              </div>
            </div>

            <div className="my-6 border-t border-[#E3E1D7]" />

            <div className="flex justify-between text-lg font-medium text-[#333C32]">
              <span>Total</span>
              <span>{formatPrice(cartSubtotal)}</span>
            </div>

           <Link
  to="/checkout"
  className="mt-8 block w-full bg-[#66715A] px-6 py-4 text-center text-sm uppercase tracking-wider text-white transition hover:bg-[#333C32]"
>
  Proceed to Checkout
</Link>

            <Link
              to="/shop"
              className="mt-5 block text-center text-sm text-[#66715A] underline underline-offset-4 hover:text-[#333C32]"
            >
              Continue shopping
            </Link>
          </aside>

        </div>
      </div>
    </section>
  )
}

export default Cart
