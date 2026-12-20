# MWRS PostgreSQL Schema Inventory

## Catalog summary

- Database: `mwrs_db`
- Application schema: `mwrs`
- Base tables: 17
- Views: 4
- Total catalog columns across tables and views: 186
- Identity columns: 16

## Base tables

| Table | Purpose |
|---|---|
| `app_user` | Application users and warehouse/role association |
| `audit_log` | Audited application and database actions |
| `demand_history` | Historical demand observations by warehouse and product |
| `inventory` | Current warehouse-product stock balances |
| `inventory_transaction` | Append-only inventory movement ledger |
| `permission` | Permission definitions |
| `product` | Product master data |
| `role` | Application role definitions |
| `role_permission` | Role-to-permission assignments and access scope |
| `shortage_request` | Warehouse replenishment requests |
| `shortage_request_line` | Product quantities requested and fulfilled |
| `transfer` | Transfer workflow header |
| `transfer_allocation` | Source warehouse allocation and fulfillment quantities |
| `transfer_discrepancy` | Reported and reviewed transfer discrepancies |
| `transfer_line` | Product lines associated with a transfer |
| `warehouse` | Warehouse master data and location information |
| `warehouse_route` | Routes between warehouses |

## Views

| View | Purpose |
|---|---|
| `v_allocation_integrity` | Reports allocation quantity integrity |
| `v_inventory_reconciliation` | Compares current inventory with latest ledger state |
| `v_inventory_reconciliation_summary` | Summarizes inventory reconciliation statuses |
| `v_latest_inventory_ledger_snapshot` | Provides the latest ledger snapshot per warehouse and product |

## Key data domains

### Identity and access
- `app_user`
- `role`
- `permission`
- `role_permission`

### Warehouse and product master data
- `warehouse`
- `product`
- `warehouse_route`

### Inventory and demand
- `inventory`
- `inventory_transaction`
- `demand_history`

### Replenishment and transfer workflow
- `shortage_request`
- `shortage_request_line`
- `transfer`
- `transfer_line`
- `transfer_allocation`
- `transfer_discrepancy`

### Audit
- `audit_log`

## Inventory model

The `inventory` table stores `on_hand`, `reserved`, and `in_transit` quantities, along with an optional `safety_stock_override`, a version counter, and an update timestamp.

The application calculates available stock using on-hand quantity less reserved quantity and the applicable safety-stock threshold. Refer to the backend model and service implementation for executable behavior.

## Inventory ledger

The `inventory_transaction` table records inventory movements. It includes transaction type, quantity, idempotency key, before/after JSONB states, optional transfer/allocation references, actor, reason, and creation timestamp.

The ledger is protected by database trigger logic against direct updates and deletes. Corrections should use compensating transactions through approved application workflows.

## Transfer model

A transfer is represented by a header (`transfer`), product lines (`transfer_line`), and source allocations (`transfer_allocation`). Discrepancies are tracked separately in `transfer_discrepancy`.

## Catalog details

This inventory was captured from PostgreSQL `information_schema.columns`. The live catalog is authoritative for exact column definitions, types, nullability, identity configuration, and defaults.

For executable model definitions, see `backend/app/models/`. For migration history, see `backend/migrations/`.

## Data baseline note

The imported pilot inventory is an opening-balance baseline. A `NO_LEDGER` reconciliation status means there is no corresponding ledger snapshot yet; it must not be silently represented as a ledger-matched balance.
