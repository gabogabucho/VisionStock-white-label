import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Plus, Minus, AlertTriangle, Loader2 } from 'lucide-react'
import { ordersApi } from '../../api/client'
import type { DetectionResult, Product } from '../../api/client'
import { brand, formatCurrency } from '../../config/brand'

interface ReviewItem {
    product: Product
    cantidad: number
}

export default function PosReview() {
    const navigate = useNavigate()
    const [items, setItems] = useState<ReviewItem[]>([])
    const [notas, setNotas] = useState('')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [unrecognized, setUnrecognized] = useState<string[]>([])

    useEffect(() => {
        const rawResult = sessionStorage.getItem('detectionResult')
        const rawProducts = sessionStorage.getItem('detectionProducts')
        if (!rawResult || !rawProducts) { navigate('/pos'); return }

        const result: DetectionResult = JSON.parse(rawResult)
        const products: Product[] = JSON.parse(rawProducts)

        const matched: ReviewItem[] = []
        const missed: string[] = []

        Object.entries(result.detecciones).forEach(([name, qty]) => {
            const p = products.find(p => p.nombre.toLowerCase() === name.toLowerCase())
            if (p) {
                matched.push({ product: p, cantidad: qty })
            } else {
                missed.push(name)
            }
        })

        // Also add products with 0 count so user can manually add
        products.forEach(p => {
            if (!matched.find(m => m.product.id === p.id)) {
                matched.push({ product: p, cantidad: 0 })
            }
        })

        setItems(matched)
        setUnrecognized(missed)
    }, [navigate])

    const changeQty = (idx: number, delta: number) => {
        setItems(prev => prev.map((it, i) => i === idx ? { ...it, cantidad: Math.max(0, it.cantidad + delta) } : it))
    }

    const detectedItems = items.filter(i => i.cantidad > 0)
    const total = detectedItems.reduce((s, i) => s + i.product.precio * i.cantidad, 0)

    const handleConfirmar = async () => {
        if (detectedItems.length === 0) { setError('Debe haber al menos 1 bombón en la orden'); return }
        setSaving(true)
        setError('')
        try {
            const order = await ordersApi.create({
                items: detectedItems.map(i => ({ product_id: i.product.id, cantidad: i.cantidad, precio_unitario: i.product.precio })),
                notas,
            })
            navigate(`/pos/confirm/${order.data.id}`)
        } catch {
            setError('Error al crear la orden')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="pos-layout">
            <div className="pos-header">
                <div className="pos-header-logo">{brand.appEmoji} {brand.posName}</div>
                <button className="btn btn-outline" onClick={() => navigate('/pos')}><ArrowLeft size={14} /> Volver</button>
            </div>
            <div className="pos-body">
                <div className="detect-steps" style={{ marginBottom: 28 }}>
                    <div className="step done"><div className="step-circle">✓</div> Foto de Caja</div>
                    <div className="step-divider" />
                    <div className="step active"><div className="step-circle">2</div> Revisión</div>
                    <div className="step-divider" />
                    <div className="step"><div className="step-circle">3</div> Confirmar</div>
                </div>

                {unrecognized.length > 0 && (
                    <div className="alert alert-warn" style={{ marginBottom: 16, flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                        <div style={{ display: 'flex', gap: 8 }}><AlertTriangle size={15} /> La IA detectó tipos no reconocidos en el catálogo:</div>
                        <div style={{ fontSize: '0.8rem' }}>{unrecognized.join(', ')}</div>
                    </div>
                )}

                <div className="card" style={{ marginBottom: 16 }}>
                    <div className="card-title" style={{ marginBottom: 16 }}>✏️ Revisá y editá las cantidades</div>
                    {items.map((item, idx) => (
                        <div key={item.product.id} style={{
                            padding: '12px 0',
                            borderBottom: '1px solid rgba(212,160,23,0.07)',
                            opacity: item.cantidad === 0 ? 0.4 : 1
                        }}>
                            {/* Fila superior: nombre + subtotal */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.product.nombre}</div>
                                    <div style={{ fontSize: '0.75rem', color: '#d4a017' }}>${item.product.precio.toLocaleString('es-AR')} c/u</div>
                                </div>
                                <div style={{ fontWeight: 700, fontSize: '1rem', color: item.cantidad > 0 ? '#d4a017' : 'rgba(255,248,240,0.4)', flexShrink: 0, marginLeft: 8 }}>
                                    ${(item.product.precio * item.cantidad).toLocaleString('es-AR')}
                                </div>
                            </div>
                            {/* Fila inferior: controles de cantidad */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <button className="btn btn-outline" style={{ width: 36, height: 36, padding: 0, justifyContent: 'center', flexShrink: 0 }}
                                    onClick={() => changeQty(idx, -1)}><Minus size={14} /></button>
                                <span style={{ minWidth: 32, textAlign: 'center', fontWeight: 700, fontSize: '1.2rem', color: item.cantidad > 0 ? '#d4a017' : 'inherit' }}>
                                    {item.cantidad}
                                </span>
                                <button className="btn btn-outline" style={{ width: 36, height: 36, padding: 0, justifyContent: 'center', flexShrink: 0 }}
                                    onClick={() => changeQty(idx, 1)}><Plus size={14} /></button>
                            </div>
                        </div>
                    ))}

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, fontWeight: 800, fontSize: '1.2rem' }}>
                        <span>Total:</span>
                        <span>{formatCurrency(total)}</span>
                    </div>
                </div>

                <div className="form-group" style={{ marginBottom: 16 }}>
                    <label className="form-label">Notas opcionales</label>
                    <input className="input" value={notas} onChange={e => setNotas(e.target.value)} placeholder="Observaciones de la venta..." />
                </div>

                {error && <div className="alert alert-error" style={{ marginBottom: 12 }}><AlertTriangle size={15} />{error}</div>}

                <button
                    className="btn btn-primary"
                    style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '1rem', borderRadius: 10 }}
                    disabled={saving || detectedItems.length === 0}
                    onClick={handleConfirmar}
                >
                    {saving ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Creando orden...</> : <>Crear Orden <ArrowRight size={16} /></>}
                </button>
            </div>
        </div>
    )
}
