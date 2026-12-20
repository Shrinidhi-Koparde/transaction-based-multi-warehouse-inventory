# Database Indexes

## Purpose

Indexes in the MWRS PostgreSQL database support primary-key lookups, foreign-key relationship access, uniqueness enforcement, and frequently used operational queries.

The live PostgreSQL catalog and version-controlled Alembic migrations are authoritative for the exact index names, definitions, indexed columns, predicates, and sort order.

## Indexing Principles

The database uses indexes to support several important access patterns:

- Identifying records by their primary keys.
- Enforcing unique business identifiers and composite keys.
- Resolving foreign-key relationships between warehouses, products, inventory, requests, transfers, and allocations.
- Looking up inventory by warehouse and product.
- Retrieving inventory transaction history for a warehouse or product.
- Finding transfer and allocation records during workflow processing.
- Filtering audit and discrepancy records by their associated entity or operational timestamps.

An index should support a demonstrated query or integrity requirement. Additional indexes are not automatically beneficial because they consume storage and add write overhead.

## Inventory Access

Inventory operations commonly identify a stock record using its warehouse and product combination.

The unique warehouse/product constraint provides an index-backed lookup path for that pair and prevents duplicate inventory rows for the same combination.

Query plans should be reviewed for inventory availability and reconciliation queries as data volume grows.

## Inventory Ledger Access

Inventory transaction history is used for operational traceability and reconciliation.

Queries may need to locate transactions by warehouse, product, transfer, allocation, or creation time. Index selection should reflect the actual query predicates and ordering used by the application and database views.

The idempotency uniqueness rule on `idempotency_key`, `warehouse_id`, and `transaction_type` also provides an index-backed integrity check.

## Transfer and Allocation Access

Transfer processing frequently locates parent transfers and their related lines and allocations.

Indexes supporting primary keys, foreign keys, composite relationships, and workflow lookups help reduce unnecessary scans during these operations.

Composite index column order matters. An index beginning with one column does not necessarily provide an efficient lookup for a query filtering only on a later column.

## Audit and Discrepancy Access

Audit and discrepancy queries often need to filter by entity, status, actor, or time.

The actual index definitions should be reviewed against the application's audit and reconciliation query patterns. Polymorphic audit entity references should not be treated as conventional foreign keys.

## Unique and Constraint-Backed Indexes

PostgreSQL creates or uses indexes to enforce primary-key and unique constraints.

Examples in MWRS include:

- Inventory uniqueness for a warehouse/product pair.
- Inventory transaction idempotency uniqueness.
- Transfer idempotency-key uniqueness.
- Warehouse route uniqueness for a directed warehouse pair.
- Unique role/permission and other declared business-key combinations.

The exact definitions must be confirmed from the live catalog.

## Index Verification

Use PostgreSQL catalog inspection to review indexes:

1. List indexes for tables in the `mwrs` schema.
2. Inspect indexed columns and their order.
3. Identify unique, primary-key, partial, and expression indexes.
4. Compare index definitions with Alembic migrations.
5. Review query plans with `EXPLAIN` for important operational queries.
6. Use `EXPLAIN (ANALYZE, BUFFERS)` only in a suitable test or controlled environment when executing the query is safe.

Do not assume an index is useful merely because it exists. Validate its contribution to real query workloads.

## Maintenance

Before adding an index:

- Identify the query or constraint it is intended to support.
- Check whether an existing index already covers the access pattern.
- Consider write overhead and storage cost.
- Evaluate column order for composite indexes.
- Add the index through a version-controlled migration.
- Verify the resulting definition and query plan.

Update this document when index definitions or important query patterns change.
