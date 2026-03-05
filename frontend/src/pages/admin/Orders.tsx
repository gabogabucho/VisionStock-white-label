import { useEffect, useState } from 'react'
import { Download, Eye, X, Check } from 'lucide-react'
import { ordersApi } from '../../api/client'
import type { Order, OrderStatus } from '../../api/client'

function StatusBadge({ estado }: { estado: OrderStatus }) {
    return <span className={`badge badge-${estado}`}>{estado}</span>
}

function OrderDetailModal({ order, onClose, onRefresh }: { order: Order; onClose: () => void; onRefresh: () => void }) {
    const [loading, setLoading] = useState(false)

    const handleConfirm = async () => {
        setLoading(true)
        await ordersApi.confirm(order.id)
        onRefresh()
        onClose()
    }

    const handleCancel = async () => {
        if (!confirm('¿Cancelar esta orden?')) return
        setLoading(true)
        await ordersApi.cancel(order.id)
        onRefresh()
        onClose()
    }

    return (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="modal" style={{ maxWidth: 600 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <div className="modal-title" style={{ margin: 0 }}>Orden #{order.id}</div>
                    <StatusBadge estado={order.estado} />
                </div>
                <div style={{ fontSize: '0.8rem', color: 'rgba(255,248,240,0.45)', marginBottom: 16 }}>
                    {new Date(order.created_at).toLocaleString('es-AR')}
                    {order.notas && <span> · {order.notas}</span>}
                </div>
                <div className="table-wrap">
                    <table>
                        <thead><tr><th>Producto</th><th>Precio Unit.</th><th>Cantidad</th><th>Subtotal</th></tr></thead>
                        <tbody>
                            {order.items.map(item => (
                                <tr key={item.id}>
                                    <td>{item.product?.nombre ?? '-'}</td>
                                    <td>${item.precio_unitario.toLocaleString('es-AR')}</td>
                                    <td>{item.cantidad}</td>
                                    <td>${(item.precio_unitario * item.cantidad).toLocaleString('es-AR')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div style={{ textAlign: 'right', marginTop: 12, color: '#d4a017', fontWeight: 700, fontSize: '1.1rem' }}>
                    Total: ${order.total.toLocaleString('es-AR')}
                </div>
                <div className="modal-footer">
                    <button className="btn btn-outline" onClick={onClose}><X size={14} /> Cerrar</button>
                    {order.estado === 'borrador' && (
                        <>
                            <button className="btn btn-danger" onClick={handleCancel} disabled={loading}><X size={14} /> Cancelar</button>
                            <button className="btn btn-success" onClick={handleConfirm} disabled={loading}><Check size={14} /> Confirmar</button>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

export default function Orders() {
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)
    const [selected, setSelected] = useState<Order | null>(null)
    const [estadoFiltro, setEstadoFiltro] = useState<OrderStatus | ''>('')

    const load = () => {
        setLoading(true)
        ordersApi.list({ estado: estadoFiltro || undefined }).then(r => setOrders(r.data)).finally(() => setLoading(false))
    }

    useEffect(() => { load() }, [estadoFiltro])

    const exportar = async (formato: 'csv' | 'xlsx') => {
        const r = await ordersApi.export(formato)
        const url = URL.createObjectURL(r.data)
        const a = document.createElement('a')
        a.href = url
        a.download = `ventas.${formato}`
        a.click()
    }

    return (
        <>
            <div className="page-header">
                <div>
                    <div className="page-title">Órdenes</div>
                    <div className="page-subtitle">Historial de ventas y pedidos</div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn btn-outline" onClick={() => exportar('csv')}><Download size={15} /> CSV</button>
                    <button className="btn btn-outline" onClick={() => exportar('xlsx')}><Download size={15} /> Excel</button>
                </div>
            </div>
            <div className="page-body">
                <div style={{ marginBottom: 20 }}>
                    <select className="select" style={{ width: 200 }} value={estadoFiltro} onChange={e => setEstadoFiltro(e.target.value as any)}>
                        <option value="">Todos los estados</option>
                        <option value="borrador">Borrador</option>
                        <option value="confirmado">Confirmado</option>
                        <option value="cancelado">Cancelado</option>
                    </select>
                </div>

                {loading && <div className="loading-center"><div className="spinner" /></div>}

                {!loading && orders.length === 0 && (
                    <div className="empty-state">
                        <div className="empty-state-icon">📋</div>
                        <div className="empty-state-text">No hay órdenes con ese filtro</div>
                    </div>
                )}

                {!loading && orders.length > 0 && (
                    <div className="card" style={{ padding: 0 }}>
                        <div className="table-wrap">
                            <table>
                                <thead><tr><th>#</th><th>Fecha</th><th>Estado</th><th>Bombones</th><th>Total</th><th></th></tr></thead>
                                <tbody>
                                    {orders.map(o => (
                                        <tr key={o.id}>
                                            <td style={{ color: '#d4a017', fontWeight: 600 }}>#{o.id}</td>
                                            <td style={{ color: 'rgba(255,248,240,0.6)', fontSize: '0.82rem' }}>{new Date(o.created_at).toLocaleString('es-AR')}</td>
                                            <td><StatusBadge estado={o.estado} /></td>
                                            <td>{o.items.reduce((s, i) => s + i.cantidad, 0)} ud.</td>
                                            <td style={{ color: '#d4a017', fontWeight: 700 }}>${o.total.toLocaleString('es-AR')}</td>
                                            <td>
                                                <button className="btn btn-outline" style={{ padding: '5px 12px' }} onClick={() => setSelected(o)}>
                                                    <Eye size={13} /> Ver
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {selected && <OrderDetailModal order={selected} onClose={() => setSelected(null)} onRefresh={load} />}
        </>
    )
}
