import sys
from pathlib import Path
from datetime import datetime, timezone
from decimal import Decimal

BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))

from app.extensions import db
from app.models import Warehouse, Product, Inventory
from run import app


def get_stock_quantity(warehouse_id, product_id):
    """
    Generate deterministic stock quantities.

    Bengaluru and Mumbai act as major distribution centres.
    Other warehouses receive varied stock levels to create
    realistic redistribution scenarios.
    """

    base_stock = 100 + ((product_id * 17) % 80)

    if warehouse_id in (1, 5):
        quantity = base_stock * 2
    elif warehouse_id in (2, 3, 4):
        quantity = base_stock
    else:
        quantity = base_stock // 2

    # Create selected low-stock scenarios.
    if warehouse_id == 2 and product_id % 4 == 0:
        quantity = 12

    if warehouse_id == 3 and product_id % 5 == 0:
        quantity = 8

    return Decimal(str(quantity))


def seed_inventory():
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
            "Warehouses and products must exist before inventory seeding."
        )

    for warehouse in warehouses:
        for product in products:

            existing = Inventory.query.filter_by(
                warehouse_id=warehouse.warehouse_id,
                product_id=product.product_id
            ).first()

            if existing:
                skipped += 1
                continue

            inventory = Inventory(
                warehouse_id=warehouse.warehouse_id,
                product_id=product.product_id,
                on_hand=get_stock_quantity(
                    warehouse.warehouse_id,
                    product.product_id
                ),
                reserved=Decimal("0"),
                in_transit=Decimal("0"),
                safety_stock_override=None,
                version=1,
                updated_at=datetime.now(timezone.utc)
            )

            db.session.add(inventory)
            created += 1

    db.session.commit()

    print("\nINVENTORY SEED COMPLETED")
    print("------------------------")
    print(f"New inventory records: {created}")
    print(f"Existing records skipped: {skipped}")
    print(f"Total inventory records: {Inventory.query.count()}")


def main():
    with app.app_context():
        try:
            seed_inventory()
        except Exception:
            db.session.rollback()
            raise


if __name__ == "__main__":
    main()
