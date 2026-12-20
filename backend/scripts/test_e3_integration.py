import os
import sys
from pathlib import Path
from datetime import datetime, timezone
from decimal import Decimal

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app
from app.extensions import db
from sqlalchemy import text
from sqlalchemy.engine import make_url

from app.services.approval_service import approve_transfer
from app.services.workflow_service import (
    reserve_stock,
    confirm_pickup,
    confirm_receipt,
)

ACTOR_ID = 1
SOURCE_WAREHOUSE_ID = 1
DESTINATION_WAREHOUSE_ID = 2
PRODUCT_ID = 4
QUANTITY = Decimal("67.000")


def main():
    if os.getenv("E3_ALLOW_MUTATIONS") != "1":
        raise SystemExit(
            "E3 integration test blocked: explicit mutation opt-in is required."
        )

    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise SystemExit("E3 integration test blocked: DATABASE_URL is not set.")

    try:
        database_name = make_url(database_url).database or ""
    except Exception:
        raise SystemExit("E3 integration test blocked: DATABASE_URL is invalid.")

    if "test" not in database_name.lower():
        raise SystemExit(
            "E3 integration test blocked: DATABASE_URL must target a "
            "dedicated database whose name contains 'test'."
        )
    with app.app_context():

        print("\n========== E3 TRANSACTION INTEGRATION TEST ==========\n")

        try:
            # Step 1: Create shortage request
            request_id = db.session.execute(
                text("""
                    INSERT INTO mwrs.shortage_request
                        (destination_warehouse_id, requested_by,
                         priority, status, notes)
                    VALUES
                        (:destination, :actor, 'CRITICAL', 'OPEN',
                         'E3 automated integration test')
                    RETURNING request_id
                """),
                {
                    "destination": DESTINATION_WAREHOUSE_ID,
                    "actor": ACTOR_ID,
                },
            ).scalar_one()

            # Step 2: Create shortage request line
            request_line_id = db.session.execute(
                text("""
                    INSERT INTO mwrs.shortage_request_line
                        (request_id, product_id, required_qty, unit)
                    VALUES
                        (:request_id, :product_id, :quantity, 'units')
                    RETURNING request_line_id
                """),
                {
                    "request_id": request_id,
                    "product_id": PRODUCT_ID,
                    "quantity": QUANTITY,
                },
            ).scalar_one()

            # Step 3: Create proposed transfer
            transfer_id = db.session.execute(
                text("""
                    INSERT INTO mwrs.transfer (request_id, status)
                    VALUES (:request_id, 'PROPOSED')
                    RETURNING transfer_id
                """),
                {"request_id": request_id},
            ).scalar_one()

            # Step 4: Create transfer line
            transfer_line_id = db.session.execute(
                text("""
                    INSERT INTO mwrs.transfer_line
                        (transfer_id, request_id, request_line_id,
                         product_id, planned_qty, unit)
                    VALUES
                        (:transfer_id, :request_id, :request_line_id,
                         :product_id, :quantity, 'units')
                    RETURNING transfer_line_id
                """),
                {
                    "transfer_id": transfer_id,
                    "request_id": request_id,
                    "request_line_id": request_line_id,
                    "product_id": PRODUCT_ID,
                    "quantity": QUANTITY,
                },
            ).scalar_one()

            # Step 5: Create source allocation
            allocation_id = db.session.execute(
                text("""
                    INSERT INTO mwrs.transfer_allocation
                        (transfer_line_id, source_warehouse_id,
                         allocated_qty, status)
                    VALUES
                        (:line_id, :source, :quantity, 'ALLOCATED')
                    RETURNING allocation_id
                """),
                {
                    "line_id": transfer_line_id,
                    "source": SOURCE_WAREHOUSE_ID,
                    "quantity": QUANTITY,
                },
            ).scalar_one()

            db.session.commit()

            print("Test records created successfully.")
            print("Request ID:", request_id)
            print("Transfer ID:", transfer_id)
            print("Allocation ID:", allocation_id)

            # Step 6: Approve transfer
            print("\n[1/4] Approving transfer...")
            print(approve_transfer(transfer_id, ACTOR_ID))

            # Step 7: Reserve inventory
            print("\n[2/4] Reserving inventory...")
            print(
                reserve_stock(
                    allocation_id,
                    QUANTITY,
                    f"E3-TEST-{transfer_id}-RESERVE",
                    ACTOR_ID,
                )
            )

            # Step 8: Confirm pickup
            print("\n[3/4] Confirming pickup...")
            print(
                confirm_pickup(
                    allocation_id,
                    QUANTITY,
                    f"E3-TEST-{transfer_id}-PICKUP",
                    ACTOR_ID,
                )
            )

            # Step 9: Confirm receipt
            print("\n[4/4] Confirming receipt...")
            print(
                confirm_receipt(
                    allocation_id,
                    QUANTITY,
                    f"E3-TEST-{transfer_id}-RECEIVE",
                    ACTOR_ID,
                )
            )

            # Step 10: Verify inventory balances
            print("\n========== FINAL INVENTORY ==========")

            rows = db.session.execute(
                text("""
                    SELECT warehouse_id, on_hand, reserved,
                           in_transit, version
                    FROM mwrs.inventory
                    WHERE product_id = :product_id
                      AND warehouse_id IN (:source, :destination)
                    ORDER BY warehouse_id
                """),
                {
                    "product_id": PRODUCT_ID,
                    "source": SOURCE_WAREHOUSE_ID,
                    "destination": DESTINATION_WAREHOUSE_ID,
                },
            ).all()

            for row in rows:
                print(
                    f"Warehouse {row.warehouse_id}: "
                    f"On-hand={row.on_hand}, "
                    f"Reserved={row.reserved}, "
                    f"In-transit={row.in_transit}, "
                    f"Version={row.version}"
                )

            allocation = db.session.execute(
                text("""
                    SELECT allocated_qty, reserved_qty, picked_qty,
                           received_qty, status
                    FROM mwrs.transfer_allocation
                    WHERE allocation_id = :allocation_id
                """),
                {"allocation_id": allocation_id},
            ).one()

            print("\nFinal allocation:", allocation)

            transfer = db.session.execute(
                text("""
                    SELECT status
                    FROM mwrs.transfer
                    WHERE transfer_id = :transfer_id
                """),
                {"transfer_id": transfer_id},
            ).scalar_one()

            print("Final transfer status:", transfer)

            print("\nE3 TEST FINISHED.")

        except Exception:
            db.session.rollback()
            print("\nE3 TEST FAILED.")
            raise


if __name__ == "__main__":
    main()
