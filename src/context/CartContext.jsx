
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

const CartContext = createContext()

const GUEST_CART_KEY = 'vusumzipicks-cart:guest'
const OLD_CART_KEY = 'vusumzipicks-cart'

// Identify whose cart should be loaded.
const getCartOwner = () => {
  try {
    const token =
      localStorage.getItem('token') ||
      sessionStorage.getItem('token')

    const savedUser =
      localStorage.getItem('user') ||
      sessionStorage.getItem('user')

    if (token && savedUser) {
      const user = JSON.parse(savedUser)
      const userId = user.id || user._id

      if (userId) {
        return `vusumzipicks-cart:user:${userId}`
      }
    }

    return GUEST_CART_KEY
  } catch {
    return GUEST_CART_KEY
  }
}

// Load a particular user's cart.
const loadCart = (ownerKey) => {
  try {
    const savedCart = localStorage.getItem(ownerKey)

    if (savedCart) {
      return JSON.parse(savedCart)
    }

    // Migrate the old shared cart to the guest cart only.
    if (
      ownerKey === GUEST_CART_KEY &&
      localStorage.getItem(OLD_CART_KEY)
    ) {
      const oldCart = JSON.parse(
        localStorage.getItem(OLD_CART_KEY)
      )

      localStorage.setItem(
        GUEST_CART_KEY,
        JSON.stringify(oldCart)
      )

      localStorage.removeItem(OLD_CART_KEY)

      return oldCart
    }

    return []
  } catch {
    return []
  }
}

export const CartProvider = ({ children }) => {
  const [cartState, setCartState] = useState(() => {
    const ownerKey = getCartOwner()

    return {
      ownerKey,
      items: loadCart(ownerKey),
    }
  })

  const { ownerKey, items: cartItems } = cartState

  // Save the cart under its owner's unique key.
  useEffect(() => {
    localStorage.setItem(
      ownerKey,
      JSON.stringify(cartItems)
    )
  }, [ownerKey, cartItems])

  // Detect login, logout, registration and account changes.
  useEffect(() => {
    const syncCartOwner = () => {
      const newOwnerKey = getCartOwner()

      setCartState((current) => {
        if (current.ownerKey === newOwnerKey) {
          return current
        }

        return {
          ownerKey: newOwnerKey,
          items: loadCart(newOwnerKey),
        }
      })
    }

    window.addEventListener(
      'vusumzipicks-auth-change',
      syncCartOwner
    )

    // Also detect authentication changes in another browser tab.
    window.addEventListener('storage', syncCartOwner)

    return () => {
      window.removeEventListener(
        'vusumzipicks-auth-change',
        syncCartOwner
      )

      window.removeEventListener('storage', syncCartOwner)
    }
  }, [])

  // Get a consistent product ID.
  const getProductId = (product) =>
    String(product._id || product.id)

  // Add product to cart.
  const addToCart = (product) => {
    const productId = getProductId(product)

    setCartState((current) => {
      const existingItem = current.items.find((item) => {
        const sameProduct =
          getProductId(item) === productId

        const sameFabric =
          (item.selectedFabric || '') ===
          (product.selectedFabric || '')

        const sameFeet =
          (item.selectedFeet || '') ===
          (product.selectedFeet || '')

        return sameProduct && sameFabric && sameFeet
      })

      if (existingItem) {
        return {
          ...current,
          items: current.items.map((item) =>
            item.cartItemId === existingItem.cartItemId
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        }
      }

      return {
        ...current,
        items: [
          ...current.items,
          {
            ...product,
            productId,
            cartItemId: `${productId}-${Date.now()}-${Math.random()
              .toString(36)
              .slice(2, 8)}`,
            quantity: 1,
          },
        ],
      }
    })
  }

  // Remove item.
  const removeFromCart = (cartItemId) => {
    setCartState((current) => ({
      ...current,
      items: current.items.filter(
        (item) => item.cartItemId !== cartItemId
      ),
    }))
  }

  // Increase quantity.
  const increaseQuantity = (cartItemId) => {
    setCartState((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.cartItemId === cartItemId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ),
    }))
  }

  // Decrease quantity.
  const decreaseQuantity = (cartItemId) => {
    setCartState((current) => ({
      ...current,
      items: current.items
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0),
    }))
  }

  // Total number of items.
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  )

  // Calculate subtotal.
  const cartSubtotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price) * item.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        cartCount,
        cartSubtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart must be used inside CartProvider')
  }

  return context
}
