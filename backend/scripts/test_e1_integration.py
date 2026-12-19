import sys
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))

from run import app
from app.extensions import db
from app.models import Warehouse, Product, Inventory
from app.repositories.demand_repository import (
    calculate_average_daily_demand
)
from app.services.engine_integration_service import (
    evaluate_inventory_and_optimize
)
from datetime import datetime, timedelta, timezone

def main():
    with app.app_context():

        print("\n========== E1 INTEGRATION TEST ==========\n")

        inventory = (
            Inventory.query
            .join(Product)
            .join(Warehouse)
            .order_by(Inventory.warehouse_id, Inventory.product_id)
            .first()
        )

        if inventory is None:
            print("No inventory records found.")
            return

        inventory = Inventory.query.filter_by(
            warehouse_id=2,
            product_id=4
        ).first()

        if inventory is None:
            raise RuntimeError("Test inventory record not found.")

        warehouse_id = inventory.warehouse_id
        product_id = inventory.product_id

        from datetime import datetime, timedelta, timezone

        end_date = datetime.now(timezone.utc).date()
        start_date = end_date - timedelta(days=29)

        average_demand = calculate_average_daily_demand(
            warehouse_id,
            product_id,
            start_date,
            end_date
        )

        print(f"Warehouse ID: {warehouse_id}")
        print(f"Product ID: {product_id}")
        print(f"Product: {inventory.product.product_name}")
        print(f"On-hand stock: {inventory.on_hand}")
        print(f"Reserved stock: {inventory.reserved}")
        print(f"Available stock: {inventory.available_stock}")
        print(f"Average daily demand: {average_demand}")

        result = evaluate_inventory_and_optimize(
            warehouse_id=warehouse_id,
            product_id=product_id,
            ordering_cost=100,
            holding_cost=20,
            lead_time_days=3,
            demand_lookback_days=30
        )

        print("\nE1/E2 INTEGRATION RESULT")
        print("------------------------")

        if isinstance(result, dict):
            for key, value in result.items():
                print(f"{key}: {value}")
        else:
            print(result)

        print("\n========== TEST FINISHED ==========\n")


if __name__ == "__main__":
    main()
