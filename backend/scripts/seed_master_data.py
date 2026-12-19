import sys
from pathlib import Path
from datetime import datetime, timezone

BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))

from app.extensions import db
from app.models import Warehouse, Product
from run import app


WAREHOUSES = [
    {
        "warehouse_name": "Bengaluru Central Warehouse",
        "tier": "TIER_1",
        "region": "South",
        "division": "Karnataka",
        "city": "Bengaluru",
        "latitude": 12.9716,
        "longitude": 77.5946
    },
    {
        "warehouse_name": "Mysuru Regional Warehouse",
        "tier": "TIER_2",
        "region": "South",
        "division": "Karnataka",
        "city": "Mysuru",
        "latitude": 12.2958,
        "longitude": 76.6394
    },
    {
        "warehouse_name": "Chennai Distribution Centre",
        "tier": "TIER_1",
        "region": "South",
        "division": "Tamil Nadu",
        "city": "Chennai",
        "latitude": 13.0827,
        "longitude": 80.2707
    },
    {
        "warehouse_name": "Hyderabad Regional Warehouse",
        "tier": "TIER_1",
        "region": "South",
        "division": "Telangana",
        "city": "Hyderabad",
        "latitude": 17.3850,
        "longitude": 78.4867
    },
    {
        "warehouse_name": "Mumbai Distribution Centre",
        "tier": "TIER_1",
        "region": "West",
        "division": "Maharashtra",
        "city": "Mumbai",
        "latitude": 19.0760,
        "longitude": 72.8777
    },
    {
        "warehouse_name": "Pune Regional Warehouse",
        "tier": "TIER_2",
        "region": "West",
        "division": "Maharashtra",
        "city": "Pune",
        "latitude": 18.5204,
        "longitude": 73.8567
    },
    {
        "warehouse_name": "Delhi Distribution Centre",
        "tier": "TIER_1",
        "region": "North",
        "division": "Delhi",
        "city": "New Delhi",
        "latitude": 28.6139,
        "longitude": 77.2090
    },
    {
        "warehouse_name": "Kolkata Regional Warehouse",
        "tier": "TIER_2",
        "region": "East",
        "division": "West Bengal",
        "city": "Kolkata",
        "latitude": 22.5726,
        "longitude": 88.3639
    }
]


PRODUCTS = [
    ("Laptop", "Electronics", "units", 10),
    ("Desktop Computer", "Electronics", "units", 8),
    ("Wireless Mouse", "Accessories", "units", 25),
    ("Keyboard", "Accessories", "units", 20),
    ("Monitor", "Electronics", "units", 12),
    ("Network Router", "Networking", "units", 10),
    ("Ethernet Cable", "Networking", "units", 50),
    ("SSD 512GB", "Storage", "units", 15),
    ("External Hard Drive", "Storage", "units", 10),
    ("Printer", "Office Equipment", "units", 5),
    ("Printer Cartridge", "Consumables", "units", 20),
    ("UPS 1KVA", "Power Equipment", "units", 8),
    ("RAM 16GB", "Computer Components", "units", 15),
    ("Webcam", "Accessories", "units", 10),
    ("Headset", "Accessories", "units", 15)
]


def seed_warehouses():
    created = 0

    for item in WAREHOUSES:
        existing = Warehouse.query.filter_by(
            warehouse_name=item["warehouse_name"]
        ).first()

        if existing:
            continue

        warehouse = Warehouse(
            **item,
            status="ACTIVE",
            created_at=datetime.now(timezone.utc)
        )

        db.session.add(warehouse)
        created += 1

    return created


def seed_products():
    created = 0

    for name, category, unit, safety_stock in PRODUCTS:
        existing = Product.query.filter_by(
            product_name=name
        ).first()

        if existing:
            continue

        product = Product(
            product_name=name,
            category=category,
            unit=unit,
            default_safety_stock=safety_stock,
            active=True,
            created_at=datetime.now(timezone.utc)
        )

        db.session.add(product)
        created += 1

    return created


def main():
    with app.app_context():
        try:
            warehouses_created = seed_warehouses()
            products_created = seed_products()

            db.session.commit()

            print("\nMASTER DATA SEED COMPLETED")
            print("--------------------------")
            print(f"New warehouses: {warehouses_created}")
            print(f"New products:   {products_created}")

            print("\nCurrent totals:")
            print(f"Warehouses: {Warehouse.query.count()}")
            print(f"Products:   {Product.query.count()}")

        except Exception:
            db.session.rollback()
            raise


if __name__ == "__main__":
    main()
