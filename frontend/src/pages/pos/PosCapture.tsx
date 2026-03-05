import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, Upload, AlertTriangle, Loader2, ArrowRight, LayoutDashboard, Video, VideoOff, FlipHorizontal } from 'lucide-react'
import { aiApi, productsApi } from '../../api/client'
import { brand } from '../../config/brand'

type Mode = 'choose' | 'upload' | 'camera'

export default function PosCapture() {
    const navigate = useNavigate()
    const [mode, setMode] = useState<Mode>('choose')
    const [file, setFile] = useState<File | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [dragOver, setDragOver] = useState(false)
    const [cameraOn, setCameraOn] = useState(false)
    const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment')

    const inputRef = useRef<HTMLInputElement>(null)
    const videoRef = useRef<HTMLVideoElement>(null)
    const streamRef = useRef<MediaStream | null>(null)

    // ── Upload mode ──────────────────────────────────────────────────────────
    const handleFile = (f: File) => {
        setFile(f)
        setPreview(URL.createObjectURL(f))
        setError('')
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setDragOver(false)
        const f = e.dataTransfer.files[0]
        if (f && f.type.startsWith('image/')) handleFile(f)
    }

    // ── Camera mode ──────────────────────────────────────────────────────────
    const startCamera = async (facing: 'environment' | 'user' = facingMode) => {
        setError('')
        try {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(t => t.stop())
            }
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
            })
            streamRef.current = stream
            if (videoRef.current) {
                videoRef.current.srcObject = stream
                videoRef.current.play()
            }
            setCameraOn(true)
        } catch {
            setError('No se pudo acceder a la cámara. Verificá que el navegador tenga permiso.')
        }
    }

    const stopCamera = () => {
        streamRef.current?.getTracks().forEach(t => t.stop())
        streamRef.current = null
        setCameraOn(false)
    }

    const flipCamera = () => {
        const next = facingMode === 'environment' ? 'user' : 'environment'
        setFacingMode(next)
        startCamera(next)
    }

    const capturePhoto = useCallback(() => {
        if (!videoRef.current) return
        const canvas = document.createElement('canvas')
        canvas.width = videoRef.current.videoWidth
        canvas.height = videoRef.current.videoHeight
        canvas.getContext('2d')!.drawImage(videoRef.current, 0, 0)
        canvas.toBlob(blob => {
            if (!blob) return
            const f = new File([blob], 'captura.jpg', { type: 'image/jpeg' })
            setFile(f)
            setPreview(URL.createObjectURL(f))
            stopCamera()
        }, 'image/jpeg', 0.92)
    }, [])

    const enterCamera = async () => {
        setMode('camera')
        setFile(null)
        setPreview(null)
        await startCamera()
    }

    const resetCamera = async () => {
        setFile(null)
        setPreview(null)
        await startCamera()
    }

    // ── AI Detection ─────────────────────────────────────────────────────────
    const handleDetect = async () => {
        if (!file) return
        setLoading(true)
        setError('')
        try {
            const pRes = await productsApi.list(true)
            if (pRes.data.length === 0) {
                setError(`No hay productos en el catálogo. Cargalos primero en el panel admin.`)
                return
            }
            const fd = new FormData()
            fd.append('imagen', file)
            const res = await aiApi.detect(fd)
            sessionStorage.setItem('detectionResult', JSON.stringify(res.data))
            sessionStorage.setItem('detectionProducts', JSON.stringify(pRes.data))
            navigate('/pos/review')
        } catch (e: any) {
            setError(e?.response?.data?.detail || 'Error al procesar la imagen')
        } finally {
            setLoading(false)
        }
    }

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <div className="pos-layout">
            <div className="pos-header">
                <div className="pos-header-logo">🍫 Choco POS</div>
                <a href="/admin" className="btn btn-outline" style={{ fontSize: '0.8rem' }}>
                    <LayoutDashboard size={14} /> Panel Admin
                </a>
            </div>

            <div className="pos-body">
                {/* Steps */}
                <div className="detect-steps" style={{ marginBottom: 28 }}>
                    <div className="step active"><div className="step-circle">1</div> Foto de Caja</div>
                    <div className="step-divider" />
                    <div className="step"><div className="step-circle">2</div> Revisión</div>
                    <div className="step-divider" />
                    <div className="step"><div className="step-circle">3</div> Confirmar</div>
                </div>

                {/* Mode chooser */}
                {mode === 'choose' && (
                    <div className="card">
                        <div className="card-title" style={{ marginBottom: 20 }}>📷 ¿Cómo querés obtener la foto?</div>
                        <div className="grid-2" style={{ gap: 16 }}>
                            <button
                                className="btn btn-outline"
                                style={{ flexDirection: 'column', padding: 28, gap: 12, height: 'auto', borderRadius: 12 }}
                                onClick={() => setMode('upload')}
                            >
                                <Upload size={32} style={{ color: '#d4a017' }} />
                                <span style={{ fontWeight: 700 }}>Subir imagen</span>
                                <span style={{ fontSize: '0.75rem', color: 'rgba(255,248,240,0.45)', fontWeight: 400 }}>
                                    Elegí una foto desde el dispositivo
                                </span>
                            </button>
                            <button
                                className="btn btn-outline"
                                style={{ flexDirection: 'column', padding: 28, gap: 12, height: 'auto', borderRadius: 12 }}
                                onClick={enterCamera}
                            >
                                <Camera size={32} style={{ color: '#d4a017' }} />
                                <span style={{ fontWeight: 700 }}>Usar cámara</span>
                                <span style={{ fontSize: '0.75rem', color: 'rgba(255,248,240,0.45)', fontWeight: 400 }}>
                                    Fotografiá la caja en vivo
                                </span>
                            </button>
                        </div>
                    </div>
                )}

                {/* Upload mode */}
                {mode === 'upload' && (
                    <div className="card" style={{ marginBottom: 20 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <div className="card-title" style={{ margin: 0 }}>📁 Subir imagen</div>
                            <button className="btn btn-outline" style={{ fontSize: '0.78rem', padding: '5px 12px' }}
                                onClick={() => { setFile(null); setPreview(null); setMode('choose') }}>← Volver</button>
                        </div>

                        {!preview ? (
                            <div
                                className={`upload-area ${dragOver ? 'drag-over' : ''}`}
                                onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                                onDragLeave={() => setDragOver(false)}
                                onDrop={handleDrop}
                                onClick={() => inputRef.current?.click()}
                            >
                                <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }}
                                    onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
                                <div className="upload-icon"><Upload size={36} /></div>
                                <div className="upload-text">Hacé clic o arrastrá la foto aquí</div>
                                <div className="upload-sub">JPG, PNG, WEBP — máx. 10 MB</div>
                            </div>
                        ) : (
                            <div style={{ position: 'relative' }}>
                                <img src={preview} alt="Preview" style={{ width: '100%', maxHeight: 380, objectFit: 'contain', borderRadius: 8, background: '#1a0a05' }} />
                                <button className="btn btn-outline"
                                    onClick={() => { setFile(null); setPreview(null) }}
                                    style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(26,10,5,0.85)' }}>
                                    Cambiar foto
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Camera mode */}
                {mode === 'camera' && (
                    <div className="card" style={{ marginBottom: 20 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <div className="card-title" style={{ margin: 0 }}>📷 Cámara en vivo</div>
                            <button className="btn btn-outline" style={{ fontSize: '0.78rem', padding: '5px 12px' }}
                                onClick={() => { stopCamera(); setFile(null); setPreview(null); setMode('choose') }}>← Volver</button>
                        </div>

                        {/* Live preview (before capture) */}
                        {!preview && (
                            <>
                                <div style={{ position: 'relative', background: '#0a0300', borderRadius: 10, overflow: 'hidden', marginBottom: 14 }}>
                                    <video ref={videoRef} autoPlay playsInline muted
                                        style={{ width: '100%', maxHeight: 380, display: 'block', objectFit: 'cover' }} />
                                    {!cameraOn && (
                                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
                                            <VideoOff size={40} style={{ color: 'rgba(255,248,240,0.3)' }} />
                                            <span style={{ color: 'rgba(255,248,240,0.4)', fontSize: '0.85rem' }}>Iniciando cámara…</span>
                                        </div>
                                    )}
                                </div>
                                <div style={{ display: 'flex', gap: 10 }}>
                                    <button className="btn btn-outline" style={{ flexShrink: 0 }} onClick={flipCamera} title="Girar cámara">
                                        <FlipHorizontal size={16} />
                                    </button>
                                    <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', padding: 14, fontSize: '1rem' }}
                                        disabled={!cameraOn} onClick={capturePhoto}>
                                        <Camera size={20} /> Tomar Foto
                                    </button>
                                </div>
                            </>
                        )}

                        {/* After capture */}
                        {preview && (
                            <div style={{ position: 'relative' }}>
                                <img src={preview} alt="Captura" style={{ width: '100%', maxHeight: 380, objectFit: 'contain', borderRadius: 8, background: '#1a0a05' }} />
                                <button className="btn btn-outline" onClick={resetCamera}
                                    style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(26,10,5,0.85)' }}>
                                    <Video size={13} /> Nueva foto
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Error */}
                {error && (
                    <div className="alert alert-error" style={{ marginBottom: 16 }}>
                        <AlertTriangle size={16} style={{ flexShrink: 0 }} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Detect button — shown once a file/capture is ready */}
                {file && (
                    <button
                        className="btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '1rem', borderRadius: 10 }}
                        disabled={loading}
                        onClick={handleDetect}
                    >
                        {loading
                            ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Analizando con IA…</>
                            : <><Camera size={18} /> Detectar Bombones <ArrowRight size={16} /></>}
                    </button>
                )}

                {loading && (
                    <div style={{ textAlign: 'center', marginTop: 14, color: 'rgba(255,248,240,0.45)', fontSize: '0.82rem' }}>
                        Gemini está analizando la imagen… puede tomar unos segundos.
                    </div>
                )}
            </div>
        </div>
    )
}
