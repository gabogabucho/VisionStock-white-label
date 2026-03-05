from datetime import datetime
from typing import Optional, List, Dict
from pydantic import BaseModel, ConfigDict
from models import OrderStatus


# ── Product ──────────────────────────────────────────────────────────────────

class ProductBase(BaseModel):
    nombre: str
    descripcion: Optional[str] = None
    precio: float = 0.0
    activo: bool = True


class ProductCreate(ProductBase):
    pass


class ProductUpdate(ProductBase):
    nombre: Optional[str] = None
    precio: Optional[float] = None
    activo: Optional[bool] = None


class ProductOut(ProductBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    imagen_path: Optional[str] = None
    created_at: datetime


# ── Order Item ────────────────────────────────────────────────────────────────

class OrderItemIn(BaseModel):
    product_id: int
    cantidad: int
    precio_unitario: float


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    product_id: int
    cantidad: int
    precio_unitario: float
    product: ProductOut


# ── Order ─────────────────────────────────────────────────────────────────────

class OrderCreate(BaseModel):
    items: List[OrderItemIn]
    notas: Optional[str] = None
    imagen_deteccion: Optional[str] = None


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    estado: OrderStatus
    total: float
    notas: Optional[str] = None
    imagen_deteccion: Optional[str] = None
    created_at: datetime
    items: List[OrderItemOut] = []


class OrderConfirm(BaseModel):
    notas: Optional[str] = None


# ── Stock ─────────────────────────────────────────────────────────────────────

class StockMovementCreate(BaseModel):
    product_id: int
    delta: int
    motivo: Optional[str] = None


class StockMovementOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    product_id: int
    delta: int
    motivo: Optional[str] = None
    order_id: Optional[int] = None
    created_at: datetime


class StockLevelOut(BaseModel):
    product: ProductOut
    stock_actual: int


# ── AI Detection ──────────────────────────────────────────────────────────────

class DetectionResult(BaseModel):
    detecciones: Dict[str, int]          # {"Trufa de Café": 3, ...}
    confianza: Optional[str] = None
    modelo_usado: str = "claude-3-5-sonnet-20241022"
    raw_response: Optional[str] = None


# ── POS / Caja ────────────────────────────────────────────────────────────────

class POSTicket(BaseModel):
    order_id: int
    numero_ticket: str
    items: List[OrderItemOut]
    total: float
    fecha: datetime
    estado: str = "emitido"


# ── Dashboard ─────────────────────────────────────────────────────────────────

class DashboardStats(BaseModel):
    total_ventas_hoy: float
    total_ordenes_hoy: int
    total_bombones_vendidos_hoy: int
    producto_mas_vendido: Optional[str] = None
    ordenes_por_estado: Dict[str, int]
    stock_bajo: List[StockLevelOut]
