# API Reference

Base URL: `http://localhost:8000`  
Interactive docs: `http://localhost:8000/docs`

---

## Products `/api/products`

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/products/` | List all products (optional `?activos_only=true`) |
| `POST` | `/api/products/` | Create product (multipart: nombre, descripcion, precio, imagen?) |
| `GET` | `/api/products/{id}` | Get product by ID |
| `PUT` | `/api/products/{id}` | Update product (multipart) |
| `DELETE` | `/api/products/{id}` | Soft-delete (sets activo=false) |

---

## AI Detection `/api/ai`

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/ai/detectar` | Detect products in image (multipart: imagen) |

**Response:**
```json
{
  "detecciones": { "Product A": 3, "Product B": 2 },
  "modelo_usado": "gemini-2.5-flash",
  "confianza": "Alta",
  "raw_response": "{ ... }"
}
```

---

## Orders `/api/orders`

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/orders/` | Create draft order |
| `GET` | `/api/orders/` | List orders (optional `?estado=borrador\|confirmado\|cancelado`) |
| `GET` | `/api/orders/{id}` | Get order with items |
| `POST` | `/api/orders/{id}/confirmar` | Confirm order & deduct stock |
| `POST` | `/api/orders/{id}/cancelar` | Cancel order |
| `GET` | `/api/orders/export/csv` | Export all orders as CSV |
| `GET` | `/api/orders/export/excel` | Export all orders as Excel |

**Create order body:**
```json
{
  "items": [
    { "product_id": 1, "cantidad": 3, "precio_unitario": 850 }
  ],
  "notas": "Optional notes"
}
```

---

## Stock `/api/stock`

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/stock/` | Current stock levels per product |
| `GET` | `/api/stock/movements` | Movement history |
| `POST` | `/api/stock/adjust` | Manual stock adjustment |

**Adjust body:**
```json
{
  "product_id": 1,
  "delta": 50,
  "motivo": "Carga inicial"
}
```

---

## POS `/api/pos`

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/pos/ticket/{order_id}` | Get ticket data for printing |

---

## Dashboard `/api/dashboard`

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/dashboard/stats` | Daily KPIs, top products, low stock alerts |

**Response:**
```json
{
  "ventas_hoy": 15000,
  "ordenes_hoy": 5,
  "productos_bajo_stock": ["Product X"],
  "top_producto": "Product A",
  "ordenes_por_dia": [{"fecha": "2026-03-05", "cantidad": 5}]
}
```
