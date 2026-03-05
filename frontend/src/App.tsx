import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, NavLink } from 'react-router-dom'
import { LayoutDashboard, Package, ShoppingCart, BarChart3, Camera, ChevronRight, Menu, X } from 'lucide-react'
import { brand } from './config/brand'

// Admin pages
import Dashboard from './pages/admin/Dashboard'
import Products from './pages/admin/Products'
import Orders from './pages/admin/Orders'
import Stock from './pages/admin/Stock'

// POS pages
import PosCapture from './pages/pos/PosCapture'
import PosReview from './pages/pos/PosReview'
import PosConfirm from './pages/pos/PosConfirm'

function AdminLayout() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <div className="layout">
      <button className="menu-toggle" onClick={() => setOpen(o => !o)} aria-label="Menú">
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      <div className={`sidebar-overlay ${open ? 'open' : ''}`} onClick={close} />

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">{brand.appEmoji}</div>
          <div>
            <div className="sidebar-logo-text">{brand.appName}</div>
            <div className="sidebar-logo-sub">{brand.tagline}</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          <div className="sidebar-section">Principal</div>
          <NavLink to="/admin" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={close}>
            <LayoutDashboard size={16} /> Dashboard
          </NavLink>
          <NavLink to="/admin/products" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={close}>
            <Package size={16} /> Productos
          </NavLink>
          <NavLink to="/admin/orders" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={close}>
            <ShoppingCart size={16} /> Órdenes
          </NavLink>
          <NavLink to="/admin/stock" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={close}>
            <BarChart3 size={16} /> Stock
          </NavLink>

          <div className="sidebar-section" style={{ marginTop: 24 }}>Punto de Venta</div>
          <NavLink to="/pos" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={close}>
            <Camera size={16} /> Ir a POS
            <ChevronRight size={13} style={{ marginLeft: 'auto' }} />
          </NavLink>
        </nav>
      </aside>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="orders" element={<Orders />} />
          <Route path="stock" element={<Stock />} />
          <Route path="*" element={<Navigate to="/admin" />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/admin" />} />
        <Route path="/admin/*" element={<AdminLayout />} />
        <Route path="/pos" element={<PosCapture />} />
        <Route path="/pos/review" element={<PosReview />} />
        <Route path="/pos/confirm/:orderId" element={<PosConfirm />} />
      </Routes>
    </BrowserRouter>
  )
}
