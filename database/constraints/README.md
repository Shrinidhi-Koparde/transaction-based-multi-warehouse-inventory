# Database Constraints

## Purpose

The MWRS PostgreSQL schema uses database constraints to protect data integrity independently of application-level validation. These rules cover inventory balances, transaction history, transfer allocations, warehouse routes, and reference relationships.

The live PostgreSQL catalog and version-controlled migrations are authoritative. This document summarizes the verified constraint behavior and should be updated whenever those definitions change.

## Inventory Constraints

The `mwrs.inventory` table enforces the following rules:

- `on_hand`, `reserved`, and `in_transit` quantities cannot be negative.
- `safety_stock_override`, when supplied, cannot be negative.
- `reserved` cannot exceed `on_hand`.
- `version` must be at least 1.
- A warehouse and product combination must be unique.

These checks prevent invalid stock balances and duplicate inventory records for the same warehouse and product.

## Inventory Transaction Constraints

The `mwrs.inventory_transaction` table protects the inventory ledger:

- Transaction quantity must be greater than zero.
- Transaction type must belong to the supported set:
  - `RESERVE`
  - `RELEASE`
  - `PICKUP_OUT`
  - `IN_TRANSIT_IN`
  - `RECEIVE_IN`
  - `IN_TRANSIT_OUT`
  - `ADJUSTMENT_IN`
  - `ADJUSTMENT_OUT`
  - `DAMAGE`
  - `LOSS`
- The combination of `idempotency_key`, `warehouse_id`, and `transaction_type` must be unique.

The ledger also stores before-state and after-state JSONB snapshots. Separate database triggers protect transaction history against updates and deletes.

## Transfer Constraints

The `mwrs.transfer` table has a unique constraint on its nullable idempotency key. PostgreSQL permits multiple NULL values under a normal unique constraint, while preventing duplicate non-NULL keys.

Transfer-line relationships use composite foreign keys to ensure that referenced request lines and transfers belong to the expected parent request.

## Transfer Allocation Constraints

Allocation checks enforce valid quantity progression:

- Allocated quantity must be positive.
- Reserved quantity cannot exceed allocated quantity.
- Released quantity cannot exceed reserved quantity.
- Picked quantity cannot exceed the amount reserved and not released.
- Received quantity cannot exceed picked quantity.
- Received, lost, and damaged quantities together cannot exceed picked quantity.
- Lost and damaged quantities cannot be negative.
- Missing quantity cannot be negative or exceed released quantity.
- Allocation status must be one of the permitted status values.

These constraints prevent invalid allocation accounting from being stored.

## Warehouse Route Constraints

The `mwrs.warehouse_route` table enforces:

- A route cannot connect a warehouse to itself.
- Distance, estimated time, and cost cannot be negative.
- A directed warehouse pair must be unique.
- Route activity defaults to true when not explicitly supplied.

The uniqueness rule applies to the directed pair; a reverse route is a separate pair.

## Referential Integrity

Foreign keys connect related records across users, roles, permissions, warehouses, products, inventory, requests, transfers, allocations, and discrepancy records.

Composite foreign keys are especially important where a child record must match more than one parent identifier. They prevent a valid individual identifier from being combined with an unrelated parent record.

The audit log uses a polymorphic `entity_type` and `entity_id` reference. This is not a conventional foreign key to every possible entity table.

## Constraints and Application Validation

Database constraints are the final persistence-level safeguard. Application validation remains useful for returning clear error messages before attempting a write, but it does not replace database enforcement.

Callers should handle constraint violations as failed operations and should not assume that a successful application-level validation guarantees a successful database write.

## Verification

When reviewing constraint behavior:

1. Inspect the live PostgreSQL catalog for check, unique, primary-key, and foreign-key constraints.
2. Compare the catalog with the corresponding Alembic migrations.
3. Verify composite foreign-key column order.
4. Test invalid writes in an isolated test database.
5. Confirm that valid application workflows continue to satisfy the constraints.

Do not test destructive or invalid writes against production data.

## Maintenance

Update this guide whenever a migration adds, removes, or changes a constraint. Keep constraint names, expressions, and column mappings aligned with the live schema and migration history.
