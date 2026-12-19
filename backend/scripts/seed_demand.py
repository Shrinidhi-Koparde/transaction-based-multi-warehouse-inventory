import sys
from pathlib import Path
from datetime import datetime, timedelta, timezone
from decimal import Decimal

BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))

from app.extensions import db
from app.models import Warehouse, Product, DemandHistory
from run import app


def generate_demand(warehouse_id, product_id, day):
    """
    Generate deterministic simulated daily demand.

    Different products and warehouses receive different
    demand patterns for realistic demonstration scenarios.
    """

    base_demand = 5 + ((product_id * 7) % 20)

    warehouse_factor = 1 + ((warehouse_id % 4) * 0.15)

    daily_variation = 1 + ((day * product_id) % 5) * 0.10

    quantity = base_demand * warehouse_factor * daily_variation

    return Decimal(str(round(quantity, 3)))


def seed_demand():
    created = 0
    skipped = 0

    warehouses = Warehouse.query.order_by(
        Warehouse.warehouse_id
    ).all()

    products = Product.query.order_by(
        Product.product_id
    ).all()

    if not warehouses or not products:
        raise RuntimeError(
            "Warehouses and products must exist before demand seeding."
        )

    today = datetime.now(timezone.utc).date()

    for warehouse in warehouses:
        for product in products:

            for day in range(30):

                demand_date = today - timedelta(days=30 - day)

                recorded_at = datetime.combine(
                    demand_date,
                    datetime.min.time(),
                    tzinfo=timezone.utc
                )

                existing = DemandHistory.query.filter(
                    DemandHistory.warehouse_id == warehouse.warehouse_id,
                    DemandHistory.product_id == product.product_id,
                    DemandHistory.recorded_at == recorded_at,
                    DemandHistory.source == "SIMULATED_DEMO"
                ).first()

                if existing:
                    skipped += 1
                    continue

                record = DemandHistory(
                    warehouse_id=warehouse.warehouse_id,
                    product_id=product.product_id,
                    demand_qty=generate_demand(
                        warehouse.warehouse_id,
                        product.product_id,
                        day
                    ),
                    recorded_at=recorded_at,
                    source="SIMULATED_DEMO",
                    created_at=datetime.now(timezone.utc)
                )

                db.session.add(record)
                created += 1

    db.session.commit()

    print("\nDEMAND HISTORY SEED COMPLETED")
    print("--------------------------------")
    print(f"New demand records: {created}")
    print(f"Existing records skipped: {skipped}")
    print(f"Total demand records: {DemandHistory.query.count()}")


def main():
    with app.app_context():
        try:
            seed_demand()
        except Exception:
            db.session.rollback()
            raise


if __name__ == "__main__":
    main()
