import sys
from pathlib import Path
from getpass import getpass
from decimal import Decimal

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app
from app.extensions import db
from sqlalchemy import text


ACTOR_ID = 1
SOURCE_ID = 1
DESTINATION_ID = 2
PRODUCT_ID = 4
QUANTITY = Decimal("10.000")


def main():
    email = input("Admin email: ").strip()
    password = getpass("Admin password: ")

    with app.app_context():
        # Create independent test records.
        request_id = db.session.execute(
            text("""
                INSERT INTO mwrs.shortage_request
                    (destination_warehouse_id, requested_by,
                     priority, status, notes)
                VALUES
                    (:destination, :actor, 'MEDIUM', 'OPEN',
                     'E4 workflow API integration test')
                RETURNING request_id
            """),
            {"destination": DESTINATION_ID, "actor": ACTOR_ID}
        ).scalar_one()

        request_line_id = db.session.execute(
            text("""
                INSERT INTO mwrs.shortage_request_line
                    (request_id, product_id, required_qty, unit)
                VALUES (:request_id, :product_id, :quantity, 'units')
                RETURNING request_line_id
            """),
            {
                "request_id": request_id,
                "product_id": PRODUCT_ID,
                "quantity": QUANTITY
            }
        ).scalar_one()

        transfer_id = db.session.execute(
            text("""
                INSERT INTO mwrs.transfer (request_id, status)
                VALUES (:request_id, 'PROPOSED')
                RETURNING transfer_id
            """),
            {"request_id": request_id}
        ).scalar_one()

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
                "quantity": QUANTITY
            }
        ).scalar_one()

        allocation_id = db.session.execute(
            text("""
                INSERT INTO mwrs.transfer_allocation
                    (transfer_line_id, source_warehouse_id,
                     allocated_qty, status)
                VALUES (:line_id, :source, :quantity, 'ALLOCATED')
                RETURNING allocation_id
            """),
            {
                "line_id": transfer_line_id,
                "source": SOURCE_ID,
                "quantity": QUANTITY
            }
        ).scalar_one()

        db.session.commit()

        print("\nTest records created.")
        print("Transfer ID:", transfer_id)
        print("Allocation ID:", allocation_id)

        client = app.test_client()

        # Authenticate.
        login = client.post(
            "/api/auth/login",
            json={"email": email, "password": password}
        )

        print("\nLogin HTTP status:", login.status_code)
        assert login.status_code == 200

        token = login.get_json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Approve transfer.
        approval = client.post(
            f"/api/transfers/{transfer_id}/approve",
            headers=headers,
            json={"note": "E4 workflow API test approval."}
        )

        print("\nApproval:", approval.status_code, approval.get_json())
        assert approval.status_code == 200

        # Reserve stock.
        reservation = client.post(
            f"/api/transfers/allocations/{allocation_id}/reserve",
            headers=headers,
            json={
                "quantity": float(QUANTITY),
                "event_key": f"E4-API-{transfer_id}-RESERVE"
            }
        )

        print("\nReservation:", reservation.status_code,
              reservation.get_json())
        assert reservation.status_code == 200

        # Confirm pickup.
        pickup = client.post(
            f"/api/transfers/allocations/{allocation_id}/pickup",
            headers=headers,
            json={
                "quantity": float(QUANTITY),
                "event_key": f"E4-API-{transfer_id}-PICKUP"
            }
        )

        print("\nPickup:", pickup.status_code, pickup.get_json())
        assert pickup.status_code == 200

        # Confirm receipt.
        receipt = client.post(
            f"/api/transfers/allocations/{allocation_id}/receive",
            headers=headers,
            json={
                "quantity": float(QUANTITY),
                "event_key": f"E4-API-{transfer_id}-RECEIVE"
            }
        )

        print("\nReceipt:", receipt.status_code, receipt.get_json())
        assert receipt.status_code == 200

        # Verify database state.
        allocation = db.session.execute(
            text("""
                SELECT allocated_qty, reserved_qty, picked_qty,
                       received_qty, status
                FROM mwrs.transfer_allocation
                WHERE allocation_id = :allocation_id
            """),
            {"allocation_id": allocation_id}
        ).one()

        transfer_status = db.session.execute(
            text("""
                SELECT status
                FROM mwrs.transfer
                WHERE transfer_id = :transfer_id
            """),
            {"transfer_id": transfer_id}
        ).scalar_one()

        print("\nFinal allocation:", allocation)
        print("Final transfer status:", transfer_status)

        assert allocation.reserved_qty == QUANTITY
        assert allocation.picked_qty == QUANTITY
        assert allocation.received_qty == QUANTITY
        assert transfer_status == "RECEIVED"

        print("\nE4 WORKFLOW API INTEGRATION TEST: PASSED")


if __name__ == "__main__":
    main()
