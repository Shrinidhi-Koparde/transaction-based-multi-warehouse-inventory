# MWRS Database Functions

The MWRS database contains stored functions that implement transfer approval, allocation fulfillment, and transfer-status maintenance.

## Function inventory

| Function | Responsibility |
|---|---|
| `mwrs.approve_transfer` | Approves an eligible transfer after actor and permission checks. |
| `mwrs.reject_transfer` | Rejects an eligible transfer with a required reason. |
| `mwrs.reserve_allocation` | Reserves source warehouse inventory for an allocation. |
| `mwrs.pickup_allocation` | Records pickup and moves inventory into destination in-transit stock. |
| `mwrs.receive_allocation` | Records destination receipt and updates inventory balances. |
| `mwrs.refresh_transfer_status` | Recalculates allocation and parent transfer statuses. |

## Transfer approval and rejection

### `mwrs.approve_transfer`

The approval function requires an actor and checks the `transfers.approve` permission. It locks the transfer record and permits approval only from the `PROPOSED` or `PENDING_APPROVAL` states.

Successful approval updates the transfer and records an audit event.

### `mwrs.reject_transfer`

The rejection function requires an actor and a nonblank reason. It locks the transfer record, checks the destination-side `transfers.reject` permission, and permits rejection only from the `PROPOSED` or `PENDING_APPROVAL` states.

Successful rejection records the rejection details and an audit event.

## Allocation fulfillment

### `mwrs.reserve_allocation`

The reservation workflow validates the actor, source warehouse permission, requested quantity, and idempotency key.

It checks the transfer and allocation relationship, validates available inventory, updates reserved stock, and records the inventory transaction and audit event. Repeated matching requests can return the existing transaction rather than reserving the same quantity again.

### `mwrs.pickup_allocation`

The pickup workflow checks the actor's `transfers.confirm_pickup` permission and validates the transfer, allocation, and idempotency context.

It moves the picked quantity out of source on-hand and reserved stock, increases destination in-transit stock, updates allocation fulfillment, and records ledger transactions and an audit event.

### `mwrs.receive_allocation`

The receiving workflow checks the actor's `transfers.confirm_delivery` permission and validates the allocation and receipt quantity against the remaining picked quantity after received, lost, and damaged quantities.

It moves the received quantity from destination in-transit stock into destination on-hand stock, updates allocation fulfillment, and records the corresponding ledger transaction and audit event.

## Transfer status maintenance

### `mwrs.refresh_transfer_status`

This function locks the parent transfer and recalculates allocation and transfer statuses using fulfillment and discrepancy quantities, including reserved, released, picked, received, lost, damaged, and missing quantities.

It supports keeping derived workflow statuses aligned with allocation progress.

## Security and operational notes

- The approval, rejection, reservation, pickup, and receiving workflows enforce actor and permission checks.
- Security-definer functions use a controlled search path.
- Allocation workflows use row locking to coordinate related records.
- Idempotency checks help prevent duplicate inventory movements when requests are retried.
- Do not invoke workflow functions against production data for documentation or exploratory testing.
- Review the installed function definitions and migration history before changing function behavior.

## Verification

The live PostgreSQL catalog and migration files are authoritative for exact signatures, argument types, return values, privileges, and installed definitions.

For related trigger behavior, see `../triggers/README.md`. For integrity rules, see `../constraints/README.md`.
