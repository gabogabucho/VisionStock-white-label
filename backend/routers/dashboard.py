from datetime import date, datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, cast, Date
from database import get_db
from models import Order, OrderItem, Product, StockMovement, OrderStatus
from schemas import DashboardStats, StockLevelOut

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

UMBRAL_STOCK_BAJO = 5


@router.get("/", response_model=DashboardStats)
def dashboard(db: Session = Depends(get_db)):
    hoy = date.today()

    ordenes_hoy = (
        db.query(Order)
        .filter(
            cast(Order.created_at, Date) == hoy,
            Order.estado == OrderStatus.confirmado,
        )
        .all()
    )

    total_ventas_hoy = sum(o.total for o in ordenes_hoy)
    total_ordenes_hoy = len(ordenes_hoy)
    total_bombones_hoy = sum(
        sum(i.cantidad for i in o.items) for o in ordenes_hoy
    )

    # Most sold product (all time, confirmed orders)
    top = (
        db.query(Product.nombre, func.sum(OrderItem.cantidad).label("total"))
        .join(OrderItem, Product.id == OrderItem.product_id)
        .join(Order, Order.id == OrderItem.order_id)
        .filter(Order.estado == OrderStatus.confirmado)
        .group_by(Product.nombre)
        .order_by(func.sum(OrderItem.cantidad).desc())
        .first()
    )

    # Orders by status (all time)
    por_estado = {s.value: 0 for s in OrderStatus}
    counts = db.query(Order.estado, func.count(Order.id)).group_by(Order.estado).all()
    for estado, cnt in counts:
        por_estado[estado.value] = cnt

    # Low stock
    products = db.query(Product).filter(Product.activo == True).all()
    stock_bajo = []
    for p in products:
        nivel = int(
            db.query(func.coalesce(func.sum(StockMovement.delta), 0))
            .filter(StockMovement.product_id == p.id)
            .scalar()
        )
        if nivel <= UMBRAL_STOCK_BAJO:
            stock_bajo.append(StockLevelOut(product=p, stock_actual=nivel))

    return DashboardStats(
        total_ventas_hoy=total_ventas_hoy,
        total_ordenes_hoy=total_ordenes_hoy,
        total_bombones_vendidos_hoy=total_bombones_hoy,
        producto_mas_vendido=top[0] if top else None,
        ordenes_por_estado=por_estado,
        stock_bajo=stock_bajo,
    )
