# MWRS Database Relationships

## Overview

The `mwrs` PostgreSQL schema uses foreign-key constraints to enforce relationships between identity, warehouse, inventory, replenishment, transfer, and audit records.

The live catalog inspection identified 31 foreign-key constraints comprising 35 column mappings. Composite constraints are documented as grouped relationships below.

## Identity and access

| Source | Target | Relationship |
|---|---|---|
| `app_user.role_id` | `role.role_id` | User role |
| `app_user.warehouse_id` | `warehouse.warehouse_id` | User warehouse |
| `role_permission.role_id` | `role.role_id` | Role permission assignment |
| `role_permission.permission_id` | `permission.permission_id` | Permission definition |

## Warehouse and product references

| Source | Target | Relationship |
|---|---|---|
| `inventory.warehouse_id` | `warehouse.warehouse_id` | Inventory warehouse |
| `inventory.product_id` | `product.product_id` | Inventory product |
| `demand_history.warehouse_id` | `warehouse.warehouse_id` | Demand warehouse |
| `demand_history.product_id` | `product.product_id` | Demand product |
| `warehouse_route.from_warehouse_id` | `warehouse.warehouse_id` | Route origin |
| `warehouse_route.to_warehouse_id` | `warehouse.warehouse_id` | Route destination |

## Inventory ledger references

| Source | Target | Relationship |
|---|---|---|
| `inventory_transaction.warehouse_id` | `warehouse.warehouse_id` | Transaction warehouse |
| `inventory_transaction.product_id` | `product.product_id` | Transaction product |
| `inventory_transaction.transfer_id` | `transfer.transfer_id` | Related transfer |
| `inventory_transaction.allocation_id` | `transfer_allocation.allocation_id` | Related allocation |
| `inventory_transaction.actor_id` | `app_user.user_id` | Acting user |

## Replenishment references

| Source | Target | Relationship |
|---|---|---|
| `shortage_request.destination_warehouse_id` | `warehouse.warehouse_id` | Request destination |
| `shortage_request.requested_by` | `app_user.user_id` | Request creator |
| `shortage_request_line.request_id` | `shortage_request.request_id` | Parent request |
| `shortage_request_line.product_id` | `product.product_id` | Requested product |
| `transfer.request_id` | `shortage_request.request_id` | Originating request |

## Transfer relationships

### Transfer line to request line

A composite foreign key connects `transfer_line` columns `(request_id, request_line_id, product_id)` to the corresponding three columns in `shortage_request_line`.

This preserves the relationship between a transfer line and the specific requested product line.

### Transfer line to transfer

A composite foreign key connects `transfer_line` columns `(transfer_id, request_id)` to `transfer` columns `(transfer_id, request_id)`.

This ties the transfer line to its transfer header and originating request.

### Allocation

| Source | Target | Relationship |
|---|---|---|
| `transfer_allocation.transfer_line_id` | `transfer_line.transfer_line_id` | Allocated transfer line |
| `transfer_allocation.source_warehouse_id` | `warehouse.warehouse_id` | Allocation source warehouse |

## Discrepancy references

| Source | Target | Relationship |
|---|---|---|
| `transfer_discrepancy.allocation_id` | `transfer_allocation.allocation_id` | Related allocation |
| `transfer_discrepancy.reported_by` | `app_user.user_id` | Reporting user |
| `transfer_discrepancy.reviewed_by` | `app_user.user_id` | Reviewing user |
| `transfer_discrepancy.resolved_by` | `app_user.user_id` | Resolving user |
| `transfer_discrepancy.rejected_by` | `app_user.user_id` | Rejecting user |

## Audit and approval references

| Source | Target | Relationship |
|---|---|---|
| `audit_log.actor_id` | `app_user.user_id` | Audit actor |
| `transfer.approved_by` | `app_user.user_id` | Approving user |
| `transfer.rejected_by` | `app_user.user_id` | Rejecting user |

## Notes

- The catalog contains 31 foreign-key constraints and 35 individual column mappings.
- Composite foreign keys must be interpreted as ordered column groups, not independent single-column references.
- `audit_log.entity_type` and `audit_log.entity_id` form a polymorphic reference and are not represented as a conventional foreign key.
- This document describes database-enforced relationships. Application-level relationships and business rules may impose additional requirements.
- The live PostgreSQL catalog and migration history remain authoritative.
