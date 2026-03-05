import io
from datetime import date, datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, cast, Date
from database import get_db
from models import Order, OrderItem, Product, StockMovement, OrderStatus
from schemas import OrderCreate, OrderOut, OrderConfirm
import pandas as pd

router = APIRouter(prefix="/api/orders", tags=["Órdenes"])


def _calc_total(items: list) -> float:
    return sum(i.cantidad * i.precio_unitario for i in items)


@router.get("/", response_model=List[OrderOut])
def listar_ordenes(
    estado: OrderStatus = None,
    fecha_desde: date = None,
    fecha_hasta: date = None,
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
):
    q = db.query(Order).options(joinedload(Order.items).joinedload(OrderItem.product))
    if estado:
        q = q.filter(Order.estado == estado)
    if fecha_desde:
        q = q.filter(cast(Order.created_at, Date) >= fecha_desde)
    if fecha_hasta:
        q = q.filter(cast(Order.created_at, Date) <= fecha_hasta)
    return q.order_by(Order.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/exportar")
def exportar_ordenes(
    formato: str = Query("csv", enum=["csv", "xlsx"]),
    fecha_desde: date = None,
    fecha_hasta: date = None,
    db: Session = Depends(get_db),
):
    q = (
        db.query(
            Order.id,
            Order.estado,
            Order.total,
            Order.created_at,
            Product.nombre,
            OrderItem.cantidad,
            OrderItem.precio_unitario,
        )
        .join(OrderItem, Order.id == OrderItem.order_id)
        .join(Product, OrderItem.product_id == Product.id)
        .filter(Order.estado == OrderStatus.confirmado)
    )
    if fecha_desde:
        q = q.filter(cast(Order.created_at, Date) >= fecha_desde)
    if fecha_hasta:
        q = q.filter(cast(Order.created_at, Date) <= fecha_hasta)

    rows = q.all()
    df = pd.DataFrame(
        rows,
        columns=["orden_id", "estado", "total_orden", "fecha", "producto", "cantidad", "precio_unitario"],
    )
    df["subtotal"] = df["cantidad"] * df["precio_unitario"]

    buf = io.BytesIO()
    if formato == "xlsx":
        df.to_excel(buf, index=False)
        buf.seek(0)
        return StreamingResponse(
            buf,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": "attachment; filename=ventas.xlsx"},
        )
    else:
        csv_data = df.to_csv(index=False).encode("utf-8-sig")
        return StreamingResponse(
            io.BytesIO(csv_data),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=ventas.csv"},
        )


@router.get("/{order_id}", response_model=OrderOut)
def obtener_orden(order_id: int, db: Session = Depends(get_db)):
    o = (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.product))
        .filter(Order.id == order_id)
        .first()
    )
    if not o:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    return o


@router.post("/", response_model=OrderOut, status_code=201)
def crear_orden(payload: OrderCreate, db: Session = Depends(get_db)):
    order = Order(notas=payload.notas, imagen_deteccion=payload.imagen_deteccion)
    db.add(order)
    db.flush()

    for item_in in payload.items:
        p = db.query(Product).filter(Product.id == item_in.product_id, Product.activo == True).first()
        if not p:
            raise HTTPException(status_code=404, detail=f"Producto {item_in.product_id} no encontrado")
        oi = OrderItem(
            order_id=order.id,
            product_id=item_in.product_id,
            cantidad=item_in.cantidad,
            precio_unitario=item_in.precio_unitario,
        )
        db.add(oi)

    db.flush()
    order.total = _calc_total(order.items)
    db.commit()
    db.refresh(order)
    return order


@router.post("/{order_id}/confirmar", response_model=OrderOut)
def confirmar_orden(order_id: int, payload: OrderConfirm, db: Session = Depends(get_db)):
    order = (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.product))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    if order.estado != OrderStatus.borrador:
        raise HTTPException(status_code=400, detail=f"La orden ya está en estado '{order.estado}'")

    order.estado = OrderStatus.confirmado
    if payload.notas:
        order.notas = payload.notas

    # Register stock movements (negative = sale)
    for item in order.items:
        mv = StockMovement(
            product_id=item.product_id,
            delta=-item.cantidad,
            motivo=f"Venta - Orden #{order_id}",
            order_id=order_id,
        )
        db.add(mv)

    db.commit()
    db.refresh(order)
    return order


@router.post("/{order_id}/cancelar", response_model=OrderOut)
def cancelar_orden(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    if order.estado == OrderStatus.confirmado:
        raise HTTPException(status_code=400, detail="No se puede cancelar una orden ya confirmada")
    order.estado = OrderStatus.cancelado
    db.commit()
    db.refresh(order)
    return order
