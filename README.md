# VisionStock

<div align="center">

**[English](#english) | [Español](#español)**

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat-square&logo=python)](https://python.org)
[![Gemini](https://img.shields.io/badge/Gemini_Vision-API-4285F4?style=flat-square&logo=google)](https://ai.google.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

**AI-powered sales management & inventory system with visual product detection.**  
Point your camera at a tray of products — the AI counts and identifies them automatically.

</div>

---

## English

### What is VisionStock?

VisionStock is an open-source, white-label sales management system that uses Google Gemini Vision to automatically detect and count products from a photo. Originally built for a chocolatería, it is designed to be rebranded and adapted to any retail context (bakeries, delis, pharmacies, etc.).

### Features

| Feature | Description |
|---|---|
| 📷 **AI Detection** | Upload or capture a photo → Gemini Vision counts & identifies each product |
| 🛒 **POS Interface** | Mobile-first point-of-sale flow: Capture → Review → Confirm → Ticket |
| 📊 **Admin Dashboard** | Daily KPIs, sales chart, low-stock alerts |
| 📦 **Inventory** | Real-time stock levels updated automatically on each confirmed sale |
| 📋 **Order Management** | Full order lifecycle: draft → confirmed/cancelled, CSV/Excel export |
| 🖨️ **Printable Ticket** | Browser-native print dialog for thermal printers |
| 🎨 **White-label ready** | Edit a single file (`brand.ts`) to rebrand the entire app |

### Tech Stack

```
Backend          Frontend
────────         ────────
Python 3.11+     React 18 + TypeScript
FastAPI          Vite 7
SQLAlchemy       Recharts
SQLite*          Axios
Gemini Vision    Lucide React
pandas/openpyxl

* Easily migrated to PostgreSQL
```

### Quick Start

**Prerequisites:** Python 3.11+, Node.js 18+, [Gemini API key](https://aistudio.google.com)

```bash
# 1. Clone
git clone https://github.com/your-username/visionstock.git
cd visionstock

# 2. Backend
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # Add your GEMINI_API_KEY
uvicorn main:app --reload --port 8000

# 3. Frontend (new terminal)
cd frontend
npm install
npm run dev
```

Open: **http://localhost:5173/admin**

### White-label Customization

Edit [`frontend/src/config/brand.ts`](frontend/src/config/brand.ts):

```typescript
export const brand = {
  appName: 'MyStore',          // App name shown in UI
  appEmoji: '🛍️',             // Icon used throughout
  posName: 'MyStore POS',
  productEntity: 'item',       // Singular product name
  productEntityPlural: 'items',
  currencySymbol: '$',
  currencyLocale: 'en-US',
  ticketHeader: 'MY STORE',
  ticketFooter: 'Thank you!',
}
```

That's it — no other files need changing for a basic rebrand.

### How the AI Works

1. Add products in **Admin → Products** with a detailed description  
   *(e.g. "Round dark chocolate truffle, dusted with cocoa powder, slightly irregular sphere")*
2. In the POS, take or upload a photo of the product tray
3. Gemini reads the catalog + the photo and returns a JSON count: `{"Truffle": 3, "Praline": 5}`
4. Staff reviews/adjusts quantities, confirms the sale
5. Stock is updated automatically

**Estimated cost:** ~$0.002–$0.01 per scan depending on image size and model.

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | ✅ | Google AI Studio API key |
| `DATABASE_URL` | ✅ | SQLAlchemy DB URL (default: `sqlite:///./visionstock.db`) |
| `UPLOAD_DIR` | ✅ | Directory for product reference images (default: `./uploads`) |

### External Access (ngrok)

```bash
# Expose frontend (proxies /api calls to backend automatically)
ngrok http 5173
```

The camera feature requires HTTPS — ngrok provides this automatically.

---

## Español

### ¿Qué es VisionStock?

VisionStock es un sistema open-source de gestión de ventas con detección visual de productos usando Google Gemini. Desarrollado originalmente para una chocolatería, está diseñado como **marca blanca** para adaptarse a cualquier rubro (panaderías, delicatessen, farmacias, etc.).

### Características

| Módulo | Funcionalidad |
|---|---|
| 📷 **Detección IA** | Foto de bandeja → Gemini cuenta e identifica cada producto |
| 🛒 **POS Móvil** | Flujo: Captura → Revisión → Confirmar → Ticket |
| 📊 **Dashboard Admin** | KPIs del día, gráfico de órdenes, alertas de stock bajo |
| 📦 **Stock** | Niveles en tiempo real, ajuste manual, movimientos |
| 📋 **Órdenes** | Historial completo con export CSV/Excel |
| 🎨 **Marca Blanca** | Un solo archivo (`brand.ts`) para rebrandear toda la app |

### Inicio Rápido

```bash
# 1. Clonar
git clone https://github.com/tu-usuario/visionstock.git
cd visionstock

# 2. Backend
cd backend
python -m venv venv
.\venv\Scripts\activate         # Linux/Mac: source venv/bin/activate
pip install -r requirements.txt
copy .env.example .env          # Agregar GEMINI_API_KEY
uvicorn main:app --reload --port 8000

# 3. Frontend (otra terminal)
cd frontend
npm install
npm run dev
```

Abrir: **http://localhost:5173/admin**

### Customización de Marca

Editá [`frontend/src/config/brand.ts`](frontend/src/config/brand.ts) — es el **único archivo** a modificar para un rebrand básico.

### Contribuir

Ver [CONTRIBUTING.md](CONTRIBUTING.md)

### Licencia

MIT — ver [LICENSE](LICENSE)
