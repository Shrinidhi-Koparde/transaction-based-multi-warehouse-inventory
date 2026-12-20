# MWRS Database Views

The `mwrs` schema exposes four views for inventory reconciliation and transfer-allocation integrity. These views provide read-oriented summaries derived from the underlying operational tables.

## View inventory

| View | Purpose |
|---|---|
| `v_latest_inventory_ledger_snapshot` | Returns the latest inventory ledger snapshot for each warehouse and product. |
| `v_inventory_reconciliation` | Compares current inventory balances with the latest ledger snapshot. |
| `v_inventory_reconciliation_summary` | Groups inventory reconciliation results by status. |
| `v_allocation_integrity` | Reports transfer-allocation quantity integrity checks. |

## Latest inventory ledger snapshot

`v_latest_inventory_ledger_snapshot` selects the latest ledger state for each warehouse and product.

The selection uses the transaction creation timestamp and transaction identifier to determine the latest record. The snapshot reads the `on_hand`, `reserved`, `in_transit`, and version values from the transaction's `after_state` JSONB data.

## Inventory reconciliation

`v_inventory_reconciliation` compares the current `inventory` table values with the latest available ledger snapshot for the same warehouse and product.

The view reports:

- `NO_LEDGER` when no corresponding ledger snapshot exists.
- `MATCH` when on-hand, reserved, and in-transit quantities agree with the latest snapshot.
- `MISMATCH` when those quantities differ.

An opening-balance import can legitimately produce `NO_LEDGER` results until ledger transactions exist. This status must not be treated as proof of a matched ledger balance.

## Reconciliation summary

`v_inventory_reconciliation_summary` groups reconciliation records by status and reports the corresponding counts. It provides a compact overview of reconciliation outcomes without replacing the detailed row-level view.

## Allocation integrity

`v_allocation_integrity` evaluates quantity relationships for transfer allocations, including:

- Reserved quantity does not exceed allocated quantity.
- Released quantity does not exceed reserved quantity.
- Picked quantity does not exceed the unreleased reserved quantity.
- Received quantity does not exceed picked quantity.

The view may return no rows when there are no allocation records to evaluate. An empty result is not evidence that allocation workflows have been exercised.

## Operational guidance

- Use the detailed reconciliation view to investigate individual warehouse-product balances.
- Use the summary view for an aggregate status overview.
- Investigate `MISMATCH` records before treating inventory as reconciled.
- Treat `NO_LEDGER` as an explicit baseline state when opening balances have not yet generated ledger snapshots.
- Review allocation-integrity results alongside the related transfer and allocation records.
- Do not modify operational data merely to make view results appear clean.

## Verification

The live PostgreSQL catalog is authoritative for view definitions and dependencies. Review the current view SQL and migration history before relying on a view in a production workflow.

For the base schema inventory, see `../schema/README.md`. For foreign-key relationships, see `../relationships/README.md`.
