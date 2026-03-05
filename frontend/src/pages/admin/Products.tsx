import { useEffect, useState, useRef } from 'react'
import { Plus, Pencil, Trash2, Search, Package } from 'lucide-react'
import { productsApi } from '../../api/client'
import type { Product } from '../../api/client'

function ProductModal({ product, onClose, onSaved }: {
    product?: Product | null
    onClose: () => void
    onSaved: () => void
}) {
    const [nombre, setNombre] = useState(product?.nombre ?? '')
    const [descripcion, setDescripcion] = useState(product?.descripcion ?? '')
    const [precio, setPrecio] = useState(String(product?.precio ?? ''))
    const [imagen, setImagen] = useState<File | null>(null)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setError('')
        try {
            const fd = new FormData()
            fd.append('nombre', nombre)
            fd.append('descripcion', descripcion)
            fd.append('precio', precio)
            if (imagen) fd.append('imagen', imagen)
            if (product) {
                await productsApi.update(product.id, fd)
            } else {
                await productsApi.create(fd)
            }
            onSaved()
            onClose()
        } catch {
            setError('Error al guardar el producto')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="modal">
                <div className="modal-title">{product ? 'Editar Producto' : 'Nuevo Bombón'}</div>
                {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="form-group">
                        <label className="form-label">Nombre *</label>
                        <input className="input" value={nombre} onChange={e => setNombre(e.target.value)} required placeholder="Ej: Trufa de Café" />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Descripción (ayuda a la IA a reconocerlo)</label>
                        <textarea className="input" rows={3} value={descripcion} onChange={e => setDescripcion(e.target.value)}
                            placeholder="Ej: Bombón redondo oscuro con chispas de café, cubierto de cacao en polvo..." />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Precio ($) *</label>
                        <input className="input" type="number" min="0" step="0.01" value={precio} onChange={e => setPrecio(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Imagen de referencia</label>
                        <div className="upload-area" style={{ padding: 20 }}>
                            <input type="file" accept="image/*" onChange={e => setImagen(e.target.files?.[0] ?? null)} />
                            {imagen ? (
                                <div style={{ color: '#d4a017' }}>✓ {imagen.name}</div>
                            ) : (
                                <>
                                    <div className="upload-icon"><Package size={28} /></div>
                                    <div className="upload-text">Hacé clic o arrastrá una imagen</div>
                                    <div className="upload-sub">Ayuda a la IA a identificar el bombón</div>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-outline" onClick={onClose}>Cancelar</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Guardando...' : product ? 'Actualizar' : 'Crear Producto'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default function Products() {
    const [products, setProducts] = useState<Product[]>([])
    const [search, setSearch] = useState('')
    const [editing, setEditing] = useState<Product | null | undefined>(undefined)
    const [loading, setLoading] = useState(true)

    const load = () => {
        setLoading(true)
        productsApi.list().then(r => setProducts(r.data)).finally(() => setLoading(false))
    }

    useEffect(() => { load() }, [])

    const handleDelete = async (p: Product) => {
        if (!confirm(`¿Desactivar "${p.nombre}"?`)) return
        await productsApi.delete(p.id)
        load()
    }

    const filtered = products.filter(p =>
        p.nombre.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <>
            <div className="page-header">
                <div>
                    <div className="page-title">Productos</div>
                    <div className="page-subtitle">Catálogo de bombones — usado por la IA para detección</div>
                </div>
                <button className="btn btn-primary" onClick={() => setEditing(null)}>
                    <Plus size={16} /> Nuevo Bombón
                </button>
            </div>
            <div className="page-body">
                <div style={{ position: 'relative', marginBottom: 20 }}>
                    <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,248,240,0.4)' }} />
                    <input className="input" style={{ paddingLeft: 36 }} placeholder="Buscar producto..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>

                {loading && <div className="loading-center"><div className="spinner" /></div>}

                {!loading && filtered.length === 0 && (
                    <div className="empty-state">
                        <div className="empty-state-icon">🍫</div>
                        <div className="empty-state-text">{search ? 'Sin resultados' : 'No hay productos. ¡Creá el primero!'}</div>
                    </div>
                )}

                <div className="product-grid">
                    {filtered.map(p => (
                        <div className="product-card" key={p.id}>
                            <div className="product-card-img">
                                {p.imagen_path ? (
                                    <img src={p.imagen_path} alt={p.nombre} style={{ width: '100%', height: '100%' }} />
                                ) : '🍫'}
                            </div>
                            <div className="product-card-body">
                                <div className="product-card-name">{p.nombre}</div>
                                {p.descripcion && <div style={{ fontSize: '0.72rem', color: 'rgba(255,248,240,0.45)', marginTop: 2, lineHeight: 1.4 }}>{p.descripcion.substring(0, 60)}…</div>}
                                <div className="product-card-price">${p.precio.toLocaleString('es-AR')}</div>
                                <div className="product-card-actions">
                                    <button className="btn btn-outline" style={{ flex: 1, padding: '6px 0', justifyContent: 'center' }} onClick={() => setEditing(p)}>
                                        <Pencil size={13} /> Editar
                                    </button>
                                    <button className="btn btn-danger" style={{ padding: '6px 10px' }} onClick={() => handleDelete(p)}>
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {editing !== undefined && (
                <ProductModal product={editing} onClose={() => setEditing(undefined)} onSaved={load} />
            )}
        </>
    )
}
