# Architecture / Arquitectura

## System Overview

```mermaid
graph TB
    subgraph "Client (Browser / Mobile)"
        UI[React Frontend<br/>Vite + TypeScript]
    end

    subgraph "Dev Server"
        VITE[Vite Dev Server<br/>:5173]
    end

    subgraph "Backend"
        API[FastAPI<br/>:8000]
        DB[(SQLite<br/>choco.db)]
        FS[/uploads/<br/>Product Images]
    end

    subgraph "External"
        GEMINI[Google Gemini Vision<br/>API]
    end

    UI --> VITE
    VITE -- "/api/* proxy" --> API
    VITE -- "/uploads/* proxy" --> API
    API --> DB
    API --> FS
    API --> GEMINI
```

## Backend Modules

| Module | Path | Responsibility |
|---|---|---|
| Entry point | `main.py` | FastAPI app, CORS, routers, static files |
| Config | `config.py` | Pydantic settings from `.env` |
| Database | `database.py` | SQLAlchemy engine + session |
| Models | `models.py` | ORM: Product, Order, OrderItem, StockMovement |
| Schemas | `schemas.py` | Pydantic request/response models |
| Products router | `routers/products.py` | CRUD + image upload |
| Orders router | `routers/orders.py` | Create, confirm, cancel, export |
| Stock router | `routers/stock.py` | Levels, movements, manual adjustment |
| AI router | `routers/ai.py` | Gemini Vision detection |
| POS router | `routers/pos.py` | Ticket generation |
| Dashboard router | `routers/dashboard.py` | KPIs + metrics |

## Frontend Modules

| Module | Path | Responsibility |
|---|---|---|
| Brand config | `config/brand.ts` | White-label text & settings |
| API client | `api/client.ts` | Typed Axios client |
| App routing | `App.tsx` | React Router v6 layout |
| Dashboard | `pages/admin/Dashboard.tsx` | KPIs, chart, alerts |
| Products | `pages/admin/Products.tsx` | Product catalog CRUD |
| Orders | `pages/admin/Orders.tsx` | Order history + export |
| Stock | `pages/admin/Stock.tsx` | Inventory + adjustment |
| POS Capture | `pages/pos/PosCapture.tsx` | Photo upload or live camera |
| POS Review | `pages/pos/PosReview.tsx` | Edit AI-detected quantities |
| POS Confirm | `pages/pos/PosConfirm.tsx` | Confirm sale + print ticket |

## Data Flow: POS Sale

```
1. Staff opens /pos
2. Takes photo (upload or camera)
3. POST /api/ai/detectar → Gemini Vision
4. Gemini returns: {"Product A": 3, "Product B": 2}
5. Staff reviews, adjusts quantities
6. POST /api/orders/ → creates Order(status=borrador)
7. Staff confirms → POST /api/orders/{id}/confirmar
8. Stock deducted via StockMovement records
9. GET /api/pos/ticket/{id} → printable ticket data
```

## Database Schema

```
Product: id, nombre, descripcion, precio, imagen_path, activo
Order: id, numero_ticket, estado, total, notas, created_at
OrderItem: id, order_id, product_id, cantidad, precio_unitario
StockMovement: id, product_id, delta, tipo, motivo, order_id, created_at
```

Stock is always calculated as `SUM(delta)` from StockMovement — no separate stock column.
