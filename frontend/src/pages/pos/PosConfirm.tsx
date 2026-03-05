import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ordersApi, posApi } from '../../api/client'
import type { Order, POSTicket } from '../../api/client'
import { CheckCircle, Printer, RotateCcw } from 'lucide-react'
import { brand, formatCurrency } from '../../config/brand'

export default function PosConfirm() {
    const { orderId } = useParams<{ orderId: string }>()
    const navigate = useNavigate()
    const [order, setOrder] = useState<Order | null>(null)
    const [ticket, setTicket] = useState<POSTicket | null>(null)
    const [confirming, setConfirming] = useState(false)
    const [confirmed, setConfirmed] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        if (!orderId) return
        ordersApi.get(Number(orderId)).then(r => setOrder(r.data))
    }, [orderId])

    const handleConfirmar = async () => {
        if (!orderId) return
        setConfirming(true)
        setError('')
        try {
            await ordersApi.confirm(Number(orderId))
            const tk = await posApi.ticket(Number(orderId))
            setTicket(tk.data)
            setConfirmed(true)
        } catch (e: any) {
            setError(e?.response?.data?.detail || 'Error al confirmar la orden')
        } finally {
            setConfirming(false)
        }
    }

    const handlePrint = () => window.print()

    if (!order) return <div className="loading-center"><div className="spinner" /></div>

    return (
        <div className="pos-layout">
            <div className="pos-header">
                <div className="pos-header-logo">🍫 Choco POS</div>
            </div>
            <div className="pos-body">
                <div className="detect-steps" style={{ marginBottom: 28 }}>
                    <div className="step done"><div className="step-circle">✓</div> Foto de Caja</div>
                    <div className="step-divider" />
                    <div className="step done"><div className="step-circle">✓</div> Revisión</div>
                    <div className="step-divider" />
                    <div className="step active"><div className="step-circle">3</div> Confirmar</div>
                </div>

                {!confirmed ? (
                    <div className="card">
                        <div className="card-title">🧾 Resumen de la Orden #{orderId}</div>
                        <div style={{ margin: '16px 0' }}>
                            {order.items.map(item => (
                                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(212,160,23,0.07)' }}>
                                    <span>{item.product?.nombre} × {item.cantidad}</span>
                                    <span style={{ color: '#d4a017', fontWeight: 600 }}>
                                        ${(item.precio_unitario * item.cantidad).toLocaleString('es-AR')}
                                    </span>
                                </div>
                            ))}
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, fontWeight: 800, fontSize: '1.3rem' }}>
                                <span>TOTAL:</span>
                                <span style={{ color: '#d4a017' }}>${order.total.toLocaleString('es-AR')}</span>
                            </div>
                        </div>

                        {error && <div className="alert alert-error" style={{ marginBottom: 12 }}>{error}</div>}

                        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                            <button className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }}
                                onClick={() => navigate('/pos/review')}>
                                ← Volver a editar
                            </button>
                            <button className="btn btn-primary" style={{ flex: 2, justifyContent: 'center', padding: 14 }}
                                onClick={handleConfirmar} disabled={confirming}>
                                {confirming ? 'Confirmando...' : <><CheckCircle size={16} /> Confirmar y Emitir Ticket</>}
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        <div style={{ textAlign: 'center', marginBottom: 24 }}>
                            <div style={{ color: '#2ecc71', marginBottom: 8 }}><CheckCircle size={48} /></div>
                            <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>¡Venta confirmada!</div>
                            <div style={{ color: 'rgba(255,248,240,0.5)', fontSize: '0.85rem' }}>El stock fue actualizado automáticamente</div>
                        </div>

                        {ticket && (
                            <div className="ticket" id="ticket-print">
                                <div className="ticket-header">
                                    <div className="ticket-title">{brand.ticketHeader}</div>
                                    <div style={{ fontSize: '11px', marginTop: 4 }}>{new Date(ticket.fecha).toLocaleString('es-AR')}</div>
                                    <div style={{ fontSize: '11px' }}>Ticket #{ticket.numero_ticket}</div>
                                </div>
                                {ticket.items.map(item => (
                                    <div className="ticket-row" key={item.id}>
                                        <span>{item.product?.nombre} x{item.cantidad}</span>
                                        <span>${(item.precio_unitario * item.cantidad).toLocaleString('es-AR')}</span>
                                    </div>
                                ))}
                                <div className="ticket-total">
                                    <div className="ticket-row"><span>TOTAL</span><span>${ticket.total.toLocaleString('es-AR')}</span></div>
                                </div>
                                <div style={{ textAlign: 'center', marginTop: 12, fontSize: '11px', color: '#888' }}>{brand.ticketFooter}</div>
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                            <button className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={handlePrint}>
                                <Printer size={15} /> Imprimir
                            </button>
                            <button className="btn btn-primary" style={{ flex: 2, justifyContent: 'center', padding: 14 }}
                                onClick={() => { sessionStorage.clear(); navigate('/pos') }}>
                                <RotateCcw size={15} /> Nueva Venta
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
