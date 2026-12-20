# InStock — Smart Multi-Warehouse Inventory Redistribution Frontend

Enterprise React + Vite + Tailwind CSS + Framer Motion frontend for the **Transaction-Based Multi-Warehouse Inventory Management and Stock Redistribution System (MWRS)**.

Preserves the complete InStock operations console (`Dashboard`, `Inventory`, `Warehouses`, `Risk Analysis (E1)`, `Transfer Requests`, `Source Recommendations (E2)`, `Approvals & E3 Reservations`, `Logistics & Tracking`, `Monitoring (E4)`, `Reports & Analytics`, `User Management`, `Settings`) and adds a public animated landing page at `/`.

---

## Quick Start (Portable Setup for Any Laptop)

### 1. Prerequisites

- **Node.js** 18+ (tested on Node.js 24)
- **Python** 3.10+ (for Flask backend)
- **PostgreSQL** with the `mwrs` schema and stored functions (`backend/migrations` & `database/`)

---

### 2. Start the Flask Backend

From the repository root:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

- **Windows (PowerShell):** `.\venv\Scripts\Activate.ps1`
- **macOS / Linux:** `source venv/bin/activate`

Install dependencies and configure environment:

```bash
pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env` with your local PostgreSQL credentials and secrets (never commit `.env`):

```env
FLASK_APP=run.py
FLASK_DEBUG=False
SECRET_KEY=<generate-a-secure-random-secret>
JWT_SECRET_KEY=<generate-a-different-secure-random-secret>
DATABASE_URL=postgresql+psycopg://<username>:<password>@localhost:5432/<database_name>
JWT_ACCESS_TOKEN_EXPIRES=3600
SQLALCHEMY_TRACK_MODIFICATIONS=False
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Run database checks / bootstrap admin if starting from a fresh database:

```bash
python scripts/check_database.py
python scripts/create_admin.py
```

Start the Flask API server (`http://127.0.0.1:5000`):

```bash
python run.py
```

Verify the server is live by opening `http://127.0.0.1:5000/api/health`.

---

### 3. Start the Frontend

In a second terminal, from the repository root:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

#### Environment Variables (`frontend/.env`)

```env
# Accepts either http://localhost:5000 or http://localhost:5000/api
VITE_API_BASE_URL=http://localhost:5000

# api  = Connect directly to Flask + PostgreSQL
# demo = Isolated sample data preview (clearly labeled Demo Data Mode)
VITE_DATA_MODE=api

VITE_API_TIMEOUT_MS=15000
```

If Flask runs on a different host or port on your laptop, update `VITE_API_BASE_URL` in `frontend/.env` and add your frontend URL to `CORS_ORIGINS` in `backend/.env`.

---

## Available Scripts

```bash
npm run dev               # Start Vite dev server on http://localhost:5173
npm run build             # Build production bundle into dist/
npm run preview           # Preview production build locally
npm run test:domain       # Verify E1/E2/E4 domain math, Dijkstra, state machine, RBAC
npm run test:integration  # Verify Flask route & payload alignment across backend/frontend
```

---

## API Integration Notes

See [`API_COMPATIBILITY_REPORT.md`](./API_COMPATIBILITY_REPORT.md) for the complete compatibility matrix.

### Currently Connected Live Flask Endpoints
- `GET /api/health`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `POST /api/transfers/<transfer_id>/approve` (`{ note }`)
- `POST /api/transfers/<transfer_id>/reject` (`{ reason }`)
- `POST /api/transfers/allocations/<allocation_id>/reserve` (`{ quantity, event_key }`)
- `POST /api/transfers/allocations/<allocation_id>/pickup` (`{ quantity, event_key }`)
- `POST /api/transfers/allocations/<allocation_id>/receive` (`{ quantity, event_key }`)
- `GET /api/monitoring/transfers/<transfer_id>`
- `GET /api/monitoring/summary`

Endpoints not yet exposed as Flask routes (such as `/api/inventory`, `/api/warehouses`, `/api/risk/summary`, `/api/recommendations`, `/api/reports/summary`, `/api/users`) cleanly report their pending status in `VITE_DATA_MODE=api` and never display fabricated data.

---

## Security Reminders

- Never commit `.env` files, database passwords, or JWT secrets.
- Frontend RBAC only controls UI visibility; PostgreSQL `mwrs.has_permission` and Flask JWT checks remain authoritative.
- Stock reservations, pickups, and receipts execute atomically via PostgreSQL stored functions with idempotency `event_key` values.
