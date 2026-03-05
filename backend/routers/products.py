import os
import shutil
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from database import get_db
from models import Product
from schemas import ProductCreate, ProductOut, ProductUpdate
from config import settings

router = APIRouter(prefix="/api/products", tags=["Productos"])


def _save_image(file: UploadFile, product_id: int) -> str:
    ext = os.path.splitext(file.filename)[1] if file.filename else ".jpg"
    filename = f"product_{product_id}{ext}"
    dest = os.path.join(settings.UPLOAD_DIR, filename)
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    with open(dest, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return f"/uploads/{filename}"


@router.get("/", response_model=List[ProductOut])
def listar_productos(activo: bool = None, db: Session = Depends(get_db)):
    q = db.query(Product)
    if activo is not None:
        q = q.filter(Product.activo == activo)
    return q.order_by(Product.nombre).all()


@router.get("/{product_id}", response_model=ProductOut)
def obtener_producto(product_id: int, db: Session = Depends(get_db)):
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return p


@router.post("/", response_model=ProductOut, status_code=201)
async def crear_producto(
    nombre: str = Form(...),
    descripcion: str = Form(None),
    precio: float = Form(0.0),
    imagen: UploadFile = File(None),
    db: Session = Depends(get_db),
):
    p = Product(nombre=nombre, descripcion=descripcion, precio=precio)
    db.add(p)
    db.commit()
    db.refresh(p)
    if imagen and imagen.filename:
        p.imagen_path = _save_image(imagen, p.id)
        db.commit()
        db.refresh(p)
    return p


@router.put("/{product_id}", response_model=ProductOut)
async def actualizar_producto(
    product_id: int,
    nombre: str = Form(None),
    descripcion: str = Form(None),
    precio: float = Form(None),
    activo: bool = Form(None),
    imagen: UploadFile = File(None),
    db: Session = Depends(get_db),
):
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    if nombre is not None:
        p.nombre = nombre
    if descripcion is not None:
        p.descripcion = descripcion
    if precio is not None:
        p.precio = precio
    if activo is not None:
        p.activo = activo
    if imagen and imagen.filename:
        p.imagen_path = _save_image(imagen, p.id)
    db.commit()
    db.refresh(p)
    return p


@router.delete("/{product_id}", status_code=204)
def eliminar_producto(product_id: int, db: Session = Depends(get_db)):
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    p.activo = False
    db.commit()
