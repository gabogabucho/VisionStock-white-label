from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from database import get_db
from models import Order, OrderItem
from schemas import POSTicket

router = APIRouter(prefix="/api/pos", tags=["Caja / POS"])


@router.get("/{order_id}/ticket", response_model=POSTicket)
def generar_ticket(order_id: int, db: Session = Depends(get_db)):
    order = (
        db.query(Order)
        .options(joinedload(Order.items).joinedload(OrderItem.product))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    if order.estado != "confirmado":
        raise HTTPException(status_code=400, detail="Solo se puede emitir ticket de órdenes confirmadas")

    numero_ticket = f"T-{order.created_at.strftime('%Y%m%d')}-{str(order.id).zfill(4)}"

    return POSTicket(
        order_id=order.id,
        numero_ticket=numero_ticket,
        items=order.items,
        total=order.total,
        fecha=order.created_at,
        estado="emitido",
    )
