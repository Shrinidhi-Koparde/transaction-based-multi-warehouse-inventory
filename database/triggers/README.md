# MWRS Database Triggers

The MWRS database uses triggers to protect inventory ledger integrity and maintain transfer status consistency.

## Trigger responsibilities

### Inventory transaction immutability

A trigger invokes the `prevent_inventory_transaction_mutation` function before updates or deletes on `inventory_transaction`.

The function rejects direct updates and deletes, preserving the ledger as an append-only record of inventory movements.

Corrections should be represented through approved compensating transactions rather than modifying or deleting historical ledger entries.

### Transfer status refresh

A trigger on transfer-discrepancy changes invokes the transfer-status refresh logic.

The refresh operation recalculates related allocation statuses and the parent transfer status using the recorded allocation quantities and discrepancy values.

This keeps derived workflow status aligned with the underlying allocation and discrepancy records.

## Operational considerations

- Do not disable integrity triggers during normal application operations.
- Use approved application workflows for inventory corrections.
- Investigate trigger exceptions using the related transaction, allocation, transfer, and discrepancy records.
- Review trigger functions and migration history before changing trigger behavior.
- Test trigger changes in an isolated environment before deployment.

## Verification

The live PostgreSQL catalog is authoritative for trigger names, timing, events, enabled state, and function definitions.

Inspect `pg_trigger`, `pg_class`, `pg_namespace`, and `pg_proc` when verifying the installed trigger configuration.

For related database constraints, see `../constraints/README.md`. For inventory ledger and view behavior, see `../schema/README.md` and `../views/README.md`.
