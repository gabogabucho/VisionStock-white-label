import { useEffect, useState } from 'react'
import { TrendingUp, ShoppingBag, Package, AlertTriangle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { dashboardApi } from '../../api/client'
import type { DashboardStats } from '../../api/client'

export default function Dashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null)
    const [error, setError] = useState('')

    useEffect(() => {
        dashboardApi.stats()
            .then(r => setStats(r.data))
            .catch(() => setError('No se pudo cargar el dashboard. ¿Está corriendo el backend?'))
    }, [])

    const chartData = stats
        ? Object.entries(stats.ordenes_por_estado).map(([k, v]) => ({
            name: k.charAt(0).toUpperCase() + k.slice(1),
            cantidad: v,
        }))
        : []

    return (
        <>
            <div className="page-header">
                <div>
                    <div className="page-title">Dashboard</div>
                    <div className="page-subtitle">Resumen del día · {new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
                </div>
            </div>
            <div className="page-body">
                {error && <div className="alert alert-error" style={{ marginBottom: 20 }}><AlertTriangle size={16} />{error}</div>}

                {!stats && !error && <div className="loading-center"><div className="spinner" /><span>Cargando...</span></div>}

                {stats && (
                    <>
                        <div className="kpi-grid">
                            <div className="kpi-card">
                                <div className="kpi-icon"><TrendingUp size={20} /></div>
                                <div className="kpi-label">Ventas Hoy</div>
                                <div className="kpi-value">${stats.total_ventas_hoy.toLocaleString('es-AR')}</div>
                                <div className="kpi-sub">{stats.total_ordenes_hoy} órdenes confirmadas</div>
                            </div>
                            <div className="kpi-card">
                                <div className="kpi-icon"><ShoppingBag size={20} /></div>
                                <div className="kpi-label">Bombones Vendidos</div>
                                <div className="kpi-value">{stats.total_bombones_vendidos_hoy}</div>
                                <div className="kpi-sub">unidades hoy</div>
                            </div>
                            <div className="kpi-card">
                                <div className="kpi-icon"><Package size={20} /></div>
                                <div className="kpi-label">Más Vendido</div>
                                <div className="kpi-value" style={{ fontSize: '1.1rem', marginTop: 4 }}>{stats.producto_mas_vendido || '—'}</div>
                                <div className="kpi-sub">histórico general</div>
                            </div>
                            <div className="kpi-card">
                                <div className="kpi-icon"><AlertTriangle size={20} /></div>
                                <div className="kpi-label">Stock Bajo</div>
                                <div className="kpi-value" style={{ color: stats.stock_bajo.length > 0 ? '#e74c3c' : '#2ecc71' }}>
                                    {stats.stock_bajo.length}
                                </div>
                                <div className="kpi-sub">productos con stock ≤ 5</div>
                            </div>
                        </div>

                        <div className="grid-2" style={{ gap: 20 }}>
                            <div className="card">
                                <div className="card-title">Órdenes por Estado</div>
                                <ResponsiveContainer width="100%" height={200}>
                                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,160,23,0.1)" />
                                        <XAxis dataKey="name" tick={{ fill: 'rgba(255,248,240,0.5)', fontSize: 12 }} />
                                        <YAxis tick={{ fill: 'rgba(255,248,240,0.5)', fontSize: 12 }} />
                                        <Tooltip contentStyle={{ background: '#2a1208', border: '1px solid rgba(212,160,23,0.2)', borderRadius: 8 }} />
                                        <Bar dataKey="cantidad" fill="#d4a017" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="card">
                                <div className="card-title">⚠️ Productos con Stock Bajo</div>
                                {stats.stock_bajo.length === 0 ? (
                                    <div style={{ color: '#2ecc71', marginTop: 12, fontSize: '0.9rem' }}>✓ Todos los productos tienen stock suficiente</div>
                                ) : (
                                    <div style={{ marginTop: 8 }}>
                                        {stats.stock_bajo.map(item => (
                                            <div key={item.product.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(212,160,23,0.07)' }}>
                                                <span style={{ fontSize: '0.875rem' }}>{item.product.nombre}</span>
                                                <span style={{ color: item.stock_actual <= 0 ? '#e74c3c' : '#e0c040', fontWeight: 700 }}>
                                                    {item.stock_actual} ud.
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </>
    )
}
