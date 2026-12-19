import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app
from app.models import Inventory

with app.app_context():
    for warehouse_id in [1, 2]:
        item = Inventory.query.filter_by(
            warehouse_id=warehouse_id,
            product_id=4
        ).first()

        print(f"\nWarehouse: {warehouse_id}")
        print(f"On-hand: {item.on_hand}")
        print(f"Reserved: {item.reserved}")
        print(f"In-transit: {item.in_transit}")
        print(f"Version: {item.version}")
