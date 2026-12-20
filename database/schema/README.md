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

## Identity Columns and Sequences

The MWRS schema contains 16 identity columns across its base tables. PostgreSQL backs identity columns with associated sequences that generate values for new rows.

The catalog inspection confirmed:

- All 16 identity columns have corresponding sequences in the `mwrs` schema.
- Each sequence is owned by PostgreSQL and linked to its corresponding table identity column.
- The inspected sequences use an increment of 1.
- The inspected sequences start at 1.
- Sequence cycling is disabled.

### Operational considerations

- Identity values are database-generated identifiers, not business identifiers.
- Applications should normally omit identity values when inserting new records.
- Do not manually reset or advance sequences without checking the associated table data.
- After bulk imports that explicitly supply identity values, verify that the associated sequence remains ahead of the stored identifiers.
- Sequence gaps are normal and do not necessarily indicate missing or deleted records.
- Sequence state changes are not a transactional record count and should not be used to infer the number of committed rows.

### Verification

Inspect identity columns and their associated sequences through PostgreSQL catalog metadata. Compare the results with the live schema and migration history before making sequence changes.

The live PostgreSQL catalog remains authoritative for exact sequence names, ownership, current state, and identity configuration.
