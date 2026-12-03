
import React, { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()

 const navItems = [
  { name: 'Dashboard', path: '/admin', icon: '▦', end: true },
  { name: 'Products', path: '/admin/products', icon: '▧' },
  { name: 'Inventory', path: '/admin/inventory', icon: '▣' },
  { name: 'Orders', path: '/admin/orders', icon: '▤' },
  { name: 'Customers', path: '/admin/customers', icon: '♙' },
  { name: 'Promotions', path: '/admin/promotions', icon: '%' },
  { name: 'Settings', path: '/admin/settings', icon: '⚙' },
]

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('user')

    window.dispatchEvent(new Event('vusumzipicks-auth-change'))

    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-[#F5F3EB] flex">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#333C32] text-white flex flex-col transform transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-6 py-7 border-b border-white/10">
          <Link to="/admin" className="text-2xl font-serif tracking-wide">
            Vusumzipicks<span className="text-[#B78C6C]">.</span>
          </Link>

          <p className="text-xs text-white/50 mt-2 tracking-widest uppercase">
            Administration
          </p>
        </div>

        <nav className="flex-1 px-4 py-7 space-y-2">
          <p className="text-xs uppercase tracking-widest text-white/40 px-3 mb-4">
            Management
          </p>

          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-3 rounded-lg transition ${
                  isActive
                    ? 'bg-[#66715A] text-white'
                    : 'text-white/65 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="text-xl w-5 text-center">{item.icon}</span>
              <span className="text-sm">{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-3 text-sm text-white/65 hover:text-white transition"
          >
            <span>←</span>
            Visit Store
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/65 hover:text-red-300 transition"
          >
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col">

        <header className="h-16 bg-white border-b border-[#E7E4D9] flex items-center justify-between px-5 md:px-8">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-2xl text-[#333C32]"
            aria-label="Open navigation"
          >
            ☰
          </button>

          <div className="hidden lg:block">
            <p className="text-sm text-gray-500">
              Store Management
            </p>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-[#333C32]">
                Administrator
              </p>
              <p className="text-xs text-gray-400">
                Vusumzipicks
              </p>
            </div>

            <div className="w-9 h-9 rounded-full bg-[#66715A] text-white flex items-center justify-center font-medium">
              A
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  )
}

export default AdminLayout
