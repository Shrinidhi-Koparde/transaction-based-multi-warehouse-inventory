import sys
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))

from app.extensions import db
from app.models import Warehouse, WarehouseRoute
from run import app


# Warehouse IDs correspond to the master-data seed order.
# Distances are illustrative demonstration values in kilometres.
ROUTES = [
    (1, 2, 145, 3, 1800),
    (2, 1, 145, 3, 1800),

    (1, 3, 350, 6, 4200),
    (3, 1, 350, 6, 4200),

    (1, 4, 570, 9, 6800),
    (4, 1, 570, 9, 6800),

    (1, 5, 980, 16, 11500),
    (5, 1, 980, 16, 11500),

    (5, 6, 150, 3, 1900),
    (6, 5, 150, 3, 1900),

    (5, 7, 1400, 23, 16500),
    (7, 5, 1400, 23, 16500),

    (7, 8, 1500, 25, 18000),
    (8, 7, 1500, 25, 18000),

    (3, 4, 630, 10, 7500),
    (4, 3, 630, 10, 7500),

    (4, 5, 710, 12, 8500),
    (5, 4, 710, 12, 8500),

    (1, 6, 840, 14, 10000),
    (6, 1, 840, 14, 10000),

    (3, 8, 1670, 27, 20000),
    (8, 3, 1670, 27, 20000),

    (2, 4, 690, 11, 8200),
    (4, 2, 690, 11, 8200)
]


def seed_routes():
    created = 0
    skipped = 0

    warehouse_ids = {
        warehouse.warehouse_id
        for warehouse in Warehouse.query.all()
    }

    for route_data in ROUTES:
        source_id, destination_id, distance, travel_time, cost = route_data

        if source_id not in warehouse_ids:
            raise ValueError(f"Source warehouse {source_id} does not exist.")

        if destination_id not in warehouse_ids:
            raise ValueError(
                f"Destination warehouse {destination_id} does not exist."
            )

        existing = WarehouseRoute.query.filter_by(
            from_warehouse_id=source_id,
            to_warehouse_id=destination_id
        ).first()

        if existing:
            skipped += 1
            continue

        route = WarehouseRoute(
            from_warehouse_id=source_id,
            to_warehouse_id=destination_id,
            distance=distance,
            travel_time=travel_time,
            cost=cost,
            active=True
        )

        db.session.add(route)
        created += 1

    db.session.commit()

    print("\nWAREHOUSE ROUTE SEED COMPLETED")
    print("--------------------------------")
    print(f"New routes: {created}")
    print(f"Existing routes skipped: {skipped}")
    print(f"Total routes: {WarehouseRoute.query.count()}")


def main():
    with app.app_context():
        try:
            seed_routes()
        except Exception:
            db.session.rollback()
            raise


if __name__ == "__main__":
    main()
