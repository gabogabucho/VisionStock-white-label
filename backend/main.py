from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from database import engine, Base
from config import settings
import os

# Import all models so SQLAlchemy creates tables
import models  # noqa

# Create all tables
Base.metadata.create_all(bind=engine)

# Create upload directory
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

app = FastAPI(
    title="Choco API",
    description="API para gestión de ventas y stock de chocolatería con detección por IA",
    version="1.0.0",
)

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded images statically
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Register routers
from routers import products, orders, stock, ai, pos, dashboard

app.include_router(products.router)
app.include_router(orders.router)
app.include_router(stock.router)
app.include_router(ai.router)
app.include_router(pos.router)
app.include_router(dashboard.router)


@app.get("/", tags=["Salud"])
def health():
    return {"estado": "ok", "version": "1.0.0", "app": "Choco API"}
