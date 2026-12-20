# Backend–Frontend API Compatibility Report

**Project:** InStock — Smart Multi-Warehouse Inventory Redistribution System (MWRS)  
**Backend Source of Truth:** `backend/` (`Flask 3.1.3`, `Flask-SQLAlchemy 3.1.1`, `Flask-JWT-Extended 4.7.4`, `psycopg 3.3.9`, PostgreSQL schema `mwrs`)  
**Frontend:** `frontend/` (`instock-frontend`, React 19, Vite 6, Tailwind CSS 4, Axios)  
**Audit Date:** 2026-12-20

---

## Executive Summary

The existing Flask backend is a well-structured transaction-safe E3/E4 backend with **11 exposed REST routes** across `auth_routes.py`, `transfer_routes.py`, `monitoring_routes.py`, and `/api/health`.  
E1 (`e1_inventory_analysis`) and E2 (`e2_warehouse_optimization`) engines exist as Python modules and are orchestrated by `app/services/engine_integration_service.py`, **but they are not yet exposed as Flask HTTP endpoints**.

Similarly, read endpoints for `/api/inventory`, `/api/products`, `/api/warehouses`, `/api/transfers` (list/create), `/api/dashboard/summary`, `/api/reports/summary`, and `/api/users` **do not exist yet** in the Flask backend.

All actually implemented Flask routes have been aligned in `frontend/src/services/*.js` using the backend as the single source of truth. Missing endpoints are clearly documented below and return honest `isPendingBackend: true` error states in `VITE_DATA_MODE=api` — never fabricated demo data or fake success responses.

### Backend Configuration Findings

| Finding | Status | Resolution |
| :--- | :--- | :--- |
| `flask-cors==6.0.5` is in `backend/requirements.txt` but `CORS(app)` was **not** initialized in `backend/app/__init__.py` | Incompatible for browser requests | Added `CORS(app, resources={r"/api/*": {"origins": Config.CORS_ORIGINS}})` reading `CORS_ORIGINS` from env (default: `http://localhost:5173,http://127.0.0.1:5173`) |
| `backend/.env` does not exist locally (only `.env.example`) | Environment configuration required | Documented in README; updated `.env.example` with `CORS_ORIGINS` |
| Backend binds to `127.0.0.1:5000` in `backend/run.py` | Verified | Frontend defaults to `http://localhost:5000/api` (accepts either host root or `/api` suffix via `env.js`) |
| Error response shape in Flask is `{ "status": "error", "message": "..." }` | Partially compatible | Updated `normalizeApiError()` in `frontend/src/services/api.js` to support both Flask's `{ status, message }` and `{ error, message, details }` |
| `monitoring_engine.py` counts `completed_transfers` where `status == "COMPLETED"`, whereas E3/E4 workflow tests assert final status `"RECEIVED"` | Minor backend discrepancy (documented, not rewritten) | Documented here; frontend displays raw backend status values and computes received/completed clearly |

---

## Complete API Compatibility Matrix

Classification legend:
- **Compatible** — Route exists in Flask and matches frontend contract after alignment.
- **Partially compatible** — Route exists with payload/path/response differences that were aligned in the frontend service layer.
- **Incompatible** — Major mismatch preventing direct connection without backend changes.
- **Missing in backend** — Expected by frontend UI/services, not implemented as a Flask route yet.
- **Not applicable** — Frontend-only helper or demo mode feature.

### 1. Health Check

| Frontend Call | Backend Endpoint | Method | Auth | Status | Details & Resolution |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `checkBackendHealth()` | `/api/health` | `GET` | None | **Compatible** | Returns `{ status: "success", message: "MWRS API is running" }` (`200`). Connected in `api.js` and `Monitoring.jsx`. |

### 2. Authentication & Session

| Frontend Service | Backend Endpoint | Method | Auth | Status | Details & Resolution |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `authService.login()` | `/api/auth/login` | `POST` | None | **Partially compatible** | Backend returns `{ status, message, access_token, token_type: "Bearer", user: { user_id, name, email, role, warehouse_id } }`. Frontend previously read `data.token` and `user.id` / `user.assignedWarehouseIds`. **Resolved:** `authService.js` now reads `data.access_token \|\| data.token` and normalizes `user_id -> id` and `warehouse_id -> assignedWarehouseIds`. |
| `authService.getCurrentUser()` | `/api/auth/me` | `GET` | Bearer JWT | **Partially compatible** | Backend returns `{ status: "success", user: { user_id, name, email, role, warehouse_id, active } }`. **Resolved:** `authService.js` normalizes user fields and handles `401` by clearing stored token. |
| `authService.logout()` | `/api/auth/logout` | `POST` | Bearer JWT | **Compatible** | Backend revokes JWT `jti` in `mwrs.revoked_token` table and returns `{ status: "success", message: "Logout successful." }`. Local token is always cleared in `finally`. |
| Self-registration | `/api/auth/register` | `POST` | N/A | **Missing in backend** | Admin accounts are created via `backend/scripts/create_admin.py` CLI. Not exposed in `instock-frontend`. |

### 3. Transfers, Approvals & E3/E4 Workflow

| Frontend Service | Backend Endpoint | Method | Auth / Permission | Status | Details & Resolution |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `transferService.getTransfers()` | `/api/transfers` | `GET` | — | **Missing in backend** | No list endpoint in `transfer_routes.py`. In API mode, `Approvals.jsx` and `ShipmentTracking.jsx` read active transfers & allocations via `GET /api/monitoring/summary` (when user has `audit.view_all`). |
| `transferService.getTransferById()` | `/api/transfers/:id` | `GET` | — | **Missing in backend** | Use `GET /api/monitoring/transfers/<transfer_id>` instead (`transfers.view_status`). |
| `transferService.createTransfer()` | `/api/transfers` | `POST` | — | **Missing in backend** | No HTTP route to create `mwrs.shortage_request` or `mwrs.transfer`. Surfaces honest `404` / pending-backend state in API mode. |
| `transferService.selectSource()` | `/api/transfers/:id/select-source` | `POST` | — | **Missing in backend** | No HTTP route to attach source warehouse or create `mwrs.transfer_allocation`. |
| `transferService.approveTransfer()` / `approvalService.approve()` | `/api/transfers/<int:transfer_id>/approve` | `POST` | Bearer JWT + `transfers.approve` (checked in `mwrs.approve_transfer`) | **Partially compatible** | Backend expects JSON `{ "note": "..." }` (optional string) — frontend previously sent `{ "remarks": "..." }`. Returns `{ status: "success", data: { success, transfer_id, message } }` (`200`) or `409` on status/permission error. **Resolved:** Frontend now sends `{ note }` and handles `409` cleanly. |
| `transferService.rejectTransfer()` / `approvalService.reject()` | `/api/transfers/<int:transfer_id>/reject` | `POST` | Bearer JWT + `transfers.reject` (checked in `mwrs.reject_transfer`) | **Partially compatible** | Backend expects JSON `{ "reason": "..." }` (required non-empty string) — frontend previously sent `{ "remarks": "..." }`. Returns `200` / `400` / `409`. **Resolved:** Frontend now sends `{ reason }` and validates non-empty input before request. |
| `transferService.cancelTransfer()` | `/api/transfers/:id/cancel` | `POST` | — | **Missing in backend** | Not implemented in `transfer_routes.py`. |
| `transferService.reserveAllocation()` / `approvalService.reserve()` | `/api/transfers/allocations/<int:allocation_id>/reserve` | `POST` | Bearer JWT + `inventory.reserve` (checked in `mwrs.reserve_allocation`) | **Partially compatible** | **Important path & payload alignment:** Route is **allocation-scoped** (`/allocations/<allocation_id>/reserve`), NOT transfer-scoped (`/transfers/<id>/reserve`). Requires `{ quantity: number, event_key: string }` for idempotency. Returns `{ status, data: { success, allocation_id, transaction_id, message } }` (`200`), `400` (validation), or `409` (insufficient stock / conflict / permission). **Resolved:** Added `reserveAllocation()` in `transferService.js` + `approvalService.js` with `event_key` generation and wired into `Approvals.jsx` in API mode. |
| `transferService.confirmPickup()` / `shipmentService.confirmPickup()` | `/api/transfers/allocations/<int:allocation_id>/pickup` | `POST` | Bearer JWT + `transfers.confirm_pickup` (checked in `mwrs.pickup_allocation`) | **Partially compatible** | Allocation-scoped route requiring `{ quantity, event_key }`. Replaces frontend placeholder `/transfers/:id/dispatch`. **Resolved:** Added `confirmPickup()` and wired into `ShipmentTracking.jsx` in API mode. |
| `transferService.markInTransit()` | `/api/transfers/:id/in-transit` | `POST` | — | **Missing in backend** | Pickup in E3 moves stock directly into destination in-transit (`mwrs.pickup_allocation`); no separate checkpoint endpoint exists. |
| `transferService.confirmReceipt()` / `shipmentService.confirmReceipt()` | `/api/transfers/allocations/<int:allocation_id>/receive` | `POST` | Bearer JWT + `transfers.confirm_delivery` (checked in `mwrs.receive_allocation`) | **Partially compatible** | Allocation-scoped route requiring `{ quantity, event_key }`. **Resolved:** Added `confirmReceipt()` and wired into `ShipmentTracking.jsx` in API mode. |

### 4. Monitoring & Operations Telemetry

| Frontend Service | Backend Endpoint | Method | Auth / Permission | Status | Details & Resolution |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `transferService.monitorTransfer()` / `analyticsService.getTransferMonitoring()` | `/api/monitoring/transfers/<int:transfer_id>` | `GET` | Bearer JWT + `transfers.view_status` (destination warehouse scope) | **Compatible** | Returns `{ status: "success", data: { transfer_id, request_id, status, created_at, updated_at, required_by, overdue, progress_percentage, quantities: { allocated, reserved, picked, received, pending_receipt, lost, damaged, missing }, has_discrepancy, allocation_count, allocations: [...] } }`. `403` if unauthorized, `404` if missing. Connected in `Monitoring.jsx`! |
| `transferService.getMonitoringSummary()` / `analyticsService.getMonitoringSummary()` | `/api/monitoring/summary` | `GET` | Bearer JWT + `audit.view_all` (global scope `NULL`) | **Compatible** | Returns `{ status: "success", data: { total_transfers, completed_transfers, overdue_transfers, discrepancy_transfers, active_transfers, transfers: [...] } }`. Connected in `Monitoring.jsx`, `Dashboard.jsx`, `Approvals.jsx`, and `ShipmentTracking.jsx` in API mode! |
| `transferService.getEvents()` | `/api/monitoring/events` | `GET` | — | **Missing in backend** | `mwrs.audit_log` model exists, no REST route exposed yet. |
| `transferService.getEvents()` (engine list) | `/api/monitoring/engines` | `GET` | — | **Missing in backend** | In API mode, `Monitoring.jsx` probes `/api/health` and `/api/monitoring/summary` directly and displays accurate engine availability status (E1/E2: Python modules present, no HTTP route; E3/E4: Live API routes active). |

### 5. Inventory, Warehouses, Products, E1, E2, Reports & Users

| Frontend Service | Expected Endpoint | Method | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `inventoryService.getInventory()` | `/api/inventory` | `GET` | **Missing in backend** | `mwrs.inventory` SQLAlchemy model & `inventory_repository.py` exist; no Flask blueprint exposes them yet. |
| `inventoryService.getProducts()` | `/api/products` | `GET` | **Missing in backend** | `mwrs.product` model exists; no REST route yet. |
| `warehouseService.getWarehouses()` | `/api/warehouses` | `GET` | **Missing in backend** | `mwrs.warehouse` model & `warehouse_repository.py` exist; no REST route yet. |
| `warehouseService.getWarehouseById()` | `/api/warehouses/:id` | `GET` | **Missing in backend** | No REST route yet. |
| `warehouseService` (graph) | `/api/warehouses/network-graph` | `GET` | **Missing in backend** | `mwrs.warehouse_route` model & `_build_route_graph()` exist in `engine_integration_service.py`; no REST route yet. |
| `riskService.getRiskAnalysis()` (E1) | `/api/risk/summary` | `GET` | **Missing in backend** | `e1_inventory_analysis` (`calculate_doi`, `classify_inventory`, `calculate_eoq`, `calculate_reorder_point`, `analyze_inventory`) exists in Python; no HTTP route yet. |
| `recommendationService.getRecommendations()` (E2) | `/api/recommendations` | `GET` | **Missing in backend** | `e2_warehouse_optimization` (`execute_e2`, `rank_warehouses`, `dijkstra`) exists in Python; no HTTP route yet. |
| `recommendationService.computeRecommendations()` (E2) | `/api/recommendations/compute` | `POST` | **Missing in backend** | `evaluate_inventory_and_optimize()` exists in `engine_integration_service.py`; requires `ordering_cost`, `holding_cost`, `lead_time_days` from caller because those columns are not stored on `Product`/`Inventory`. |
| `dashboardService.getSummary()` | `/api/dashboard/summary` | `GET` | **Missing in backend** | In API mode, `dashboardService.getSummary()` uses real `/api/health` + `/api/monitoring/summary` data for transfer metrics and marks inventory/warehouse/product KPIs as unavailable until backend routes are added. |
| `reportService.getReports()` | `/api/reports/summary` | `GET` | **Missing in backend** | No REST route yet. CSV export utility remains available for loaded records. |
| `userService.getUsers()` / `createUser()` / `updateUser()` | `/api/users` | `GET` / `POST` / `PATCH` | **Missing in backend** | `mwrs.app_user` & `mwrs.role` models exist; user administration currently uses CLI scripts (`create_admin.py`, `reset_admin_password.py`). |

---

## Business Engine Formula Alignment Audit

### E1 — Demand & Inventory Risk (`backend/app/engines/e1_inventory_analysis/`)

| Metric | Backend Implementation | Frontend Demo Utility | Alignment |
| :--- | :--- | :--- | :--- |
| DOI | `round(current_inventory / average_daily_demand, 2)` (`inf` if ADD == 0) | `availableStock / averageDailyDemand` (`null` if ADD <= 0) | Both divide available stock by ADD. Frontend safely avoids `Infinity` display by showing `N/A (No Demand)`. |
| Classification thresholds | `CRITICAL` if DOI ≤ 1.0, `REPLENISHMENT_REQUIRED` if DOI ≤ 3.0, else `NORMAL` | `CRITICAL` if avail ≤ 0 / < safety / DOI < 2, `LOW` if < protected / DOI < 5, `OVERSTOCK` if DOI > 21, else `HEALTHY` | **Difference documented.** Backend API response is authoritative once exposed via HTTP. |
| EOQ & Reorder Point | `calculate_eoq()`, `calculate_reorder_point(ADD, lead_time_days, safety_stock)` | Protected Stock = `safetyStock + ADD * leadTimeDays` | Consistent reorder-point / protected-stock concept. |

### E2 — Source Selection & Route Optimization (`backend/app/engines/e2_warehouse_optimization/`)

| Factor | Weight | Backend `scoring.py` | Frontend `sourceScoring.js` | Alignment |
| :--- | :--- | :--- | :--- | :--- |
| Factor 1 | **40%** | `demand_urgency_score(destination_doi)` (`1.0` if DOI ≤ 1, `min(1.0, 1/DOI)`, `0.0` if `inf`) | `availability` (labeled Availability 40% in UI docs) | **Naming mismatch documented:** Backend uses `demand_score` for the 40% weight while docs refer to "Availability: 40%". Frontend never overrides backend scores in API mode. |
| Factor 2 | **25%** | `distance_score(distance_km) = 1 / (1 + distance_km / 100)` | `distance` (0–100 normalized) | Same weight (25%); backend normalization documented. |
| Factor 3 | **20%** | `capacity_score(available_stock, required_qty) = min(1.0, available / required)` | `capacity` (0–100 normalized) | Same weight (20%); backend normalization documented. |
| Factor 4 | **15%** | `reliability_score(successful, total)` (`0.5` if `total == 0`) | `reliability` (0–100 normalized) | Same weight (15%); note `engine_integration_service.py` currently passes `successful_transfers: 0, total_transfers: 0` (yielding default `0.5`). |
| Routing | Separate | `dijkstra(graph, start, destination)` on directed `mwrs.warehouse_route` graph | `computeDijkstraRoute()` on demo graph | Both keep weighted scoring strictly separate from Dijkstra shortest-path calculation. |

### E3 & E4 — Transaction & Workflow Lifecycle

| Aspect | Backend Authority | Frontend Guard |
| :--- | :--- | :--- |
| Stock reservation | `mwrs.reserve_allocation(allocation_id, qty, event_key, actor_id)` with row locking & idempotency | Never edits stock balances locally; calls Flask endpoint with `event_key`. |
| Pickup / Dispatch | `mwrs.pickup_allocation(allocation_id, qty, event_key, actor_id)` | Calls Flask endpoint with `event_key` & validates positive qty. |
| Receipt | `mwrs.receive_allocation(allocation_id, qty, event_key, actor_id)` | Calls Flask endpoint with `event_key` & validates qty. |
| Approval / Rejection | `mwrs.approve_transfer(transfer_id, actor_id, note)` / `mwrs.reject_transfer(transfer_id, actor_id, reason)` from `PROPOSED` or `PENDING_APPROVAL` | Supports both `PROPOSED` (backend DB default) and `PENDING_APPROVAL`; requires non-blank rejection reason. |
| Roles & Permissions | `mwrs.role` (`Admin` confirmed in `create_admin.py`) + `mwrs.has_permission(user_id, permission_code, warehouse_id)` (`transfers.approve`, `transfers.reject`, `inventory.reserve`, `transfers.confirm_pickup`, `transfers.confirm_delivery`, `transfers.view_status`, `audit.view_all`) | `normalizeRole()` maps `"Admin"` → `ADMIN` plus other expected roles. Backend always enforces real authorization. |
