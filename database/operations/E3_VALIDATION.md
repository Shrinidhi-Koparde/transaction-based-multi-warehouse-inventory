# E3 Database Validation

This guide describes the available E3 schema and inventory-ledger validation scripts.

## Read-only schema checks

Run from the repository root using the Python interpreter configured with backend dependencies:

    python "backend/scripts/run_e3_readonly_checks.py"

The runner executes:
- `check_e3_columns.py` — inspects required E3 table columns.
- `check_e3_constraints.py` — inspects check constraints.
- `check_e3_sequences.py` — inspects relevant sequences.
- `check_e3_triggers.py` — inspects E3 and inventory triggers.

These checks are read-only. Passing them does not prove every E3 workflow works correctly.

## Inventory ledger verification

Run:

    python "backend/scripts/verify_e3_ledger.py" <transfer_id>

Replace `<transfer_id>` with a positive integer. The verifier checks transaction types, positive quantities, idempotency keys, JSON snapshots, and duplicate ledger idempotency combinations. It does not create or repair transactions.

## Integration testing safety

`backend/scripts/test_e3_integration.py` can mutate data. It requires:
- `E3_ALLOW_MUTATIONS=1`
- A configured `DATABASE_URL`
- A database name containing `test` (case-insensitive)

Only use it against a dedicated, disposable test database after confirming the connection target. Never run it against production or a normal development database.

## Interpreting results

- A passing schema check confirms only the inspected schema properties.
- A passing ledger verification applies only to the selected transfer and implemented checks.
- Missing Python dependencies must be resolved in the intended backend environment before interpreting script launch failures as database validation failures.

## Related documentation

- `README.md` — general database operations.
- `../constraints/README.md` — integrity constraints.
- `../triggers/README.md` — trigger behavior.
- `../functions/README.md` — workflow functions.
- `../views/README.md` — reconciliation and integrity views.
