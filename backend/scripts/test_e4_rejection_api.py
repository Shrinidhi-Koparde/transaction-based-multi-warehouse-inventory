import sys
from pathlib import Path
from getpass import getpass

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from run import app
from app.extensions import db
from sqlalchemy import text


def main():
    email = input("Admin email: ").strip()
    password = getpass("Admin password: ")

    with app.app_context():
        # Create an independent test request and transfer.
        request_id = db.session.execute(
            text("""
                INSERT INTO mwrs.shortage_request
                    (destination_warehouse_id, requested_by,
                     priority, notes)
                VALUES (2, 1, 'MEDIUM', 'E4 rejection API test')
                RETURNING request_id
            """)
        ).scalar_one()

        transfer_id = db.session.execute(
            text("""
                INSERT INTO mwrs.transfer (request_id, status)
                VALUES (:request_id, 'PROPOSED')
                RETURNING transfer_id
            """),
            {"request_id": request_id}
        ).scalar_one()

        db.session.commit()

        print("Test transfer created:", transfer_id)

        client = app.test_client()

        # Authenticate.
        login = client.post(
            "/api/auth/login",
            json={"email": email, "password": password}
        )

        print("\nLogin HTTP status:", login.status_code)

        if login.status_code != 200:
            print("Login failed.")
            return

        token = login.get_json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Test missing rejection reason.
        print("\n[1] Testing missing rejection reason...")

        invalid_response = client.post(
            f"/api/transfers/{transfer_id}/reject",
            headers=headers,
            json={"reason": ""}
        )

        print("HTTP status:", invalid_response.status_code)
        print("Response:", invalid_response.get_json())

        assert invalid_response.status_code == 400

        # Test valid rejection.
        print("\n[2] Testing valid rejection...")

        response = client.post(
            f"/api/transfers/{transfer_id}/reject",
            headers=headers,
            json={"reason": "Insufficient justification for transfer."}
        )

        print("HTTP status:", response.status_code)
        print("Response:", response.get_json())

        assert response.status_code == 200

        # Verify database status.
        status = db.session.execute(
            text("""
                SELECT status
                FROM mwrs.transfer
                WHERE transfer_id = :transfer_id
            """),
            {"transfer_id": transfer_id}
        ).scalar_one()

        print("\nFinal transfer status:", status)

        assert status == "REJECTED"

        print("\nE4 REJECTION API TEST: PASSED")


if __name__ == "__main__":
    main()
