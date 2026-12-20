# InStock Frontend — Expected Flask API Contract

This document lists every REST endpoint expected by `frontend/src/services/*.js` when
`VITE_DATA_MODE=api` and `VITE_API_BASE_URL` points to your existing Flask backend
(for example: `http://localhost:5000/api`).

> **Note:** No Flask backend or PostgreSQL schema is created in this repository phase.
> When connecting your existing backend, adapt the endpoint paths or response mappers
> in `src/services/*.js` to match your actual Flask routes and serializers.

---

## Authentication & Authorization

Header attached automatically by `src/services/api.js`:

```http
Authorization: Bearer <jwt_or_session_token>
Content-Type: application/json
```

| Method | Endpoint | Purpose | Expected Response |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Authenticate user | `{ token, user: { id, name, email, role, assignedWarehouseIds } }` |
| `POST` | `/auth/logout` | Invalidate session/token | `{ message }` |
| `GET` | `/auth/me` | Restore active session | `{ user: { id, name, email, role, assignedWarehouseIds } }` |

### Role Identifiers Expected (Configurable in `src/utils/roles.js`)
- `ADMIN`
- `OPERATIONS_MANAGER`
- `WAREHOUSE_OPERATOR`
- `LOGISTICS_STAFF`
- `VIEWER_AUDITOR`

---

## Dashboard & Monitoring

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/dashboard/summary` | Aggregated KPIs (warehouses, products, units, low/critical alerts, pending/in-transit/completed transfers), warehouse performance snapshot, inventory risk distribution |
| `GET` | `/monitoring/events` | Recent operational events (`?limit=50&type=&severity=`) |
| `GET` | `/monitoring/engines` | Health/status for E1, E2, E3, E4 services and database connectivity |

---

## Inventory Management

| Method | Endpoint | Query Params | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/inventory` | `search`, `warehouseId`, `tier`, `status`, `category`, `sortBy`, `sortDir`, `page`, `pageSize` | Paginated inventory records |
| `GET` | `/inventory/:warehouseId/:productId` | — | Detailed stock record & recent movements |
| `GET` | `/products` | `search`, `category` | Product catalog |

Expected inventory item fields (camelCase or snake_case accepted by `enrichInventoryRecord`):
`id`, `productId` / `product_id`, `sku`, `productName`, `category`, `unit`, `warehouseId` / `warehouse_id`,
`warehouseName`, `tier`, `onHand` / `on_hand_qty`, `reserved` / `reserved_qty`, `safetyStock` / `safety_stock`,
`averageDailyDemand` / `average_daily_demand`, `leadTimeDays` / `lead_time_days`, `forecastDemandDuringLeadTime`.

---

## Warehouse Management

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/warehouses` | List all Tier 1, Tier 2, Tier 3 warehouses with capacity, utilization, and status |
| `GET` | `/warehouses/:id` | Warehouse details, product-wise stock, and recent incoming/outgoing transfers |
| `GET` | `/warehouses/network-graph` | Weighted road/distance graph used for Dijkstra shortest-path display |

---

## E1 — Demand & Inventory Risk Engine

| Method | Endpoint | Query Params | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/risk/summary` | `warehouseId`, `tier` | E1 risk counts, critical SKU list, protected stock gap aggregates |
| `GET` | `/risk/items` | `warehouseId`, `status`, `search` | SKU-level ADD, DOI, protected stock, deficit, and risk classification |

---

## E2 — Source Selection & Route Optimization Engine

| Method | Endpoint | Request / Query | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/recommendations` | `transferId` or `productId`, `destinationId`, `quantity` | Ranked eligible sources (with normalized Availability 40%, Distance 25%, Capacity 20%, Reliability 15% breakdown), excluded warehouses with reasons, and separate Dijkstra route path (`path`, `segments`, `totalDistanceKm`) |
| `POST` | `/recommendations/compute` | `{ productId, destinationWarehouseId, requiredQuantity }` | Trigger E2 scoring & Dijkstra route computation |

---

## E3 & E4 — Transfers, Reservations, Approvals, & Logistics

| Method | Endpoint | Request Payload | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/transfers` | `status`, `urgency`, `destinationId`, `sourceId`, `search` | List transfer requests |
| `GET` | `/transfers/:id` | — | Detailed transfer record & lifecycle history |
| `POST` | `/transfers` | `{ productId, destinationWarehouseId, requiredQuantity, urgency, reason }` | Create new transfer request (`REQUESTED`) |
| `POST` | `/transfers/:id/select-source` | `{ sourceWarehouseId }` | Attach recommended source (`RECOMMENDED` → `PENDING_APPROVAL`) |
| `POST` | `/transfers/:id/approve` | `{ remarks }` | Approve pending transfer (`PENDING_APPROVAL` → `APPROVED`) |
| `POST` | `/transfers/:id/reject` | `{ remarks }` | Reject pending transfer (`PENDING_APPROVAL` → `REJECTED`) |
| `POST` | `/transfers/:id/cancel` | `{ reason }` | Cancel eligible transfer (`CANCELLED`) |
| `POST` | `/transfers/:id/reserve` | `{}` | **E3:** Revalidate stock atomically and reserve inventory (`APPROVED` → `RESERVED`). Returns `409 Conflict` if stock is insufficient or locked |
| `POST` | `/transfers/:id/dispatch` | `{ assignedStaffId, vehicleRef, expectedDelivery }` | Dispatch shipment (`RESERVED` → `DISPATCHED`) |
| `POST` | `/transfers/:id/in-transit` | `{ notes, checkpoint }` | Mark in transit (`DISPATCHED` → `IN_TRANSIT`) |
| `POST` | `/transfers/:id/receive` | `{ receivedQuantity, notes }` | Record delivery (`IN_TRANSIT` → `RECEIVED` or `PARTIALLY_FULFILLED`) |

---

## Reports & Analytics

| Method | Endpoint | Query Params | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/reports/summary` | `startDate`, `endDate`, `warehouseId`, `productId`, `status` | Warehouse summary, product distribution, risk breakdown, transfer completion stats, utilization, demand trends |

---

## User Management (Admin Only)

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/users` | List users, roles, status, assigned warehouses |
| `POST` | `/users` | Create user account |
| `PATCH` | `/users/:id` | Update user role, status, or warehouse assignments |

---

## Error Response Format Expected

```json
{
  "error": "INSUFFICIENT_STOCK",
  "message": "Available stock dropped below required quantity during reservation revalidation.",
  "details": {}
}
```
