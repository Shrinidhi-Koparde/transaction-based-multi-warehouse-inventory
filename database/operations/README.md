# MWRS Database Operations

This document describes operational practices for maintaining inventory consistency, investigating changes, and monitoring transfer workflows.

## Operational records

MWRS uses separate records for different operational purposes:

- `inventory`: current warehouse and product stock state.
- `inventory_transaction`: append-only inventory movement ledger.
- `audit_log`: actor and entity activity history.
- `transfer` and related allocation tables: transfer workflow state.
- `transfer_discrepancy`: recorded transfer discrepancies.

These records complement one another and should not be treated as interchangeable.

## Inventory ledger

Inventory-changing workflows create ledger transactions with movement details and before/after state.

Use the ledger to investigate how inventory changed over time. Do not directly update or delete historical ledger records. The database protects the transaction table against direct mutation.

Corrections should use approved operational workflows rather than rewriting historical movements.

## Reconciliation

The reconciliation views compare current inventory balances with the latest ledger snapshot:

- `v_latest_inventory_ledger_snapshot` exposes the latest recorded ledger state for each warehouse and product.
- `v_inventory_reconciliation` compares current inventory with that snapshot.
- `v_inventory_reconciliation_summary` groups reconciliation results by status.

Interpret statuses carefully:

| Status | Operational meaning |
|---|---|
| `MATCH` | Current inventory balances agree with the latest ledger snapshot. |
| `MISMATCH` | One or more compared balances differ. |
| `NO_LEDGER` | No ledger snapshot exists for that warehouse and product. |

Opening balances imported before ledger activity can legitimately appear as `NO_LEDGER`. Do not create artificial transactions merely to change this status.

## Transfer monitoring

Review transfer headers, lines, allocations, and discrepancies together when investigating a transfer.

Allocation quantities provide the operational history of reservation, release, pickup, receipt, loss, damage, and missing quantities. Transfer status is derived from allocation progress by the database workflow.

Use the allocation integrity view to identify quantity relationships that require investigation.

## Audit investigation

Use `audit_log` to identify the recorded actor, entity, action, and timestamp associated with an operation.

Because audit entity references are polymorphic, resolve `entity_type` and `entity_id` against the appropriate entity table.

For inventory movement investigations, correlate audit records with `inventory_transaction` records using the available transaction and entity references.

## Safe operational practices

- Investigate unexpected balances using inventory, ledger, and reconciliation records together.
- Preserve append-only ledger history.
- Do not disable integrity triggers to bypass workflow controls.
- Avoid manually changing transfer or allocation statuses.
- Use controlled workflow functions for approval, rejection, reservation, pickup, and receipt.
- Investigate discrepancies before applying corrective operations.
- Perform exploratory or destructive testing in an isolated environment, not against production data.

## Related documentation

- `../schema/README.md` — database tables and views.
- `../functions/README.md` — transfer workflow functions.
- `../triggers/README.md` — database trigger behavior.
- `../views/README.md` — reconciliation and integrity views.
- `../security/README.md` — permissions and security practices.
