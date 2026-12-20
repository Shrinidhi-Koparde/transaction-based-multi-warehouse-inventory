# MWRS Database Documentation

## Purpose

This directory contains documentation for the Multi-Warehouse Replenishment System (MWRS) PostgreSQL database, including its schema, integrity rules, transactional functions, security model, imports, and operational procedures.

## Database overview

- Database: `mwrs_db`
- Application schema: `mwrs`
- Tables: 17
- Views: 4
- Functions: 18
- Identity columns: 16

## Documentation map

| Directory | Contents |
|---|---|
| `schema/` | Database objects, tables, columns, and relationships |
| `constraints/` | Primary keys, foreign keys, unique and check constraints |
| `indexes/` | Index definitions and lookup support |
| `functions/` | Stored procedures and database functions |
| `triggers/` | Trigger definitions and automatic database behavior |
| `views/` | Reconciliation and integrity views |
| `security/` | Database roles, permissions, and access model |
| `migrations/` | Migration history and migration workflow |
| `imports/` | Pilot data import process and opening-balance policy |
| `verification/` | Database inspection and verification procedures |
| `operations/` | Backup, restore, setup, and operational guidance |

## Source of truth

The executable application and migration implementation remains in `backend/`.

- SQLAlchemy models: `backend/app/models/`
- Alembic migration history: `backend/migrations/`
- Database inspection and verification scripts: `backend/scripts/`
- Pilot CSV importer: `backend/scripts/import_pilot_csv.py`

This documentation directory does not replace or duplicate those implementation files.

## Data handling

Do not commit database credentials, `.env` files, database dumps, private source CSVs, or local import archives. Imported opening balances must be documented accurately; do not create synthetic ledger entries merely to make reconciliation statuses appear matched.

## Change policy

Document database behavior from the actual schema, migration history, and application implementation. Any proposed schema or permission change must be reviewed and approved separately before execution.
