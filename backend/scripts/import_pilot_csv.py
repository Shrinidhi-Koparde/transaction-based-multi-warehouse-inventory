import argparse
import csv
import json
import shutil
import sys
from datetime import datetime, timezone
from decimal import Decimal
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from run import app
from app.extensions import db
from app.models import (
    Warehouse, Product, Inventory, DemandHistory,
    ShortageRequest, ShortageRequestLine, WarehouseRoute,
)

SOURCE = Path.home() / "Downloads"
ARCHIVE = Path(__file__).resolve().parents[1] / "data_import_archive"
FILES = [
    "Warehouses.csv", "Products.csv", "Inventory.csv",
    "Daily_Sales_30d.csv", "Stock_Requests.csv",
    "Warehouse_Routes.csv", "Transfer_Candidates.csv",
    "Transaction_Log.csv", "Logistics_Employees.csv",
    "Relevant_Multi_Warehouse_Stock_Dataset.csv", "README.csv",
]
EXPECTED = {
    "Warehouses.csv": 7, "Products.csv": 10, "Inventory.csv": 70,
    "Daily_Sales_30d.csv": 1800, "Stock_Requests.csv": 4,
    "Warehouse_Routes.csv": 14,
}

def read_csv(name):
    path = SOURCE / name
    if not path.is_file():
        raise ValueError(f"Missing source file: {path}")
    with path.open("r", newline="", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))
    if name in EXPECTED and len(rows) != EXPECTED[name]:
        raise ValueError(f"{name}: expected {EXPECTED[name]} rows, found {len(rows)}")
    return rows

def dec(value):
    return Decimal(str(value).strip())

def dt(value):
    parsed = datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed

def truth(value):
    return str(value).strip().lower() in ("true", "1", "yes", "y")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--commit", action="store_true",
                        help="write the validated import to PostgreSQL")
    args = parser.parse_args()

    rows = {name: read_csv(name) for name in FILES}
    now = datetime.now(timezone.utc)

    with app.app_context():
        targets = [
            Warehouse, Product, Inventory, DemandHistory,
            WarehouseRoute, ShortageRequest, ShortageRequestLine,
        ]
        counts = {m.__tablename__: db.session.query(m).count() for m in targets}
        nonempty = {k: v for k, v in counts.items() if v}
        if nonempty:
            raise ValueError(
                "Import stopped: target tables are not empty: "
                + json.dumps(nonempty)
                + ". No rows were written."
            )

        warehouses, products = {}, {}
        for r in rows["Warehouses.csv"]:
            code = r["warehouse_id"].strip()
            if code in warehouses:
                raise ValueError(f"Duplicate warehouse code: {code}")
            obj = Warehouse(
                warehouse_name=r["warehouse_name"].strip(),
                city=r["city"].strip(),
                status="ACTIVE" if truth(r["is_active"]) else "INACTIVE",
                created_at=now,
            )
            warehouses[code] = obj

        for r in rows["Products.csv"]:
            code = r["product_id"].strip()
            if code in products:
                raise ValueError(f"Duplicate product code: {code}")
            products[code] = Product(
                product_name=r["product_name"].strip(),
                category=r["category"].strip(),
                unit=r["unit"].strip(),
                default_safety_stock=dec(r["safety_stock_units"]),
                active=True,
                created_at=now,
            )

        db.session.add_all(warehouses.values())
        db.session.add_all(products.values())
        db.session.flush()

        inventory_objects = []
        inventory_keys = set()
        for r in rows["Inventory.csv"]:
            key = (r["warehouse_id"].strip(), r["product_id"].strip())
            if key in inventory_keys:
                raise ValueError(f"Duplicate inventory key: {key}")
            inventory_keys.add(key)
            if key[0] not in warehouses or key[1] not in products:
                raise ValueError(f"Unknown inventory warehouse/product: {key}")
            on_hand, reserved = dec(r["on_hand_units"]), dec(r["reserved_units"])
            if on_hand < 0 or reserved < 0 or reserved > on_hand:
                raise ValueError(f"Invalid inventory quantities: {key}")
            inventory_objects.append(Inventory(
                warehouse_id=warehouses[key[0]].warehouse_id,
                product_id=products[key[1]].product_id,
                on_hand=on_hand,
                reserved=reserved,
                in_transit=Decimal("0"),
                safety_stock_override=None,
                version=1,
                updated_at=dt(r["snapshot_timestamp"]),
            ))

        demand_objects = []
        for r in rows["Daily_Sales_30d.csv"]:
            w, p = r["warehouse_id"].strip(), r["product_id"].strip()
            if w not in warehouses or p not in products:
                raise ValueError(f"Unknown sales warehouse/product: {(w, p)}")
            qty = dec(r["units_sold"])
            if qty < 0:
                raise ValueError(f"Negative sales quantity: {r}")
            demand_objects.append(DemandHistory(
                warehouse_id=warehouses[w].warehouse_id,
                product_id=products[p].product_id,
                demand_qty=qty,
                recorded_at=dt(r["sales_date"] + "T00:00:00+00:00"),
                source=r["data_source"].strip()[:80],
                created_at=now,
            ))

        route_objects = []
        route_keys = set()
        for r in rows["Warehouse_Routes.csv"]:
            a, b = r["from_warehouse_id"].strip(), r["to_warehouse_id"].strip()
            key = (a, b)
            if key in route_keys or a == b:
                raise ValueError(f"Duplicate or self route: {key}")
            route_keys.add(key)
            if a not in warehouses or b not in warehouses:
                raise ValueError(f"Unknown route warehouse: {key}")
            distance = dec(r["distance_km"])
            minutes = dec(r["estimated_travel_minutes"])
            if distance < 0 or minutes < 0:
                raise ValueError(f"Negative route value: {key}")
            route_objects.append(WarehouseRoute(
                from_warehouse_id=warehouses[a].warehouse_id,
                to_warehouse_id=warehouses[b].warehouse_id,
                distance=distance,
                travel_time=minutes,
                cost=None,
                active=False,
            ))

        request_objects, line_objects = [], []
        request_keys = set()
        for r in rows["Stock_Requests.csv"]:
            external_id = r["request_id"].strip()
            if external_id in request_keys:
                raise ValueError(f"Duplicate source request: {external_id}")
            request_keys.add(external_id)
            w, p = r["destination_warehouse_id"].strip(), r["product_id"].strip()
            if w not in warehouses or p not in products:
                raise ValueError(f"Unknown request warehouse/product: {(w, p)}")
            qty = dec(r["requested_units"])
            priority = r["risk_level"].strip().upper()
            status = r["request_status"].strip().upper()
            if qty <= 0 or priority not in {"LOW", "MEDIUM", "HIGH", "CRITICAL"}:
                raise ValueError(f"Invalid request values: {external_id}")
            if status not in {
                "OPEN", "UNDER_REVIEW", "PARTIALLY_FULFILLED",
                "FULFILLED", "CANCELLED", "REJECTED"
            }:
                raise ValueError(f"Invalid request status: {external_id}")
            note = (
                f"Source request: {external_id}; "
                f"reason: {r['reason']}; "
                f"destination available: {r['destination_available_units']}; "
                f"illustrative DOI days: {r['illustrative_DOI_days']}"
            )
            request_objects.append(ShortageRequest(
                destination_warehouse_id=warehouses[w].warehouse_id,
                requested_by=None,
                priority=priority,
                required_by=None,
                status=status,
                notes=note,
                created_at=now,
                updated_at=now,
            ))
            line_objects.append((request_objects[-1], ShortageRequestLine(
                product_id=products[p].product_id,
                required_qty=qty,
                fulfilled_qty=Decimal("0"),
                unit=products[p].unit,
                status="OPEN",
                created_at=now,
            )))

        summary = {
            "warehouses": len(warehouses),
            "products": len(products),
            "inventory": len(inventory_objects),
            "demand_history": len(demand_objects),
            "warehouse_routes_inactive": len(route_objects),
            "shortage_requests": len(request_objects),
            "shortage_request_lines": len(line_objects),
            "existing_RBAC_records_preserved": True,
        }
        print(json.dumps(summary, indent=2))

        if not args.commit:
            print("\nDRY RUN ONLY — database unchanged. Re-run with --commit to import.")
            return

        try:
            db.session.add_all(inventory_objects)
            db.session.add_all(demand_objects)
            db.session.add_all(route_objects)
            db.session.add_all(request_objects)
            db.session.flush()
            for request, line in line_objects:
                line.request_id = request.request_id
            db.session.add_all([line for _, line in line_objects])
            db.session.flush()

            ARCHIVE.mkdir(parents=True, exist_ok=True)
            for name in FILES:
                shutil.copy2(SOURCE / name, ARCHIVE / name)

            (ARCHIVE / "import_mapping.json").write_text(
                json.dumps({
                    "imported_at_utc": now.isoformat(),
                    "route_active": False,
                    "source_files": FILES,
                    "mapping_notes": [
                        "Warehouse type and product reorder/max/baseline fields remain in archived source CSVs.",
                        "Transfer candidates, transaction log, and employee records were archived, not inserted.",
                        "Sales imported as demand history; no inventory transactions were fabricated.",
                        "Workbook request codes and notes are retained in shortage_request.notes.",
                    ],
                }, indent=2),
                encoding="utf-8",
            )
            db.session.commit()
            print("\nIMPORT COMMITTED SUCCESSFULLY.")
            print(f"Source CSV archive: {ARCHIVE}")
        except Exception:
            db.session.rollback()
            raise

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"\nIMPORT STOPPED: {exc}", file=sys.stderr)
        sys.exit(1)
