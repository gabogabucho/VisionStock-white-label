import axios from 'axios'

// URL relativa: las llamadas /api/... pasan por el proxy de Vite → backend
const api = axios.create({
  baseURL: '',
})

export default api

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Product {
  id: number
  nombre: string
  descripcion?: string
  precio: number
  imagen_path?: string
  activo: boolean
  created_at: string
}

export interface OrderItem {
  id: number
  product_id: number
  cantidad: number
  precio_unitario: number
  product: Product
}

export type OrderStatus = 'borrador' | 'confirmado' | 'cancelado'

export interface Order {
  id: number
  estado: OrderStatus
  total: number
  notas?: string
  imagen_deteccion?: string
  created_at: string
  items: OrderItem[]
}

export interface StockLevel {
  product: Product
  stock_actual: number
}

export interface StockMovement {
  id: number
  product_id: number
  delta: number
  motivo?: string
  order_id?: number
  created_at: string
}

export interface DetectionResult {
  detecciones: Record<string, number>
  confianza?: string
  modelo_usado: string
  raw_response?: string
}

export interface POSTicket {
  order_id: number
  numero_ticket: string
  items: OrderItem[]
  total: number
  fecha: string
  estado: string
}

export interface DashboardStats {
  total_ventas_hoy: number
  total_ordenes_hoy: number
  total_bombones_vendidos_hoy: number
  producto_mas_vendido?: string
  ordenes_por_estado: Record<string, number>
  stock_bajo: StockLevel[]
}

// ── API Calls ─────────────────────────────────────────────────────────────────

export const productsApi = {
  list: (activo?: boolean) => api.get<Product[]>('/api/products/', { params: { activo } }),
  get: (id: number) => api.get<Product>(`/api/products/${id}`),
  create: (data: FormData) => api.post<Product>('/api/products/', data),
  update: (id: number, data: FormData) => api.put<Product>(`/api/products/${id}`, data),
  delete: (id: number) => api.delete(`/api/products/${id}`),
}

export const ordersApi = {
  list: (params?: object) => api.get<Order[]>('/api/orders/', { params }),
  get: (id: number) => api.get<Order>(`/api/orders/${id}`),
  create: (data: object) => api.post<Order>('/api/orders/', data),
  confirm: (id: number, notas?: string) => api.post<Order>(`/api/orders/${id}/confirmar`, { notas }),
  cancel: (id: number) => api.post<Order>(`/api/orders/${id}/cancelar`),
  export: (formato: 'csv' | 'xlsx', params?: object) =>
    api.get('/api/orders/exportar', { params: { formato, ...params }, responseType: 'blob' }),
}

export const stockApi = {
  list: () => api.get<StockLevel[]>('/api/stock/'),
  adjust: (data: { product_id: number; delta: number; motivo?: string }) =>
    api.post<StockMovement>('/api/stock/ajuste', data),
  movements: (productId: number) => api.get<StockMovement[]>(`/api/stock/${productId}/movimientos`),
}

export const aiApi = {
  detect: (formData: FormData) => api.post<DetectionResult>('/api/ai/detectar', formData),
}

export const posApi = {
  ticket: (orderId: number) => api.get<POSTicket>(`/api/pos/${orderId}/ticket`),
}

export const dashboardApi = {
  stats: () => api.get<DashboardStats>('/api/dashboard/'),
}
