# Database Migration History

## Purpose

This document records the Alembic migration revisions currently present in `backend/migrations/versions/`.

## Migration configuration

- Migration configuration: `backend/migrations/alembic.ini`.
- Migration environment: `backend/migrations/env.py`.
- Revision scripts: `backend/migrations/versions/`.
- Alembic revision history is separate from the live PostgreSQL schema catalog.

## Current revision sequence

### 1. Baseline existing E3 schema

- Revision: `b561cf657e6b`.
- Parent revision: none (`down_revision = None`).
- Upgrade operation: empty (`pass`).
- Downgrade operation: empty (`pass`).
- This is a baseline marker for an existing schema; it does not create the E3 tables or objects.

### 2. Add JWT revoked token table

- Revision: `7d213cf7d537`.
- Parent revision: `b561cf657e6b`.
- Upgrade creates `mwrs.revoked_token`.
- Downgrade drops `mwrs.revoked_token`.

Columns and constraints defined by this revision:

| Column | Definition |
|---|---|
| `token_id` | BigInteger, autoincrementing primary key, not nullable |
| `jti` | String(36), not nullable, unique |
| `user_id` | BigInteger, not nullable, foreign key to `mwrs.app_user.user_id` |
| `revoked_at` | Timezone-aware timestamp, not nullable, server default `now()` |
| `expires_at` | Timezone-aware timestamp, not nullable |

## Operational guidance

- Review the revision file and its parent relationship before applying a migration.
- Confirm the target database and environment before running upgrade or downgrade commands.
- Back up important database state and use a controlled environment for migration testing.
- A downgrade can remove data from objects created by a migration; review its effects before execution.
- Do not treat the baseline revision as a schema-creation script.
- Do not edit an already-applied revision casually; create a new revision for subsequent schema changes.
- Verify the resulting schema against the live PostgreSQL catalog after migration.

## Source of truth

The revision scripts under `backend/migrations/versions/` define the migration operations. The live PostgreSQL catalog defines the objects currently present in a database. Compare both when investigating schema drift.

## Related documentation

- `database/schema/README.md` - current schema inventory.
- `database/relationships/README.md` - foreign-key relationships.
- `database/constraints/README.md` - integrity constraints.
- `database/operations/README.md` - operational guidance.
