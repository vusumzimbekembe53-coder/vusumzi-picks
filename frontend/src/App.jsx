
import React from 'react'
import { Routes, Route } from 'react-router-dom'

import { CartProvider } from './context/CartContext'

import Navbar from './Components/Navbar'
import Footer from './Components/Footer'
import AdminRoute from './Components/AdminRoute'
import AdminLayout from './Components/AdminLayout'

// Store pages
import Home from './Pages/Home'
import Shop from './Pages/Shop'
import About from './Pages/About'
import Contact from './Pages/Contact'
import Cart from './Pages/Cart'
import Login from './Pages/Login'
import Product from './Pages/Product'
import Checkout from './Pages/Checkout'
import Register from './Pages/Register'
import ForgotPassword from './Pages/ForgotPassword'
import Account from './Pages/Account'

// Admin pages
import AdminDashboard from './Pages/Admin/AdminDashboard'
import AdminProducts from './Pages/Admin/AdminProducts'
import AdminProductForm from './Pages/Admin/AdminProductForm'
import AdminOrders from './Pages/Admin/AdminOrders'
import AdminCustomers from './Pages/Admin/AdminCustomers'
import AdminInventory from './Pages/Admin/AdminInventory'
import AdminPromotions from './Pages/Admin/AdminPromotions'

const AdminComingSoon = ({ title }) => (
  <div className="rounded-xl border border-[#E7E4D9] bg-white p-8">
    <h1 className="text-2xl font-serif text-[#333C32]">
      {title}
    </h1>

    <p className="mt-2 text-gray-500">
      This section is currently being developed.
    </p>
  </div>
)

const StoreLayout = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/account" element={<Account />} />
        </Routes>
      </main>

      <Footer />
    </div>
  )
}

const App = () => {
  return (
    <CartProvider>
      <Routes>
        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />

          <Route path="products" element={<AdminProducts />} />

          <Route
            path="products/new"
            element={<AdminProductForm />}
          />

          <Route
            path="products/edit/:id"
            element={<AdminProductForm />}
          />

          <Route path="orders" element={<AdminOrders />} />

          <Route path="customers" element={<AdminCustomers />} />

          <Route path="inventory" element={<AdminInventory />} />

          <Route path="promotions" element={<AdminPromotions />} />

          <Route
            path="settings"
            element={<AdminComingSoon title="Settings" />}
          />
        </Route>

        {/* Customer store routes */}
        <Route path="/*" element={<StoreLayout />} />
      </Routes>
    </CartProvider>
  )
}

export default App
