import { useEffect, useState } from 'react'
import { Plus, RefreshCw } from 'lucide-react'
import { stockApi, productsApi } from '../../api/client'
import type { StockLevel, Product } from '../../api/client'

function AjusteModal({ onClose, onSaved, products }: { onClose: () => void; onSaved: () => void; products: Product[] }) {
    const [productId, setProductId] = useState('')
    const [delta, setDelta] = useState('')
    const [motivo, setMotivo] = useState('')
    const [saving, setSaving] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        await stockApi.adjust({ product_id: Number(productId), delta: Number(delta), motivo })
        setSaving(false)
        onSaved()
        onClose()
    }

    return (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="modal">
                <div className="modal-title">Ajuste Manual de Stock</div>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="form-group">
                        <label className="form-label">Producto *</label>
                        <select className="select" value={productId} onChange={e => setProductId(e.target.value)} required>
                            <option value="">Seleccioná un producto</option>
                            {products.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Delta (cantidad) — positivo = entrada, negativo = salida *</label>
                        <input className="input" type="number" value={delta} onChange={e => setDelta(e.target.value)} required
                            placeholder="Ej: 10 o -3" />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Motivo</label>
                        <input className="input" value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Ej: Carga inicial, merma, etc." />
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-outline" onClick={onClose}>Cancelar</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Guardando...' : 'Registrar Ajuste'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default function Stock() {
    const [stock, setStock] = useState<StockLevel[]>([])
    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)

    const load = () => {
        setLoading(true)
        Promise.all([stockApi.list(), productsApi.list(true)])
            .then(([s, p]) => { setStock(s.data); setProducts(p.data) })
            .finally(() => setLoading(false))
    }

    useEffect(() => { load() }, [])

    const getColor = (n: number) => n <= 0 ? '#e74c3c' : n <= 5 ? '#e0c040' : '#2ecc71'

    return (
        <>
            <div className="page-header">
                <div>
                    <div className="page-title">Stock</div>
                    <div className="page-subtitle">Inventario actual basado en movimientos de ventas y ajustes</div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn btn-outline" onClick={load}><RefreshCw size={15} /> Actualizar</button>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={15} /> Ajuste Manual</button>
                </div>
            </div>
            <div className="page-body">
                {loading && <div className="loading-center"><div className="spinner" /></div>}

                {!loading && (
                    <div className="card" style={{ padding: 0 }}>
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr><th>Producto</th><th>Precio</th><th>Stock Actual</th><th>Estado</th></tr>
                                </thead>
                                <tbody>
                                    {stock.length === 0 ? (
                                        <tr><td colSpan={4} style={{ textAlign: 'center', color: 'rgba(255,248,240,0.4)', padding: 40 }}>
                                            Sin productos. Cargá productos primero.
                                        </td></tr>
                                    ) : stock.map(s => (
                                        <tr key={s.product.id}>
                                            <td style={{ fontWeight: 500 }}>{s.product.nombre}</td>
                                            <td style={{ color: '#d4a017' }}>${s.product.precio.toLocaleString('es-AR')}</td>
                                            <td>
                                                <span style={{ color: getColor(s.stock_actual), fontWeight: 700, fontSize: '1.1rem' }}>
                                                    {s.stock_actual}
                                                </span>
                                                <span style={{ fontSize: '0.75rem', color: 'rgba(255,248,240,0.4)', marginLeft: 4 }}>ud.</span>
                                            </td>
                                            <td>
                                                {s.stock_actual <= 0 ? (
                                                    <span className="badge" style={{ background: 'rgba(192,57,43,0.15)', color: '#e74c3c' }}>Sin stock</span>
                                                ) : s.stock_actual <= 5 ? (
                                                    <span className="badge badge-borrador">Stock bajo</span>
                                                ) : (
                                                    <span className="badge badge-confirmado">OK</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
            {showModal && <AjusteModal onClose={() => setShowModal(false)} onSaved={load} products={products} />}
        </>
    )
}
