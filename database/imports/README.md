# MWRS Pilot CSV Imports

This guide documents `backend/scripts/import_pilot_csv.py`.

## Source files

The importer reads these required files from the current user's Downloads directory:
- Warehouses.csv
- Products.csv
- Inventory.csv
- Daily_Sales_30d.csv
- Stock_Requests.csv
- Warehouse_Routes.csv
- Transfer_Candidates.csv
- Transaction_Log.csv
- Logistics_Employees.csv
- Relevant_Multi_Warehouse_Stock_Dataset.csv
- README.csv

## Expected row counts

| File | Expected rows |
|---|---:|
| Warehouses.csv | 7 |
| Products.csv | 10 |
| Inventory.csv | 70 |
| Daily_Sales_30d.csv | 1,800 |
| Stock_Requests.csv | 4 |
| Warehouse_Routes.csv | 14 |

## Validation

The importer supports UTF-8 CSV files with BOM handling. It validates required files, configured row counts, duplicate identifiers, inventory keys, warehouse/product references, route pairs, and request identifiers.

## Empty-table safeguard

Before constructing import records, the script checks warehouse, product, inventory, demand_history, warehouse_route, shortage_request, and shortage_request_line. If any target table contains rows, the importer stops and reports the counts. It reports that no rows were written.

Do not clear populated tables or bypass this safeguard to repeat an import. Any reset or re-import requires a separately reviewed plan and backup.

## Execution

The default command validates source files and prints a summary without changing the database. Run from the repository root:

``powershell
.\backend\.venv\Scripts\python.exe .\backend\scripts\import_pilot_csv.py
``

The `--commit` flag enables database writes. Use it only after confirming the target database, verifying all target tables are empty, and reviewing the dry-run output. The script rolls back the database session if an exception occurs during the commit workflow.

## Import mapping

- Warehouses, products, inventory, demand history, routes, and shortage requests with their lines are constructed for import.
- Sales records are imported as demand history.
- Workbook request codes and notes are retained in `shortage_request.notes`.
- Imported routes are initialized as inactive.
- Transfer candidates, transaction logs, and employee records are archived rather than inserted.
- Warehouse type and product reorder, maximum, and baseline fields remain in archived source files.
- Opening inventory does not receive fabricated inventory transaction records.

## Source archive

On successful commit, source CSV files are copied to `backend/data_import_archive/`. The script also writes `import_mapping.json` with import metadata and mapping notes. Do not commit CSV archives or database dumps to version control.

## Current pilot database observation

A commit attempt was stopped because target tables already contained data: warehouse 7, product 10, inventory 70, demand_history 1,800, warehouse_route 14, shortage_request 4, and shortage_request_line 4. The importer reported that no rows were written during that stopped attempt.

## Safe operating practices

- Confirm the target database before importing.
- Keep an independent backup before a production import.
- Review dry-run output before using `--commit`.
- Preserve original source files until verification is complete.
- Keep local archives and database dumps out of version control.
- Opening inventory may appear as `NO_LEDGER` in reconciliation views.

## Related documentation

- `../schema/README.md` — database tables and imported data model.
- `../views/README.md` — reconciliation views.
- `../operations/README.md` — operational investigation practices.
- `../verification/README.md` — database verification procedures.
