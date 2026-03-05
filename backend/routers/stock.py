from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models import Product, StockMovement
from schemas import StockLevelOut, StockMovementCreate, StockMovementOut, ProductOut

router = APIRouter(prefix="/api/stock", tags=["Stock"])


def _get_stock_level(product_id: int, db: Session) -> int:
    total = (
        db.query(func.coalesce(func.sum(StockMovement.delta), 0))
        .filter(StockMovement.product_id == product_id)
        .scalar()
    )
    return int(total)


@router.get("/", response_model=List[StockLevelOut])
def listar_stock(db: Session = Depends(get_db)):
    products = db.query(Product).filter(Product.activo == True).order_by(Product.nombre).all()
    result = []
    for p in products:
        nivel = _get_stock_level(p.id, db)
        result.append(StockLevelOut(product=p, stock_actual=nivel))
    return result


@router.get("/{product_id}", response_model=StockLevelOut)
def stock_producto(product_id: int, db: Session = Depends(get_db)):
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    nivel = _get_stock_level(product_id, db)
    return StockLevelOut(product=p, stock_actual=nivel)


@router.get("/{product_id}/movimientos", response_model=List[StockMovementOut])
def movimientos_producto(product_id: int, skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    return (
        db.query(StockMovement)
        .filter(StockMovement.product_id == product_id)
        .order_by(StockMovement.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.post("/ajuste", response_model=StockMovementOut, status_code=201)
def ajustar_stock(payload: StockMovementCreate, db: Session = Depends(get_db)):
    p = db.query(Product).filter(Product.id == payload.product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    mv = StockMovement(
        product_id=payload.product_id,
        delta=payload.delta,
        motivo=payload.motivo or "Ajuste manual",
    )
    db.add(mv)
    db.commit()
    db.refresh(mv)
    return mv
